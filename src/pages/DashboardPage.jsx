import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../components/Layout';
import Header from '../components/Header';
import Card from '../components/Card';
import Button from '../components/Button';

const DashboardPage = () => {
  const navigate = useNavigate();
  const [currentUser, setCurrentUser] = useState(null);

  useEffect(() => {
    const user = localStorage.getItem('currentUser');
    if (user) {
      setCurrentUser(JSON.parse(user));
    }
  }, []);

  return (
    <Layout>
      <div className="animate-fadeIn px-4 sm:px-6 lg:px-8">
        <Header userName={currentUser?.name} showLogout={true} />

        <div className="max-w-6xl mx-auto">
          {/* Welcome Section */}
          <div className="text-center mb-8 sm:mb-12">
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-gray-800 mb-2">
              لوحة التحكم
            </h2>
            <p className="text-sm sm:text-base text-gray-600">
              مرحباً بك في نظام إدارة الحضور والغياب
            </p>
          </div>

          {/* Main Cards Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6 lg:gap-8 mb-6 sm:mb-8">
            {/* Card 1: Attendance */}
            <Card hover={true} onClick={() => navigate('/attendance-selection')}>
              <div className="text-center py-6 sm:py-8 lg:py-10 px-4">
                <div className="w-16 h-16 sm:w-20 sm:h-20 lg:w-24 lg:h-24 mx-auto mb-3 sm:mb-4 bg-gradient-to-br from-blue-500 to-blue-600 rounded-full flex items-center justify-center shadow-lg transform transition-transform hover:scale-110">
                  <svg className="w-8 h-8 sm:w-12 sm:h-12 lg:w-14 lg:h-14 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
                  </svg>
                </div>
                <h3 className="text-lg sm:text-xl lg:text-2xl font-bold text-gray-800 mb-2">
                  تسجيل الحضور والغياب
                </h3>
                <p className="text-sm sm:text-base text-gray-600 leading-relaxed">
                  تسجيل حضور الأعضاء في الاجتماعات
                </p>
              </div>
            </Card>

            {/* Card 2: Reports */}
            <Card hover={true} onClick={() => navigate('/reports')}>
              <div className="text-center py-6 sm:py-8 lg:py-10 px-4">
                <div className="w-16 h-16 sm:w-20 sm:h-20 lg:w-24 lg:h-24 mx-auto mb-3 sm:mb-4 bg-gradient-to-br from-indigo-500 to-indigo-600 rounded-full flex items-center justify-center shadow-lg transform transition-transform hover:scale-110">
                  <svg className="w-8 h-8 sm:w-12 sm:h-12 lg:w-14 lg:h-14 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                </div>
                <h3 className="text-lg sm:text-xl lg:text-2xl font-bold text-gray-800 mb-2">
                  تقرير الحضور والغياب
                </h3>
                <p className="text-sm sm:text-base text-gray-600 leading-relaxed">
                  عرض وتحليل سجلات الحضور
                </p>
              </div>
            </Card>
          </div>

        </div>
      </div>
    </Layout>
  );
};

export default DashboardPage;
