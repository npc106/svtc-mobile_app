import { useEffect, useState, type FormEvent } from 'react';
import { GraduationCap, Plus } from 'lucide-react';
import { API_CLIENT, type AdminClassItem } from '../../api';

export default function Classes() {
  const [classes, setClasses] = useState<AdminClassItem[]>([]);
  const [code, setCode] = useState('');
  const [name, setName] = useState('');
  const [instructor, setInstructor] = useState('');
  const [statusMessage, setStatusMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const loadClasses = () => {
    API_CLIENT.getClasses()
      .then((data) => setClasses(data))
      .catch(() => setErrorMessage('Không tải được danh sách lớp học.'));
  };

  useEffect(() => {
    loadClasses();
  }, []);

  const handleCreateClass = async (event: FormEvent) => {
    event.preventDefault();
    setIsSubmitting(true);
    setStatusMessage('');
    setErrorMessage('');

    try {
      const created = await API_CLIENT.createClass({ code: code.trim(), name: name.trim(), instructorName: instructor.trim() });
      setStatusMessage(`Đã tạo lớp học: ${created.name}`);
      setCode('');
      setName('');
      setInstructor('');
      loadClasses();
    } catch {
      setErrorMessage('Không thể tạo lớp học mới.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div style={{ padding: '1rem' }}>
      <h2 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
        <GraduationCap size={28} color="#6750A4" /> Quản lý lớp học
      </h2>

      {statusMessage && <div style={{ marginBottom: '0.75rem', padding: '0.75rem', background: '#E8F5E9', color: '#1B5E20', borderRadius: '6px' }}>{statusMessage}</div>}
      {errorMessage && <div style={{ marginBottom: '0.75rem', padding: '0.75rem', background: '#FCEEEE', color: '#BA1A1A', borderRadius: '6px' }}>{errorMessage}</div>}

      <form onSubmit={handleCreateClass} style={{ background: '#fff', padding: '1rem', borderRadius: '8px', boxShadow: '0 2px 4px rgba(0,0,0,0.05)', marginBottom: '1rem' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '0.75rem' }}>
          <input value={code} onChange={(event) => setCode(event.target.value)} placeholder="Mã lớp" style={{ padding: '0.65rem', borderRadius: '4px', border: '1px solid #ccc' }} required />
          <input value={name} onChange={(event) => setName(event.target.value)} placeholder="Tên lớp" style={{ padding: '0.65rem', borderRadius: '4px', border: '1px solid #ccc' }} required />
          <input value={instructor} onChange={(event) => setInstructor(event.target.value)} placeholder="Giảng viên" style={{ padding: '0.65rem', borderRadius: '4px', border: '1px solid #ccc' }} required />
        </div>
        <button type="submit" disabled={isSubmitting} style={{ marginTop: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.4rem', padding: '0.65rem 1rem', background: '#6750A4', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>
          <Plus size={16} /> {isSubmitting ? 'Đang tạo...' : 'Tạo lớp học'}
        </button>
      </form>

      <div style={{ background: '#fff', borderRadius: '8px', overflow: 'hidden', border: '1px solid #CAC4D0' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead style={{ background: '#F3EDF7' }}>
            <tr><th style={{ padding: '0.75rem', textAlign: 'left' }}>Mã</th><th style={{ padding: '0.75rem', textAlign: 'left' }}>Tên</th><th style={{ padding: '0.75rem', textAlign: 'left' }}>Giảng viên</th><th style={{ padding: '0.75rem', textAlign: 'left' }}>Trạng thái</th></tr>
          </thead>
          <tbody>
            {classes.map((item) => (
              <tr key={item.id} style={{ borderTop: '1px solid #CAC4D0' }}>
                <td style={{ padding: '0.75rem' }}>{item.code}</td>
                <td style={{ padding: '0.75rem' }}>{item.name}</td>
                <td style={{ padding: '0.75rem' }}>{item.instructor}</td>
                <td style={{ padding: '0.75rem' }}>{item.status}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
