import { useEffect, useState, type FormEvent } from 'react';
import { Calendar, BookOpen, Clock, Plus } from 'lucide-react';
import { API_CLIENT, type AdminSessionItem } from '../../api';

export default function Schedule() {
  const [sessions, setSessions] = useState<AdminSessionItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');
  const [statusMessage, setStatusMessage] = useState('');
  const [title, setTitle] = useState('');
  const [room, setRoom] = useState('');
  const [instructor, setInstructor] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const loadSessions = () => {
    setIsLoading(true);
    API_CLIENT.getSchedule()
      .then((data) => {
        setSessions(data);
        setErrorMessage('');
      })
      .catch(() => {
        setErrorMessage('Không tải được lịch học từ backend.');
      })
      .finally(() => setIsLoading(false));
  };

  useEffect(() => {
    loadSessions();
  }, []);

  const handleCreateSession = async (event: FormEvent) => {
    event.preventDefault();
    setIsSubmitting(true);
    setStatusMessage('');
    setErrorMessage('');

    try {
      const created = await API_CLIENT.createSession({
        title: title.trim() || 'Buổi học mới',
        room: room.trim() || 'Online',
        instructorName: instructor.trim() || 'SVTC Admin',
        startAt: new Date().toISOString(),
        endAt: new Date(Date.now() + 2 * 60 * 60 * 1000).toISOString(),
      });
      setStatusMessage(`Đã tạo buổi học: ${created.title}`);
      setTitle('');
      setRoom('');
      setInstructor('');
      loadSessions();
    } catch {
      setErrorMessage('Không thể tạo buổi học mới.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div style={{ padding: '1rem', fontFamily: 'sans-serif' }}>
      <h2 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.5rem' }}>
        <Calendar size={28} color="#2c3e50" /> Quản Lý Lịch Học & Buổi Học
      </h2>

      {isLoading && <p style={{ color: '#7f8c8d' }}>Đang tải lịch học...</p>}

      {statusMessage && (
        <div style={{ marginBottom: '1rem', padding: '0.75rem', borderRadius: '6px', background: '#E8F5E9', color: '#1B5E20', fontSize: '14px' }}>
          {statusMessage}
        </div>
      )}

      {errorMessage && (
        <div style={{ marginBottom: '1rem', padding: '0.75rem', borderRadius: '6px', background: '#FCEEEE', color: '#BA1A1A', fontSize: '14px' }}>
          {errorMessage}
        </div>
      )}

      <form onSubmit={handleCreateSession} style={{ background: '#fff', padding: '1rem', borderRadius: '8px', boxShadow: '0 2px 4px rgba(0,0,0,0.05)', marginBottom: '1rem' }}>
        <h3 style={{ marginTop: 0 }}>Tạo buổi học mới</h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '0.75rem' }}>
          <input value={title} onChange={(event) => setTitle(event.target.value)} placeholder="Tiêu đề buổi học" style={{ padding: '0.65rem', borderRadius: '4px', border: '1px solid #ccc' }} />
          <input value={room} onChange={(event) => setRoom(event.target.value)} placeholder="Phòng / địa điểm" style={{ padding: '0.65rem', borderRadius: '4px', border: '1px solid #ccc' }} />
          <input value={instructor} onChange={(event) => setInstructor(event.target.value)} placeholder="Giảng viên" style={{ padding: '0.65rem', borderRadius: '4px', border: '1px solid #ccc' }} />
        </div>
        <button type="submit" disabled={isSubmitting} style={{ marginTop: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.4rem', padding: '0.65rem 1rem', border: 'none', borderRadius: '4px', background: '#3498db', color: '#fff', cursor: 'pointer' }}>
          <Plus size={16} /> {isSubmitting ? 'Đang tạo...' : 'Tạo buổi học'}
        </button>
      </form>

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
