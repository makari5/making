import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../components/Layout';
import Header from '../components/Header';
import Card from '../components/Card';
import Button from '../components/Button';
import Select from '../components/Select';
import Input from '../components/Input';
import { getAllUsers, getAttendanceRecords, getUserStatistics } from '../services/firestoreService';

const ReportsPage = () => {
  const navigate = useNavigate();
  const [reportMode, setReportMode] = useState('general'); // 'general' or 'individual'
  const [users, setUsers] = useState([]);
  const [attendanceRecords, setAttendanceRecords] = useState([]);
  const [loading, setLoading] = useState(false);

  // General Report Filters
  const [filters, setFilters] = useState({
    meetingType: '',
    groupName: '',
    date: ''
  });

  // قائمة المجموعات حسب نوع الاجتماع
  const groupOptions = {
    'اجتماع فرقة': ['براعم', 'أشبال', 'فتيان', 'مرشدات', 'متقدم', 'جوالة', 'قادة'],
    'اجتماع مكتب': ['القائد العام', 'الشؤون المالية', 'الشؤون الفنية', 'التدريب', 'العلاقات العامة', 'الإعلام'],
    'اجتماع لجنة': ['البرامج', 'المخيمات', 'التطوير', 'الأنشطة', 'الخدمة العامة', 'المشاريع']
  };

  // Individual Report
  const [selectedUserId, setSelectedUserId] = useState('');
  const [userStats, setUserStats] = useState(null);
  const [selectedUser, setSelectedUser] = useState(null);

  useEffect(() => {
    loadUsers();
  }, []);

  const loadUsers = async () => {
    const allUsers = await getAllUsers();
    setUsers(allUsers);
  };

  const handleGeneralReportSearch = async () => {
    setLoading(true);
    const records = await getAttendanceRecords(filters);
    
    // Enrich records with user data
    const enrichedRecords = await Promise.all(
      records.map(async (record) => {
        const user = users.find(u => u.id === record.userId);
        return {
          ...record,
          userName: user?.name || 'غير معروف',
          userSerialNumber: user?.serialNumber || '-'
        };
      })
    );
    
    setAttendanceRecords(enrichedRecords);
    setLoading(false);
  };

  const handleIndividualReportSearch = async () => {
    if (!selectedUserId) return;
    
    setLoading(true);
    const stats = await getUserStatistics(selectedUserId);
    const user = users.find(u => u.id === selectedUserId);
    
    setUserStats(stats);
    setSelectedUser(user);
    setLoading(false);
  };

  const formatDate = (timestamp) => {
    if (!timestamp) return '-';
    
    try {
      const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
      return date.toLocaleDateString('ar-EG', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch (error) {
      return '-';
    }
  };

  return (
    <Layout>
      <div className="animate-fadeIn">
        <Header showLogout={false} />

        <div className="max-w-6xl mx-auto">
          <Card>
            <h2 className="text-3xl font-bold text-center mb-8 text-gray-800">
              تقارير الحضور والغياب
            </h2>

            {/* Report Mode Selection */}
            <div className="flex gap-4 mb-8 justify-center">
              <Button
                variant={reportMode === 'general' ? 'primary' : 'outline'}
                onClick={() => {
                  setReportMode('general');
                  setAttendanceRecords([]);
                  setUserStats(null);
                }}
              >
                تقرير عام
              </Button>
              <Button
                variant={reportMode === 'individual' ? 'primary' : 'outline'}
                onClick={() => {
                  setReportMode('individual');
                  setAttendanceRecords([]);
                  setUserStats(null);
                }}
              >
                تقرير فردي
              </Button>
            </div>

            {/* General Report */}
            {reportMode === 'general' && (
              <div className="animate-slideUp">
                <div className="grid md:grid-cols-3 gap-4 mb-6">
                  <Select
                    label="نوع الاجتماع"
                    value={filters.meetingType}
                    onChange={(e) => {
                      setFilters({ ...filters, meetingType: e.target.value, groupName: '' });
                    }}
                    options={['اجتماع فرقة', 'اجتماع مكتب', 'اجتماع لجنة']}
                    placeholder="اختر نوع الاجتماع"
                  />
                  
                  {filters.meetingType && (
                    <Select
                      label="المجموعة"
                      value={filters.groupName}
                      onChange={(e) => setFilters({ ...filters, groupName: e.target.value })}
                      options={groupOptions[filters.meetingType] || []}
                      placeholder="اختر المجموعة"
                    />
                  )}
                  
                  <Input
                    label="التاريخ"
                    type="date"
                    value={filters.date}
                    onChange={(e) => setFilters({ ...filters, date: e.target.value })}
                  />
                </div>

                <div className="text-center mb-6">
                  <Button
                    variant="primary"
                    onClick={handleGeneralReportSearch}
                    disabled={loading}
                  >
                    {loading ? 'جاري البحث...' : 'بحث'}
                  </Button>
                </div>

                {attendanceRecords.length > 0 && (
                  <div className="overflow-x-auto">
                    <table className="w-full border-collapse">
                      <thead>
                        <tr className="bg-blue-500 text-white">
                          <th className="p-3 text-right border">#</th>
                          <th className="p-3 text-right border">الاسم</th>
                          <th className="p-3 text-right border">الرقم التسلسلي</th>
                          <th className="p-3 text-right border">نوع الاجتماع</th>
                          <th className="p-3 text-right border">المجموعة</th>
                          <th className="p-3 text-right border">الحالة</th>
                          <th className="p-3 text-right border">التاريخ</th>
                        </tr>
                      </thead>
                      <tbody>
                        {attendanceRecords.map((record, index) => (
                          <tr key={record.id} className="hover:bg-gray-50">
                            <td className="p-3 border">{index + 1}</td>
                            <td className="p-3 border font-semibold">{record.userName}</td>
                            <td className="p-3 border">{record.userSerialNumber}</td>
                            <td className="p-3 border">{record.meetingType}</td>
                            <td className="p-3 border">{record.groupName}</td>
                            <td className="p-3 border">
                              <span className={`px-3 py-1 rounded-full text-sm font-semibold ${
                                record.status === 'حضور' 
                                  ? 'bg-green-100 text-green-800' 
                                  : 'bg-red-100 text-red-800'
                              }`}>
                                {record.status}
                              </span>
                            </td>
                            <td className="p-3 border text-sm">{formatDate(record.timestamp)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}

                {!loading && attendanceRecords.length === 0 && filters.meetingType && (
                  <p className="text-center text-gray-500 py-8">
                    لا توجد سجلات مطابقة للبحث
                  </p>
                )}
              </div>
            )}

            {/* Individual Report */}
            {reportMode === 'individual' && (
              <div className="animate-slideUp">
                <div className="max-w-md mx-auto mb-6">
                  <Select
                    label="اختر العضو"
                    value={selectedUserId}
                    onChange={(e) => setSelectedUserId(e.target.value)}
                    options={users.map(user => ({
                      value: user.id,
                      label: `${user.name} - ${user.serialNumber}`
                    }))}
                    placeholder="اختر عضو"
                  />
                  
                  <div className="text-center mt-4">
                    <Button
                      variant="primary"
                      onClick={handleIndividualReportSearch}
                      disabled={loading || !selectedUserId}
                    >
                      {loading ? 'جاري التحميل...' : 'عرض التقرير'}
                    </Button>
                  </div>
                </div>

                {selectedUser && userStats && (
                  <div className="space-y-6">
                    {/* User Profile Card */}
                    <Card className="bg-gradient-to-r from-blue-500 to-indigo-600 text-white">
                      <div className="text-center">
                        <div className="w-24 h-24 mx-auto mb-4 bg-white rounded-full flex items-center justify-center">
                          <span className="text-4xl font-bold text-blue-600">
                            {selectedUser.name.charAt(0)}
                          </span>
                        </div>
                        <h3 className="text-2xl font-bold mb-2">{selectedUser.name}</h3>
                        <p className="text-lg mb-1">الرقم التسلسلي: {selectedUser.serialNumber}</p>
                        <p className="text-md">الرتبة: {selectedUser.role}</p>
                        <div className="mt-3">
                          <p className="text-md">📌 الفرقة: {selectedUser.firqa}</p>
                        </div>
                      </div>
                    </Card>

                    {/* Statistics Cards */}
                    <div className="grid md:grid-cols-4 gap-4">
                      <Card className="text-center bg-blue-50">
                        <p className="text-sm text-gray-600 mb-2">إجمالي الاجتماعات</p>
                        <p className="text-3xl font-bold text-blue-600">{userStats.totalMeetings}</p>
                      </Card>
                      
                      <Card className="text-center bg-green-50">
                        <p className="text-sm text-gray-600 mb-2">الحضور</p>
                        <p className="text-3xl font-bold text-green-600">{userStats.attended}</p>
                      </Card>
                      
                      <Card className="text-center bg-red-50">
                        <p className="text-sm text-gray-600 mb-2">الغياب</p>
                        <p className="text-3xl font-bold text-red-600">{userStats.absent}</p>
                      </Card>
                      
                      <Card className="text-center bg-purple-50">
                        <p className="text-sm text-gray-600 mb-2">نسبة الحضور</p>
                        <p className="text-3xl font-bold text-purple-600">{userStats.attendancePercentage}%</p>
                      </Card>
                    </div>

                    {/* Attendance History */}
                    <Card>
                      <h4 className="text-xl font-bold mb-4 text-gray-800">سجل الحضور</h4>
                      
                      {userStats.records.length === 0 ? (
                        <p className="text-center text-gray-500 py-8">
                          لا يوجد سجل حضور لهذا العضو
                        </p>
                      ) : (
                        <div className="space-y-2 max-h-96 overflow-y-auto">
                          {userStats.records.map((record, index) => (
                            <div
                              key={index}
                              className={`p-4 rounded-lg border ${
                                record.status === 'حضور'
                                  ? 'bg-green-50 border-green-200'
                                  : 'bg-red-50 border-red-200'
                              }`}
                            >
                              <div className="flex justify-between items-center">
                                <div>
                                  <p className="font-semibold">{record.meetingType}</p>
                                  <p className="text-sm text-gray-600">{record.groupName}</p>
                                </div>
                                <div className="text-left">
                                  <span className={`px-3 py-1 rounded-full text-sm font-semibold ${
                                    record.status === 'حضور'
                                      ? 'bg-green-500 text-white'
                                      : 'bg-red-500 text-white'
                                  }`}>
                                    {record.status}
                                  </span>
                                  <p className="text-xs text-gray-500 mt-1">
                                    {formatDate(record.timestamp)}
                                  </p>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </Card>
                  </div>
                )}
              </div>
            )}

            <div className="mt-8 text-center">
              <Button
                variant="outline"
                onClick={() => navigate('/dashboard')}
              >
                العودة للوحة التحكم
              </Button>
            </div>
          </Card>
        </div>
      </div>
    </Layout>
  );
};

export default ReportsPage;
