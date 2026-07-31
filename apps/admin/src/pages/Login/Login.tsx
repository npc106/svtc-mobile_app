import { useState, type FormEvent } from 'react';
import { API_CLIENT, ApiError } from '../../api';

export default function Login({ onLoginSuccess }: { onLoginSuccess: () => void }) {
  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('admin123');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setIsSubmitting(true);

    try {
      await API_CLIENT.login(username.trim(), password);
      onLoginSuccess();
    } catch (err) {
      const message = err instanceof ApiError ? err.message : 'Không thể kết nối backend mock.';
      setError(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', backgroundColor: '#f5f5f5', fontFamily: 'sans-serif' }}>
      <form onSubmit={handleSubmit} style={{ padding: '2rem', background: '#fff', borderRadius: '8px', boxShadow: '0 4px 6px rgba(0,0,0,0.1)', width: '320px' }}>
        <h2 style={{ textAlign: 'center', marginBottom: '0.5rem', color: '#333' }}>SVTC Admin Login</h2>
        <p style={{ textAlign: 'center', margin: '0 0 1.5rem 0', color: '#666', fontSize: '13px' }}>Mock: admin / admin123</p>

        <div style={{ marginBottom: '1rem' }}>
          <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '14px' }}>Tài khoản</label>
          <input type="text" value={username} onChange={(e) => setUsername(e.target.value)} style={{ width: '100%', padding: '0.5rem', boxSizing: 'border-box' }} required />
        </div>

        <div style={{ marginBottom: '1rem' }}>
          <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '14px' }}>Mật khẩu</label>
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} style={{ width: '100%', padding: '0.5rem', boxSizing: 'border-box' }} required />
        </div>

        {error && (
          <div style={{ marginBottom: '1rem', color: '#BA1A1A', background: '#FCEEEE', padding: '0.75rem', borderRadius: '6px', fontSize: '13px' }}>
            {error}
          </div>
        )}

        <button type="submit" disabled={isSubmitting} style={{ width: '100%', padding: '0.75rem', background: isSubmitting ? '#9ca3af' : '#007bff', color: '#fff', border: 'none', borderRadius: '4px', cursor: isSubmitting ? 'default' : 'pointer' }}>
          {isSubmitting ? 'Đang đăng nhập...' : 'Đăng nhập'}
        </button>
      </form>
    </div>
  );
}
