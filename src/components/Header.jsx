import React from 'react';
import { useNavigate } from 'react-router-dom';

const Header = ({ userName, showLogout = false }) => {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem('currentUser');
    navigate('/login');
  };

  return (
    <header className="bg-white rounded-2xl shadow-lg p-4 sm:p-6 mb-6 sm:mb-8 animate-fadeIn">
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1">
          <h1 className="text-xl sm:text-2xl lg:text-3xl font-bold text-primary mb-1 sm:mb-2">
            مجموعة أولاد العدرا الكشفية والإرشادية
          </h1>
          <p className="text-sm sm:text-base lg:text-lg text-gray-600">مكتب الافتقاد</p>
          
          {userName && (
            <p className="text-base sm:text-lg font-semibold text-gray-800 mt-2 sm:mt-3">
              {userName}
            </p>
          )}
        </div>
        
        {showLogout && (
          <button
            onClick={handleLogout}
            className="w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-red-500 hover:bg-red-600 text-white flex items-center justify-center transition-all duration-300 hover:scale-110 shadow-lg flex-shrink-0"
            title="تسجيل الخروج"
          >
            <svg className="w-5 h-5 sm:w-6 sm:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
            </svg>
          </button>
        )}
      </div>
    </header>
  );
};

export default Header;
