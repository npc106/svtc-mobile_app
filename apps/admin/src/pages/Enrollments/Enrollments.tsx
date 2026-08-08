import { useEffect, useState } from 'react';
import { Users } from 'lucide-react';
import { API_CLIENT, type AdminEnrollmentItem } from '../../api';

export default function Enrollments() {
  const [items, setItems] = useState<AdminEnrollmentItem[]>([]);
  const [errorMessage, setErrorMessage] = useState('');

  const loadEnrollments = () => {
    API_CLIENT.getEnrollments()
      .then((data) => setItems(data))
      .catch(() => setErrorMessage('Không tải được danh sách đăng ký.'));
  };

  useEffect(() => {
    loadEnrollments();
  }, []);

  const handleApprove = async (id: string) => {
    try {
      await API_CLIENT.updateEnrollment(id, 'active');
      loadEnrollments();
    } catch {
      setErrorMessage('Không thể cập nhật trạng thái đăng ký.');
    }
  };

  const handleCancel = async (id: string) => {
    try {
      await API_CLIENT.updateEnrollment(id, 'cancelled');
      loadEnrollments();
    } catch {
      setErrorMessage('Không thể hủy đăng ký.');
    }
  };

  return (
    <div style={{ padding: '1rem' }}>
      <h2 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
        <Users size={28} color="#6750A4" /> Quản lý đăng ký học viên
      </h2>
      {errorMessage && <div style={{ marginBottom: '0.75rem', padding: '0.75rem', background: '#FCEEEE', color: '#BA1A1A', borderRadius: '6px' }}>{errorMessage}</div>}
      <div style={{ background: '#fff', borderRadius: '8px', overflow: 'hidden', border: '1px solid #CAC4D0' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead style={{ background: '#F3EDF7' }}>
            <tr><th style={{ padding: '0.75rem', textAlign: 'left' }}>Học viên</th><th style={{ padding: '0.75rem', textAlign: 'left' }}>Lớp</th><th style={{ padding: '0.75rem', textAlign: 'left' }}>Trạng thái</th><th style={{ padding: '0.75rem', textAlign: 'left' }}>Thao tác</th></tr>
          </thead>
          <tbody>
            {items.map((item) => (
              <tr key={item.id} style={{ borderTop: '1px solid #CAC4D0' }}>
                <td style={{ padding: '0.75rem' }}>{item.studentName} ({item.studentCode})</td>
                <td style={{ padding: '0.75rem' }}>{item.className}</td>
                <td style={{ padding: '0.75rem' }}>{item.status}</td>
                <td style={{ padding: '0.75rem' }}>
                  <button onClick={() => handleApprove(item.id)} style={{ marginRight: '0.5rem', padding: '0.4rem 0.7rem', border: 'none', borderRadius: '4px', background: '#2ecc71', color: '#fff', cursor: 'pointer' }}>Duyệt</button>
                  <button onClick={() => handleCancel(item.id)} style={{ padding: '0.4rem 0.7rem', border: 'none', borderRadius: '4px', background: '#e74c3c', color: '#fff', cursor: 'pointer' }}>Hủy</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
