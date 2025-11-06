import { 
  collection, 
  getDocs, 
  addDoc, 
  query, 
  where,
  orderBy,
  Timestamp 
} from 'firebase/firestore';
import { db } from '../firebase/config';

// مجموعات Firestore
const USERS_COLLECTION = 'users';
const ATTENDANCE_COLLECTION = 'attendance';

// التحقق من بيانات تسجيل الدخول
export const validateLogin = async (serialNumber, password) => {
  try {
    const usersRef = collection(db, USERS_COLLECTION);
    const q = query(
      usersRef, 
      where('serialNumber', '==', parseInt(serialNumber)),
      where('password', '==', password)
    );
    
    const querySnapshot = await getDocs(q);
    
    if (querySnapshot.empty) {
      return { success: false, message: 'الرقم التسلسلي أو كلمة المرور غير صحيحة' };
    }
    
    const userDoc = querySnapshot.docs[0];
    const userData = { id: userDoc.id, ...userDoc.data() };
    
    return { success: true, user: userData };
  } catch (error) {
    console.error('خطأ في تسجيل الدخول:', error);
    return { success: false, message: 'حدث خطأ أثناء تسجيل الدخول' };
  }
};

// الحصول على جميع المستخدمين
export const getAllUsers = async () => {
  try {
    const usersRef = collection(db, USERS_COLLECTION);
    const querySnapshot = await getDocs(usersRef);
    
    return querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));
  } catch (error) {
    console.error('خطأ في جلب المستخدمين:', error);
    return [];
  }
};

// الحصول على مستخدم بالرقم التسلسلي
export const getUserBySerialNumber = async (serialNumber) => {
  try {
    const usersRef = collection(db, USERS_COLLECTION);
    const q = query(usersRef, where('serialNumber', '==', parseInt(serialNumber)));
    const querySnapshot = await getDocs(q);
    
    if (querySnapshot.empty) {
      return null;
    }
    
    const userDoc = querySnapshot.docs[0];
    return { id: userDoc.id, ...userDoc.data() };
  } catch (error) {
    console.error('خطأ في جلب المستخدم:', error);
    return null;
  }
};

// التحقق من التسجيل المسبق في نفس اليوم
export const checkTodayAttendance = async (userId, meetingType) => {
  try {
    const attendanceRef = collection(db, ATTENDANCE_COLLECTION);
    const today = new Date().toISOString().split('T')[0];
    
    const q = query(
      attendanceRef,
      where('userId', '==', userId),
      where('meetingType', '==', meetingType),
      where('date', '==', today)
    );
    
    const querySnapshot = await getDocs(q);
    return !querySnapshot.empty; // true إذا سجل مسبقاً
  } catch (error) {
    console.error('خطأ في التحقق من التسجيل:', error);
    return false;
  }
};

// تسجيل الحضور
export const recordAttendance = async (userId, meetingData) => {
  try {
    const attendanceRef = collection(db, ATTENDANCE_COLLECTION);
    
    const attendanceRecord = {
      userId,
      meetingType: meetingData.meetingType,
      groupName: meetingData.groupName,
      status: 'حضور',
      timestamp: Timestamp.now(),
      date: new Date().toISOString().split('T')[0]
    };
    
    await addDoc(attendanceRef, attendanceRecord);
    return { success: true };
  } catch (error) {
    console.error('خطأ في تسجيل الحضور:', error);
    return { success: false, message: 'حدث خطأ أثناء تسجيل الحضور' };
  }
};

// تسجيل الغياب التلقائي
export const recordAbsence = async (userId, meetingData) => {
  try {
    const attendanceRef = collection(db, ATTENDANCE_COLLECTION);
    
    const absenceRecord = {
      userId,
      meetingType: meetingData.meetingType,
      groupName: meetingData.groupName,
      status: 'غياب',
      timestamp: Timestamp.now(),
      date: new Date().toISOString().split('T')[0]
    };
    
    await addDoc(attendanceRef, absenceRecord);
    return { success: true };
  } catch (error) {
    console.error('خطأ في تسجيل الغياب:', error);
    return { success: false };
  }
};

// الحصول على سجلات الحضور بالفلاتر
export const getAttendanceRecords = async (filters = {}) => {
  try {
    const attendanceRef = collection(db, ATTENDANCE_COLLECTION);
    let q = query(attendanceRef, orderBy('timestamp', 'desc'));
    
    // تطبيق الفلاتر
    if (filters.meetingType) {
      q = query(q, where('meetingType', '==', filters.meetingType));
    }
    if (filters.groupName) {
      q = query(q, where('groupName', '==', filters.groupName));
    }
    if (filters.date) {
      q = query(q, where('date', '==', filters.date));
    }
    if (filters.userId) {
      q = query(q, where('userId', '==', filters.userId));
    }
    
    const querySnapshot = await getDocs(q);
    
    return querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));
  } catch (error) {
    console.error('خطأ في جلب سجلات الحضور:', error);
    return [];
  }
};

// الحصول على إحصائيات المستخدم
export const getUserStatistics = async (userId) => {
  try {
    const attendanceRef = collection(db, ATTENDANCE_COLLECTION);
    const q = query(attendanceRef, where('userId', '==', userId));
    const querySnapshot = await getDocs(q);
    
    const records = querySnapshot.docs.map(doc => doc.data());
    const totalMeetings = records.length;
    const attended = records.filter(r => r.status === 'حضور').length;
    const absent = records.filter(r => r.status === 'غياب').length;
    const attendancePercentage = totalMeetings > 0 ? (attended / totalMeetings * 100).toFixed(1) : 0;
    
    return {
      totalMeetings,
      attended,
      absent,
      attendancePercentage,
      records
    };
  } catch (error) {
    console.error('خطأ في جلب إحصائيات المستخدم:', error);
    return null;
  }
};

// الحصول على المستخدمين حسب المجموعة
export const getUsersByGroup = async (meetingType, groupName) => {
  try {
    const usersRef = collection(db, USERS_COLLECTION);
    
    // تحديد الحقل المناسب للبحث حسب نوع الاجتماع
    let fieldName;
    if (meetingType === 'اجتماع فرقة') {
      fieldName = 'firqa';
    } else if (meetingType === 'اجتماع مكتب') {
      fieldName = 'maktab';
    } else if (meetingType === 'اجتماع لجنة') {
      fieldName = 'lajna';
    } else {
      return [];
    }
    
    const q = query(
      usersRef,
      where(fieldName, '==', groupName)
    );
    
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));
  } catch (error) {
    console.error('خطأ في جلب المستخدمين حسب المجموعة:', error);
    return [];
  }
};
