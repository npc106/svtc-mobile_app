import { useState } from 'react';
import Login from './pages/Login/Login';
import Students from './pages/Students/Students';
import Courses from './pages/Courses/Courses';
import Classes from './pages/Classes/Classes';
import Enrollments from './pages/Enrollments/Enrollments';
import Schedule from './pages/Schedule/Schedule';
import Notifications from './pages/Notifications/Notifications';
import { API_CLIENT } from './api';

type ActiveTab = 'dashboard' | 'students' | 'courses' | 'classes' | 'enrollments' | 'schedule' | 'notifications';

// Định nghĩa bảng màu Material 3 tương đồng với ứng dụng Android (Kotlin)
const M3Theme = {
  primary: '#6750A4',       // Màu tím đậm chủ đạo của Material 3 (M3 Muted Purple)
  primaryContainer: '#EADDFF', // Màu nền tím nhạt cho item được chọn
  onPrimaryContainer: '#21005D',
  surface: '#FEF7FF',       // Màu nền trang (Light Surface)
  surfaceContainer: '#F3EDF7', // Màu nền Sidebar (Navigation Drawer)
  onSurface: '#1D1B20',
  onSurfaceVariant: '#49454F',
  outlineVariant: '#CAC4D0',
};

function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(() => Boolean(API_CLIENT.getStoredAdminToken()));
  const [activeTab, setActiveTab] = useState<ActiveTab>('dashboard');

  const handleLogout = async () => {
    await API_CLIENT.logout();
    setIsLoggedIn(false);
    setActiveTab('dashboard');
  };

  if (!isLoggedIn) {
    return <Login onLoginSuccess={() => setIsLoggedIn(true)} />;
  }

  const renderContent = () => {
    switch (activeTab) {
      case 'students':
        return <Students />;
      case 'courses':
        return <Courses />;
      case 'classes':
        return <Classes />;
      case 'enrollments':
        return <Enrollments />;
      case 'schedule':
        return <Schedule />;
      case 'notifications':
        return <Notifications />;
      case 'dashboard':
      default:
        return (
          <div style={{ padding: '1rem' }}>
            <h2 style={{ color: M3Theme.onSurface, fontWeight: 500, margin: '0 0 8px 0' }}>Chào mừng quay trở lại, Admin!</h2>
            <p style={{ color: M3Theme.onSurfaceVariant, margin: 0 }}>Hệ thống quản trị dữ liệu học viên SVTC hiện đã đồng bộ ngôn ngữ thiết kế Material 3 với ứng dụng Mobile.</p>
          </div>
        );
    }
  };

  return (
    <div style={{ display: 'flex', fontFamily: '"Roboto", "Segoe UI", sans-serif', height: '100vh', margin: 0, backgroundColor: M3Theme.surface, color: M3Theme.onSurface }}>
      
      {/* Sidebar - Thiết kế theo chuẩn M3 Navigation Drawer (Bo góc tròn 28px ở cạnh phải) */}
      <div style={{ width: '280px', background: M3Theme.surfaceContainer, padding: '24px 12px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', borderRight: `1px solid ${M3Theme.outlineVariant}` }}>
        <div>
          <div style={{ padding: '0 16px' }}>
            <h3 style={{ margin: '0 0 4px 0', color: M3Theme.primary, fontSize: '20px', fontWeight: 600 }}>SVTC Portal</h3>
            <span style={{ fontSize: '12px', color: M3Theme.onSurfaceVariant }}>Hệ thống quản trị MVP</span>
          </div>
          <div style={{ height: '1px', backgroundColor: M3Theme.outlineVariant, margin: '16px 0' }} />
          
          <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
            {[
              { id: 'dashboard', label: '📊  Tổng quan' },
              { id: 'students', label: '👥  Quản lý học viên' },              { id: 'courses', label: '📘  Khóa học' },
              { id: 'classes', label: '🏫  Lớp học' },
              { id: 'enrollments', label: '📝  Đăng ký' },              { id: 'schedule', label: '📅  Quản lý lịch học' },
              { id: 'notifications', label: '🔔  Gửi thông báo' }
            ].map((item) => {
              const isActive = activeTab === item.id;
              return (
                <li 
                  key={item.id}
                  onClick={() => setActiveTab(item.id as ActiveTab)} 
                  style={{ 
                    padding: '12px 16px', 
                    cursor: 'pointer', 
                    borderRadius: '100px', // M3 Pill shape
                    background: isActive ? M3Theme.primaryContainer : 'transparent', 
                    color: isActive ? M3Theme.onPrimaryContainer : M3Theme.onSurfaceVariant,
                    fontWeight: isActive ? '600' : '500',
                    fontSize: '14px',
                    marginBottom: '4px',
                    transition: 'all 0.2s ease'
                  }}
                >
                  {item.label}
                </li>
              );
            })}
          </ul>
        </div>
        
        {/* Nút Đăng xuất bo tròn theo M3 Button style */}
        <button 
          onClick={handleLogout} 
          style={{ background: '#BA1A1A', color: '#fff', border: 'none', padding: '10px 24px', borderRadius: '100px', cursor: 'pointer', fontWeight: '600', fontSize: '14px' }}
        >
          Đăng xuất
        </button>
      </div>

      {/* Vùng hiển thị nội dung chính với viền bo nhẹ */}
      <div style={{ flex: 1, padding: '32px', overflowY: 'auto' }}>
        <div style={{ background: '#FFF', borderRadius: '16px', padding: '24px', minHeight: 'calc(100vh - 112px)', border: `1px solid ${M3Theme.outlineVariant}` }}>
          {renderContent()}
        </div>
      </div>
    </div>
  );
}

export default App;
