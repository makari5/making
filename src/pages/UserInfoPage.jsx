import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import Layout from '../components/Layout';
import Button from '../components/Button';

const UserInfoPage = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [userInfo, setUserInfo] = useState(null);
  const [userStats, setUserStats] = useState(null);

  useEffect(() => {
    // جلب البيانات من state المُمرر من صفحة Login
    if (location.state && location.state.userInfo && location.state.userStats) {
      setUserInfo(location.state.userInfo);
      setUserStats(location.state.userStats);
    } else {
      // إذا لم يكن هناك بيانات، العودة لصفحة Login
      navigate('/login');
    }
  }, [location, navigate]);

  if (!userInfo || !userStats) {
    return null;
  }

  return (
    <Layout>
      <div className="max-w-2xl mx-auto animate-fadeIn px-4 py-8">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-primary mb-3">
            معلوماتي
          </h1>
          <div className="w-20 h-1 bg-gradient-to-r from-blue-600 to-indigo-700 mx-auto rounded-full"></div>
        </div>

        {/* بطاقة معلومات المستخدم */}
        <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden mb-6">
          <div className="bg-gradient-to-r from-blue-500 to-indigo-600 text-white p-8 text-center">
            <div className="w-24 h-24 mx-auto mb-4 bg-white rounded-full flex items-center justify-center">
              <span className="text-4xl font-bold text-blue-600">
                {userInfo.name.charAt(0)}
              </span>
            </div>
            <h2 className="text-3xl font-bold mb-2">{userInfo.name}</h2>
            <p className="text-xl mb-1">الرقم التسلسلي: {userInfo.serialNumber}</p>
            <p className="text-lg mt-2">الرتبة: {userInfo.role}</p>
            
            <div className="mt-4 space-y-2">
              {userInfo.firqa && (
                <div className="bg-white/20 backdrop-blur-sm rounded-lg px-4 py-2 inline-block">
                  <p className="text-md">📌 الفرقة: {userInfo.firqa}</p>
                </div>
              )}
              {userInfo.maktab && (
                <div className="bg-white/20 backdrop-blur-sm rounded-lg px-4 py-2 inline-block ml-2">
                  <p className="text-md">💼 المكتب: {userInfo.maktab}</p>
                </div>
              )}
              {userInfo.lajna && (
                <div className="bg-white/20 backdrop-blur-sm rounded-lg px-4 py-2 inline-block ml-2">
                  <p className="text-md">📋 اللجنة: {userInfo.lajna}</p>
                </div>
              )}
            </div>
          </div>

          {/* إحصائيات الحضور */}
          <div className="p-8">
            <h3 className="text-2xl font-bold text-gray-800 mb-6 text-center">
              إحصائيات الحضور
            </h3>
            
            <div className="grid grid-cols-2 gap-6 mb-6">
              <div className="bg-green-50 p-6 rounded-xl text-center border-2 border-green-200">
                <div className="text-green-600 mb-2">
                  <svg className="w-12 h-12 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <p className="text-sm text-gray-600 mb-2 font-semibold">الحضور</p>
                <p className="text-5xl font-bold text-green-600">{userStats.attended}</p>
              </div>
              
              <div className="bg-red-50 p-6 rounded-xl text-center border-2 border-red-200">
                <div className="text-red-600 mb-2">
                  <svg className="w-12 h-12 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <p className="text-sm text-gray-600 mb-2 font-semibold">الغياب</p>
                <p className="text-5xl font-bold text-red-600">{userStats.absent}</p>
              </div>
            </div>

            <div className="bg-gradient-to-r from-purple-50 to-pink-50 p-6 rounded-xl text-center border-2 border-purple-200">
              <div className="text-purple-600 mb-2">
                <svg className="w-12 h-12 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
              </div>
              <p className="text-sm text-gray-600 mb-2 font-semibold">نسبة الحضور</p>
              <p className="text-6xl font-bold text-purple-600">{userStats.attendancePercentage}%</p>
            </div>

            <div className="mt-6 bg-blue-50 p-4 rounded-lg border border-blue-200">
              <p className="text-center text-gray-700">
                <span className="font-semibold">إجمالي الاجتماعات:</span> {userStats.totalMeetings}
              </p>
            </div>
          </div>
        </div>

        {/* زر العودة */}
        <div className="flex justify-center gap-4">
          <Button
            onClick={() => navigate('/login')}
            variant="secondary"
            size="large"
            className="px-8"
          >
            العودة
          </Button>
        </div>
      </div>
    </Layout>
  );
};

export default UserInfoPage;
