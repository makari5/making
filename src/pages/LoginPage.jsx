import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../components/Layout';
import Card from '../components/Card';
import Input from '../components/Input';
import Button from '../components/Button';
import { validateLogin, getUserBySerialNumber, getUserStatistics } from '../services/firestoreService';

const LoginPage = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('login'); // 'login' or 'info'
  const [formData, setFormData] = useState({
    stage: 'قائد',
    serialNumber: '',
    password: ''
  });
  const [infoSerialNumber, setInfoSerialNumber] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [infoError, setInfoError] = useState('');

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const result = await validateLogin(formData.serialNumber, formData.password);
      
      if (result.success) {
        localStorage.setItem('currentUser', JSON.stringify(result.user));
        navigate('/dashboard');
      } else {
        setError(result.message);
      }
    } catch (err) {
      setError('حدث خطأ أثناء تسجيل الدخول');
    } finally {
      setLoading(false);
    }
  };

  const handleInfoSearch = async (e) => {
    e.preventDefault();
    setLoading(true);
    setInfoError('');

    try {
      const user = await getUserBySerialNumber(infoSerialNumber);
      
      if (!user) {
        setInfoError('الرقم التسلسلي غير موجود');
        setLoading(false);
        return;
      }
      
      const stats = await getUserStatistics(user.id);
      
      // الانتقال لصفحة المعلومات مع تمرير البيانات
      navigate('/user-info', { 
        state: { 
          userInfo: user, 
          userStats: stats 
        } 
      });
    } catch (err) {
      setInfoError('حدث خطأ أثناء جلب المعلومات');
      setLoading(false);
    }
  };

  return (
    <Layout>
      <div className="max-w-md mx-auto animate-fadeIn">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-primary mb-3">
            مجموعة أولاد العدرا الكشفية والإرشادية
          </h1>
          <p className="text-xl text-gray-600">مكتب الافتقاد</p>
        </div>

        <Card>
          {/* Tabs */}
          <div className="flex mb-6 border-b border-gray-200">
            <button
              onClick={() => {
                setActiveTab('login');
                setError('');
                setInfoError('');
              }}
              className={`flex-1 pb-3 text-lg font-semibold transition-all ${
                activeTab === 'login'
                  ? 'text-blue-600 border-b-2 border-blue-600'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              🔑 تسجيل الدخول
            </button>
            <button
              onClick={() => {
                setActiveTab('info');
                setError('');
                setInfoError('');
              }}
              className={`flex-1 pb-3 text-lg font-semibold transition-all ${
                activeTab === 'info'
                  ? 'text-blue-600 border-b-2 border-blue-600'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              📊 المعلومات
            </button>
          </div>

          {/* تسجيل الدخول Tab */}
          {activeTab === 'login' && (
            <>
              <h2 className="text-2xl font-bold text-center mb-6 text-gray-800">
                تسجيل الدخول
              </h2>

              {error && (
                <div className="mb-4 p-4 bg-red-100 border border-red-400 text-red-700 rounded-lg text-center animate-shake">
                  {error}
                </div>
              )}

              <form onSubmit={handleSubmit}>
            <Input
              label="المرحلة"
              name="stage"
              value={formData.stage}
              onChange={handleChange}
              disabled={true}
            />

            <Input
              label="الرقم التسلسلي"
              name="serialNumber"
              type="number"
              value={formData.serialNumber}
              onChange={handleChange}
              placeholder="أدخل الرقم التسلسلي"
              required
            />

            <Input
              label="كلمة المرور"
              name="password"
              type="password"
              value={formData.password}
              onChange={handleChange}
              placeholder="أدخل كلمة المرور"
              required
            />

                <Button
                  type="submit"
                  variant="primary"
                  size="large"
                  className="w-full mt-6"
                  disabled={loading}
                >
                  {loading ? 'جاري التحقق...' : 'تسجيل الدخول'}
                </Button>
              </form>
            </>
          )}

          {/* المعلومات Tab */}
          {activeTab === 'info' && (
            <>
              <h2 className="text-2xl font-bold text-center mb-6 text-gray-800">
                معلوماتي
              </h2>

              {infoError && (
                <div className="mb-4 p-4 bg-red-100 border border-red-400 text-red-700 rounded-lg text-center animate-shake">
                  {infoError}
                </div>
              )}

              <form onSubmit={handleInfoSearch}>
                <Input
                  label="الرقم التسلسلي"
                  type="number"
                  value={infoSerialNumber}
                  onChange={(e) => setInfoSerialNumber(e.target.value)}
                  placeholder="أدخل رقمك التسلسلي"
                  required
                />

                <Button
                  type="submit"
                  variant="primary"
                  size="large"
                  className="w-full mt-6"
                  disabled={loading}
                >
                  {loading ? 'جاري البحث...' : 'عرض المعلومات'}
                </Button>
              </form>
            </>
          )}
        </Card>
      </div>
    </Layout>
  );
};

export default LoginPage;
