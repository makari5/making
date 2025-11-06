import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

const SplashPage = () => {
  const navigate = useNavigate();

  useEffect(() => {
    const timer = setTimeout(() => {
      navigate('/login');
    }, 4000);

    return () => clearTimeout(timer);
  }, [navigate]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-600 via-indigo-600 to-purple-700 flex items-center justify-center animate-fadeIn">
      <div className="text-center text-white px-6 animate-slideUp">
        <div className="mb-8">
          <div className="w-32 h-32 sm:w-40 sm:h-40 mx-auto bg-white rounded-full flex items-center justify-center shadow-2xl p-2 overflow-hidden">
            <img 
              src="/images/logo.png" 
              alt="شعار المجموعة" 
              className="w-full h-full object-contain"
            />
          </div>
        </div>
        
        <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold mb-4 drop-shadow-2xl">
          مجموعة أولاد العدرا الكشفية والإرشادية
        </h1>
        
        <p className="text-xl sm:text-2xl md:text-3xl font-semibold mb-8 drop-shadow-xl">
          مكتب الافتقاد
        </p>
        
        <p className="text-lg sm:text-xl md:text-2xl font-medium drop-shadow-xl">
          سجل الحضور والغياب الإلكتروني
        </p>
        
        <div className="mt-12">
          <div className="inline-block">
            <div className="flex gap-3">
              <div className="w-3 h-3 sm:w-4 sm:h-4 bg-white rounded-full animate-pulse shadow-lg"></div>
              <div className="w-3 h-3 sm:w-4 sm:h-4 bg-white rounded-full animate-pulse shadow-lg" style={{ animationDelay: '0.2s' }}></div>
              <div className="w-3 h-3 sm:w-4 sm:h-4 bg-white rounded-full animate-pulse shadow-lg" style={{ animationDelay: '0.4s' }}></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SplashPage;
