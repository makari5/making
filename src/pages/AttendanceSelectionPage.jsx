import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../components/Layout';
import Header from '../components/Header';
import Card from '../components/Card';
import Button from '../components/Button';

const AttendanceSelectionPage = () => {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [selectedMeetingType, setSelectedMeetingType] = useState('');
  const [selectedGroup, setSelectedGroup] = useState('');
  const [currentUser, setCurrentUser] = useState(null);
  const [availableMeetingTypes, setAvailableMeetingTypes] = useState([]);
  const [filteredGroupOptions, setFilteredGroupOptions] = useState({});

  // جلب بيانات المستخدم عند تحميل الصفحة
  useEffect(() => {
    const userStr = localStorage.getItem('currentUser');
    if (userStr) {
      const user = JSON.parse(userStr);
      setCurrentUser(user);
      
      // تحديد أنواع الاجتماعات المتاحة
      const types = [];
      const options = {};
      
      // إذا كان يمسك فرقة
      if (user.firqa) {
        types.push('اجتماع فرقة');
        options['اجتماع فرقة'] = [user.firqa];
      }
      
      // إذا كان يمسك مكتب
      if (user.maktab) {
        types.push('اجتماع مكتب');
        options['اجتماع مكتب'] = [user.maktab];
      }
      
      // إذا كان يمسك لجنة
      if (user.lajna) {
        types.push('اجتماع لجنة');
        options['اجتماع لجنة'] = [user.lajna];
      }
      
      setAvailableMeetingTypes(types);
      setFilteredGroupOptions(options);
    }
  }, []);

  const handleMeetingTypeSelect = (type) => {
    setSelectedMeetingType(type);
    setStep(2);
  };

  const handleGroupSelect = (group) => {
    setSelectedGroup(group);
    proceedToBarcodeScan(group);
  };

  const proceedToBarcodeScan = (group) => {
    const meetingData = {
      meetingType: selectedMeetingType,
      groupName: group
    };
    
    navigate('/barcode-scan', { state: meetingData });
  };

  const handleBack = () => {
    if (step === 2) {
      setStep(1);
      setSelectedMeetingType('');
      setSelectedGroup('');
    } else {
      navigate('/dashboard');
    }
  };

  const getMeetingColor = (type) => {
    if (type === 'اجتماع فرقة') return 'from-blue-600 to-indigo-700';
    if (type === 'اجتماع مكتب') return 'from-purple-600 to-pink-700';
    if (type === 'اجتماع لجنة') return 'from-emerald-600 to-teal-700';
    return 'from-gray-600 to-gray-700';
  };

  const getGroupColor = (index) => {
    const colors = [
      'from-blue-500 to-blue-600',
      'from-indigo-500 to-indigo-600',
      'from-purple-500 to-purple-600',
      'from-pink-500 to-pink-600',
      'from-rose-500 to-rose-600',
      'from-teal-500 to-teal-600'
    ];
    return colors[index % colors.length];
  };

  return (
    <Layout>
      <div className="animate-fadeIn px-4 sm:px-6 lg:px-8">
        <Header showLogout={false} />

        <div className="max-w-6xl mx-auto">
          {/* Progress Indicator */}
          <div className="mb-10 sm:mb-12">
            <div className="flex items-center justify-center gap-3 sm:gap-6">
              {[1, 2].map((s) => (
                <div key={s} className="flex items-center">
                  <div className={`relative w-10 h-10 sm:w-12 sm:h-12 rounded-full flex items-center justify-center font-bold text-sm sm:text-base transition-all duration-500 ${
                    s < step ? 'bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-lg' :
                    s === step ? 'bg-gradient-to-br from-blue-600 to-indigo-700 text-white shadow-xl ring-4 ring-blue-200' :
                    'bg-gray-100 text-gray-400 border-2 border-gray-200'
                  }`}>
                    {s < step ? (
                      <svg className="w-5 h-5 sm:w-6 sm:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                      </svg>
                    ) : s}
                  </div>
                  {s < 2 && (
                    <div className={`w-16 sm:w-24 h-0.5 mx-2 transition-all duration-500 ${
                      s < step ? 'bg-gradient-to-r from-emerald-500 to-teal-600' : 'bg-gray-200'
                    }`} />
                  )}
                </div>
              ))}
            </div>
            <div className="text-center mt-6">
              <p className="text-base sm:text-lg text-gray-700 font-semibold tracking-wide">
                {step === 1 && 'البدء'}
                {step === 2 && !selectedMeetingType && 'اختيار نوع الاجتماع'}
                {step === 2 && selectedMeetingType && 'اختيار المجموعة'}
              </p>
            </div>
          </div>

          {/* Main Content Card */}
          <div className="bg-white rounded-2xl shadow-xl border border-gray-100 p-8 sm:p-10 lg:p-12">
            <div className="text-center mb-10 sm:mb-12">
              <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-gray-800 mb-3">
                {step === 1 && 'تسجيل الحضور والغياب'}
                {step === 2 && !selectedMeetingType && 'اختر نوع الاجتماع'}
                {step === 2 && selectedMeetingType && 'اختر المجموعة'}
              </h2>
              <div className="w-20 h-1 bg-gradient-to-r from-blue-600 to-indigo-700 mx-auto rounded-full"></div>
            </div>

            {/* Step 1: Start */}
            {step === 1 && (
              <div className="animate-slideUp text-center max-w-xl mx-auto">
                <div className="mb-10">
                  <div className="w-32 h-32 sm:w-40 sm:h-40 mx-auto mb-8 bg-gradient-to-br from-blue-600 to-indigo-700 rounded-2xl flex items-center justify-center shadow-2xl">
                    <svg className="w-16 h-16 sm:w-20 sm:h-20 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
                    </svg>
                  </div>
                  <p className="text-lg sm:text-xl text-gray-600 mb-10 leading-relaxed">
                    ابدأ عملية تسجيل الحضور والغياب للأعضاء
                  </p>
                </div>
                <button
                  onClick={() => setStep(2)}
                  className="w-full py-5 sm:py-6 px-10 bg-gradient-to-r from-blue-600 to-indigo-700 text-white text-xl sm:text-2xl font-bold rounded-xl shadow-lg hover:shadow-2xl transform hover:scale-[1.02] transition-all duration-300"
                >
                  ابدأ الآن
                </button>
              </div>
            )}

            {/* Step 2: Choose Meeting Type */}
            {step === 2 && !selectedMeetingType && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 sm:gap-6 animate-slideUp max-w-4xl mx-auto">
                {availableMeetingTypes.length === 0 ? (
                  <div className="col-span-full text-center py-12">
                    <p className="text-xl text-gray-500">
                      لم يتم تعيين أي فرقة أو مكتب أو لجنة لهذا القائد
                    </p>
                  </div>
                ) : (
                  availableMeetingTypes.map((type, index) => (
                  <button
                    key={type}
                    onClick={() => handleMeetingTypeSelect(type)}
                    className="group relative overflow-hidden rounded-xl p-8 sm:p-10 bg-white border border-gray-200 hover:border-transparent shadow-md hover:shadow-2xl transform hover:scale-[1.03] transition-all duration-300"
                    style={{ animationDelay: `${index * 100}ms` }}
                  >
                    <div className={`absolute inset-0 bg-gradient-to-br ${getMeetingColor(type)} opacity-0 group-hover:opacity-100 transition-opacity duration-300`} />
                    <div className="relative text-center">
                      <div className="w-16 h-16 sm:w-20 sm:h-20 mx-auto mb-6 bg-gradient-to-br from-gray-100 to-gray-200 group-hover:from-white/20 group-hover:to-white/30 rounded-xl flex items-center justify-center transition-all duration-300">
                        <svg className="w-8 h-8 sm:w-10 sm:h-10 text-gray-600 group-hover:text-white transition-colors duration-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                        </svg>
                      </div>
                      <h3 className="text-xl sm:text-2xl font-bold text-gray-800 group-hover:text-white transition-colors duration-300">
                        {type}
                      </h3>
                    </div>
                  </button>
                  ))
                )}
              </div>
            )}

            {/* Step 2: Choose Group */}
            {step === 2 && selectedMeetingType && (
              <div className="animate-slideUp">
                <div className={`mb-10 p-6 sm:p-8 bg-gradient-to-r ${getMeetingColor(selectedMeetingType)} rounded-xl text-center shadow-lg`}>
                  <p className="text-2xl sm:text-3xl font-bold text-white">
                    {selectedMeetingType}
                  </p>
                </div>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
                  {filteredGroupOptions[selectedMeetingType]?.map((group, index) => (
                    <button
                      key={group}
                      onClick={() => handleGroupSelect(group)}
                      className="group relative overflow-hidden rounded-xl p-6 sm:p-8 bg-white border border-gray-200 hover:border-transparent shadow-md hover:shadow-xl transform hover:scale-[1.03] transition-all duration-300"
                      style={{ animationDelay: `${index * 50}ms` }}
                    >
                      <div className={`absolute inset-0 bg-gradient-to-br ${getGroupColor(index)} opacity-0 group-hover:opacity-100 transition-opacity duration-300`} />
                      <div className="relative text-center">
                        <div className="w-12 h-12 sm:w-14 sm:h-14 mx-auto mb-4 bg-gradient-to-br from-gray-100 to-gray-200 group-hover:from-white/20 group-hover:to-white/30 rounded-lg flex items-center justify-center transition-all duration-300">
                          <div className="w-6 h-6 sm:w-7 sm:h-7 bg-gray-400 group-hover:bg-white rounded-full transition-colors duration-300" />
                        </div>
                        <h3 className="text-lg sm:text-xl font-bold text-gray-800 group-hover:text-white transition-colors duration-300">
                          {group}
                        </h3>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Back Button */}
            <div className="mt-10 sm:mt-12 flex justify-center">
              <button
                onClick={handleBack}
                className="px-10 py-4 bg-gray-50 hover:bg-gray-100 text-gray-700 font-bold rounded-lg border border-gray-200 shadow-sm hover:shadow-md transform hover:scale-[1.02] transition-all duration-300 flex items-center gap-2"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                </svg>
                رجوع
              </button>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default AttendanceSelectionPage;
