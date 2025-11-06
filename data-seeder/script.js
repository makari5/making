// Import Firebase
import { initializeApp } from 'https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js';
import { getFirestore, collection, addDoc, getDocs } from 'https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js';

// Firebase Configuration
const firebaseConfig = {
  apiKey: "AIzaSyDZ2yxCSPRkfGUIB5dJVJ6tGEktY37Z5v8",
  authDomain: "making-8bb5b.firebaseapp.com",
  projectId: "making-8bb5b",
  storageBucket: "making-8bb5b.firebasestorage.app",
  messagingSenderId: "36842191703",
  appId: "1:36842191703:web:9eb5138ffc475347305c12",
  measurementId: "G-H3TQCXN27X"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

// Handle role change - show/hide fields dynamically
document.getElementById('role').addEventListener('change', function() {
  const role = this.value;
  const passwordGroup = document.getElementById('passwordGroup');
  const passwordInput = document.getElementById('password');
  const firqaGroup = document.getElementById('firqaGroup');
  const firqaInput = document.getElementById('firqa');
  const maktabGroup = document.getElementById('maktabGroup');
  const lajnaGroup = document.getElementById('lajnaGroup');
  const fieldsTitle = document.getElementById('fieldsTitle');
  const firqaRequired = document.getElementById('firqaRequired');
  
  if (role === 'كشاف') {
    // كشاف: فرقة فقط (إلزامي) - بدون رقم سري
    passwordGroup.style.display = 'none';
    passwordInput.removeAttribute('required');
    passwordInput.value = '';
    
    firqaGroup.style.display = 'block';
    firqaInput.setAttribute('required', 'required');
    firqaRequired.style.display = 'inline';
    
    maktabGroup.style.display = 'none';
    lajnaGroup.style.display = 'none';
    
    fieldsTitle.innerHTML = '📌 الفرقة (إلزامي)';
    
  } else if (role === 'قائد') {
    // قائد: رقم سري + فرقة/مكتب/لجنة (كلهم اختياري)
    passwordGroup.style.display = 'block';
    passwordInput.setAttribute('required', 'required');
    
    firqaGroup.style.display = 'block';
    firqaInput.removeAttribute('required');
    firqaRequired.style.display = 'none';
    
    maktabGroup.style.display = 'block';
    lajnaGroup.style.display = 'block';
    
    fieldsTitle.innerHTML = '📌 الفرقة/المكتب/اللجنة (اختياري)';
    
  } else {
    // لم يختر بعد
    passwordGroup.style.display = 'none';
    firqaGroup.style.display = 'none';
    maktabGroup.style.display = 'none';
    lajnaGroup.style.display = 'none';
    fieldsTitle.innerHTML = '📌 اختر الرتبة أولاً';
  }
});

// Group options
const groupOptions = {
  'اجتماع فرقة': ['براعم', 'أشبال', 'كشافة', 'كشاف متقدم', 'جوالة', 'قادة'],
  'اجتماع مكتب': ['القائد العام', 'الشؤون المالية', 'الشؤون الفنية', 'التدريب', 'العلاقات العامة', 'الإعلام'],
  'اجتماع لجنة': ['البرامج', 'المخيمات', 'التطوير', 'الأنشطة', 'الخدمة العامة', 'المشاريع']
};

// Show status message
function showStatus(message, type = 'info') {
  const statusBox = document.getElementById('statusBox');
  const statusMessage = document.getElementById('statusMessage');
  
  statusBox.style.display = 'block';
  statusBox.className = `status-box ${type}`;
  statusMessage.textContent = message;
  
  setTimeout(() => {
    statusBox.style.display = 'none';
  }, 3000);
}

// Add user to list
function addUserToList(user) {
  const usersList = document.getElementById('usersList');
  const emptyMessage = usersList.querySelector('.empty-message');
  
  if (emptyMessage) {
    emptyMessage.remove();
  }
  
  const userItem = document.createElement('div');
  userItem.className = 'user-item';
  
  let html = `
    <h4>${user.name} <span class="badge">${user.role}</span></h4>
    <p><strong>الرقم التسلسلي:</strong> ${user.serialNumber}</p>
  `;
  
  if (user.firqa) {
    html += `<p><strong>📌 الفرقة:</strong> ${user.firqa}</p>`;
  }
  
  if (user.maktab) {
    html += `<p><strong>💼 المكتب:</strong> ${user.maktab}</p>`;
  }
  
  if (user.lajna) {
    html += `<p><strong>📋 اللجنة:</strong> ${user.lajna}</p>`;
  }
  
  userItem.innerHTML = html;
  
  usersList.insertBefore(userItem, usersList.firstChild);
  updateUserCount();
}

// Update user count
async function updateUserCount() {
  try {
    const querySnapshot = await getDocs(collection(db, 'users'));
    document.getElementById('userCount').textContent = querySnapshot.size;
  } catch (error) {
    console.error('Error counting users:', error);
  }
}

// Load existing users
async function loadExistingUsers() {
  try {
    const querySnapshot = await getDocs(collection(db, 'users'));
    const usersList = document.getElementById('usersList');
    
    if (querySnapshot.empty) {
      return;
    }
    
    usersList.innerHTML = '';
    
    querySnapshot.forEach((doc) => {
      const user = doc.data();
      addUserToList(user);
    });
  } catch (error) {
    console.error('Error loading users:', error);
  }
}

// Handle form submission
document.getElementById('userForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  
  const submitBtn = document.getElementById('submitBtn');
  submitBtn.disabled = true;
  submitBtn.textContent = '⏳ جاري الإضافة...';
  
  try {
    const role = document.getElementById('role').value;
    
    // Build user data
    const formData = {
      name: document.getElementById('name').value.trim(),
      serialNumber: parseInt(document.getElementById('serialNumber').value),
      role: role
    };
    
    // إضافة الرقم السري للقادة فقط
    if (role === 'قائد') {
      const password = document.getElementById('password').value.trim();
      if (password) {
        formData.password = password;
      }
    }
    
    // إضافة الفرقة إذا موجودة
    const firqa = document.getElementById('firqa').value;
    if (firqa) {
      formData.firqa = firqa;
    }
    
    // إضافة المكتب إذا موجود (للقادة فقط)
    if (role === 'قائد') {
      const maktab = document.getElementById('maktab').value;
      if (maktab) {
        formData.maktab = maktab;
      }
      
      // إضافة اللجنة إذا موجودة
      const lajna = document.getElementById('lajna').value;
      if (lajna) {
        formData.lajna = lajna;
      }
    }
    
    console.log('محاولة إضافة المستخدم:', formData);
    
    const docRef = await addDoc(collection(db, 'users'), formData);
    
    console.log('تم إضافة المستخدم بنجاح! ID:', docRef.id);
    showStatus('✅ تم إضافة المستخدم بنجاح!', 'success');
    addUserToList(formData);
    
    // Reset form
    document.getElementById('userForm').reset();
    
  } catch (error) {
    console.error('خطأ في إضافة المستخدم:', error);
    console.error('رمز الخطأ:', error.code);
    console.error('رسالة الخطأ:', error.message);
    
    let errorMessage = 'حدث خطأ: ';
    
    if (error.code === 'permission-denied') {
      errorMessage = '❌ خطأ في الصلاحيات! يجب تعديل قواعد Firestore Security Rules';
    } else if (error.code === 'unavailable') {
      errorMessage = '❌ لا يمكن الاتصال بـ Firestore. تحقق من الاتصال بالإنترنت';
    } else {
      errorMessage += error.message;
    }
    
    showStatus(errorMessage, 'error');
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = '✨ إضافة المستخدم';
  }
});

// Initialize
console.log('✅ Firebase initialized successfully');
loadExistingUsers();
