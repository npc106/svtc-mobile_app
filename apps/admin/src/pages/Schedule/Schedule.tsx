import { useEffect, useState } from 'react';
import { Calendar, BookOpen, Clock } from 'lucide-react';
import { API_CLIENT, type AdminSessionItem } from '../../api';

export default function Schedule() {
  const [sessions, setSessions] = useState<AdminSessionItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    API_CLIENT.getSchedule()
      .then((data) => {
        setSessions(data);
        setErrorMessage('');
      })
      .catch(() => {
        setErrorMessage('Không tải được lịch học từ backend mock.');
      })
      .finally(() => setIsLoading(false));
  }, []);

  return (
    <div style={{ padding: '1rem', fontFamily: 'sans-serif' }}>
      <h2 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.5rem' }}>
        <Calendar size={28} color="#2c3e50" /> Quản Lý Lịch Học & Buổi Học
      </h2>

      {isLoading && <p style={{ color: '#7f8c8d' }}>Đang tải lịch học...</p>}

      {errorMessage && (
        <div style={{ marginBottom: '1rem', padding: '0.75rem', borderRadius: '6px', background: '#FCEEEE', color: '#BA1A1A', fontSize: '14px' }}>
          {errorMessage}
        </div>
      )}

      {!isLoading && !errorMessage && sessions.length === 0 && (
        <p style={{ color: '#7f8c8d' }}>Chưa có buổi học.</p>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1rem' }}>
        {sessions.map((session) => (
          <div key={session.id} style={{ background: '#fff', padding: '1.25rem', borderRadius: '8px', boxShadow: '0 2px 4px rgba(0,0,0,0.05)', borderLeft: '5px solid #3498db' }}>
            <h3 style={{ margin: '0 0 0.5rem 0', color: '#2c3e50', fontSize: '18px' }}>{session.title}</h3>
            <p style={{ margin: '0 0 0.5rem 0', fontSize: '14px', color: '#7f8c8d', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
              <BookOpen size={14} /> Giảng viên: {session.instructor}
            </p>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '1rem', paddingTop: '0.75rem', borderTop: '1px solid #f1f2f6', fontSize: '13px', gap: '1rem' }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', color: '#e67e22', fontWeight: 'bold' }}>
                <Clock size={14} /> {session.time}
              </span>
              <span style={{ background: '#f1f2f6', padding: '0.25rem 0.5rem', borderRadius: '4px', fontWeight: '500' }}>
                {session.room}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
