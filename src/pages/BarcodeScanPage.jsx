import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import Layout from '../components/Layout';
import Header from '../components/Header';
import Card from '../components/Card';
import Button from '../components/Button';
import { getUserBySerialNumber, recordAttendance, getUsersByGroup, recordAbsence, checkTodayAttendance } from '../services/firestoreService';

const BarcodeScanPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const meetingData = location.state;
  
  const [scannedUsers, setScannedUsers] = useState([]);
  const [barcodeInput, setBarcodeInput] = useState('');
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState('');
  const [countdownStarted, setCountdownStarted] = useState(false);
  const [timeRemaining, setTimeRemaining] = useState('');
  const inputRef = useRef(null);

  useEffect(() => {
    // Focus on input when component mounts
    if (inputRef.current) {
      inputRef.current.focus();
    }
  }, []);

  useEffect(() => {
    const handleMidnight = async () => {
      // الغياب التلقائي فقط لاجتماعات الفِرَق
      if (meetingData.meetingType !== 'اجتماع فرقة') {
        showMessage('اجتماع المكتب/اللجنة انتهى - لا يوجد غياب تلقائي', 'info');
        return;
      }
      
      // Get all users in the team
      const allUsers = await getUsersByGroup(meetingData.meetingType, meetingData.groupName);
      
      // Mark absent users
      for (const user of allUsers) {
        const isPresent = scannedUsers.some(su => su.id === user.id);
        if (!isPresent) {
          await recordAbsence(user.id, meetingData);
        }
      }
      
      showMessage('تم تسجيل الغياب التلقائي للأعضاء المتغيبين من الفرقة', 'info');
    };

    if (countdownStarted) {
      const interval = setInterval(() => {
        const now = new Date();
        const midnight = new Date();
        midnight.setHours(24, 0, 0, 0);
        
        const diff = midnight - now;
        
        if (diff <= 0) {
          handleMidnight();
          clearInterval(interval);
        } else {
          const hours = Math.floor(diff / (1000 * 60 * 60));
          const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
          const seconds = Math.floor((diff % (1000 * 60)) / 1000);
          
          setTimeRemaining(`${hours}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`);
        }
      }, 1000);
      
      return () => clearInterval(interval);
    }
  }, [countdownStarted, meetingData, scannedUsers]);

  const handleBarcodeSubmit = async (e) => {
    e.preventDefault();
    
    if (!barcodeInput.trim()) return;
    
    const serialNumber = barcodeInput.trim();
    
    // Check if already scanned
    if (scannedUsers.some(user => user.serialNumber === parseInt(serialNumber))) {
      showMessage('تم تسجيل حضور هذا العضو مسبقًا', 'warning');
      setBarcodeInput('');
      return;
    }
    
    // Get user by serial number
    const user = await getUserBySerialNumber(serialNumber);
    
    if (!user) {
      showMessage('الرقم التسلسلي غير موجود في النظام', 'error');
      setBarcodeInput('');
      return;
    }
    
    // Check if user belongs to the selected group (only for team meetings)
    if (meetingData.meetingType === 'اجتماع فرقة') {
      // فقط اجتماعات الفِرَق تحتاج تحقق من الانتماء
      if (user.firqa !== meetingData.groupName) {
        showMessage(`هذا العضو لا ينتمي إلى فرقة ${meetingData.groupName}`, 'error');
        setBarcodeInput('');
        return;
      }
    }
    // المكاتب واللجان: أي شخص يقدر يسجل - مافيش تحقق من الانتماء
    
    // Check if user already registered today for this meeting type
    const alreadyRegistered = await checkTodayAttendance(user.id, meetingData.meetingType);
    
    if (alreadyRegistered) {
      showMessage(`${user.name} سجل حضوره اليوم بالفعل في ${meetingData.meetingType}`, 'warning');
      setBarcodeInput('');
      return;
    }
    
    // Record attendance
    const result = await recordAttendance(user.id, meetingData);
    
    if (result.success) {
      setScannedUsers([...scannedUsers, user]);
      showMessage(`تم تسجيل حضور: ${user.name}`, 'success');
      
      // Start countdown on first scan
      if (!countdownStarted) {
        setCountdownStarted(true);
      }
    } else {
      showMessage('حدث خطأ أثناء تسجيل الحضور', 'error');
    }
    
    setBarcodeInput('');
  };

  const showMessage = (msg, type) => {
    setMessage(msg);
    setMessageType(type);
    setTimeout(() => {
      setMessage('');
      setMessageType('');
    }, 3000);
  };

  const getMessageColor = () => {
    switch (messageType) {
      case 'success': return 'bg-green-100 border-green-400 text-green-700';
      case 'error': return 'bg-red-100 border-red-400 text-red-700';
      case 'warning': return 'bg-yellow-100 border-yellow-400 text-yellow-700';
      case 'info': return 'bg-blue-100 border-blue-400 text-blue-700';
      default: return '';
    }
  };

  return (
    <Layout>
      <div className="animate-fadeIn">
        <Header showLogout={false} />

        <div className="max-w-4xl mx-auto">
          <Card>
            <div className="mb-6 p-4 bg-gradient-to-r from-blue-500 to-indigo-600 rounded-lg text-white text-center">
              <h2 className="text-2xl font-bold mb-2">تسجيل الحضور</h2>
              <p className="text-lg">{meetingData?.meetingType}</p>
              <p className="text-md">{meetingData?.groupName}</p>
            </div>

            {countdownStarted && (
              <div className="mb-6 p-4 bg-yellow-50 border-2 border-yellow-400 rounded-lg text-center">
                <p className="text-lg font-semibold text-yellow-800">
                  الوقت المتبقي حتى منتصف الليل
                </p>
                <p className="text-3xl font-bold text-yellow-900 mt-2">
                  {timeRemaining}
                </p>
              </div>
            )}

            {message && (
              <div className={`mb-6 p-4 border rounded-lg text-center animate-shake ${getMessageColor()}`}>
                {message}
              </div>
            )}

            <form onSubmit={handleBarcodeSubmit} className="mb-6">
              <div className="flex gap-4">
                <input
                  ref={inputRef}
                  type="text"
                  value={barcodeInput}
                  onChange={(e) => setBarcodeInput(e.target.value)}
                  placeholder="امسح الباركود أو أدخل الرقم التسلسلي"
                  className="flex-1 px-4 py-3 border-2 border-gray-300 rounded-xl focus:border-blue-500 focus:outline-none text-center text-lg"
                  autoFocus
                />
                <Button type="submit" variant="primary" size="medium">
                  تسجيل
                </Button>
              </div>
            </form>

            <div className="mb-6">
              <h3 className="text-xl font-bold mb-4 text-gray-800">
                الأعضاء الحاضرون ({scannedUsers.length})
              </h3>
              
              {scannedUsers.length === 0 ? (
                <p className="text-center text-gray-500 py-8">
                  لم يتم تسجيل أي حضور بعد
                </p>
              ) : (
                <div className="space-y-2 max-h-96 overflow-y-auto">
                  {scannedUsers.map((user, index) => (
                    <div
                      key={user.id}
                      className="p-4 bg-green-50 border border-green-200 rounded-lg flex items-center justify-between animate-slideUp"
                    >
                      <div className="flex items-center gap-4">
                        <span className="w-8 h-8 bg-green-500 text-white rounded-full flex items-center justify-center font-bold">
                          {index + 1}
                        </span>
                        <div>
                          <p className="font-semibold text-gray-800">{user.name}</p>
                          <p className="text-sm text-gray-600">الرقم التسلسلي: {user.serialNumber}</p>
                        </div>
                      </div>
                      <span className="text-green-600 font-semibold">✓ حاضر</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="flex gap-4 justify-center">
              <Button
                variant="outline"
                onClick={() => navigate('/dashboard')}
              >
                العودة للوحة التحكم
              </Button>
              
              <Button
                variant="success"
                onClick={() => {
                  showMessage('تم حفظ سجل الحضور بنجاح', 'success');
                  setTimeout(() => navigate('/dashboard'), 2000);
                }}
              >
                إنهاء وحفظ
              </Button>
            </div>
          </Card>
        </div>
      </div>
    </Layout>
  );
};

export default BarcodeScanPage;
