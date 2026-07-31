import { useState, type FormEvent } from 'react';
import { Bell, Send } from 'lucide-react';
import { API_CLIENT } from '../../api';

export default function Notifications() {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  const handleSendNotification = async (e: FormEvent) => {
    e.preventDefault();
    setStatusMessage('');
    setErrorMessage('');
    setIsSending(true);

    try {
      const result = await API_CLIENT.sendNotification(title.trim(), content.trim());
      setStatusMessage(`Đã gửi thông báo mock tới ${result.delivered} nhóm nhận.`);
      setTitle('');
      setContent('');
    } catch (error) {
      setErrorMessage('Không thể gửi thông báo qua backend mock.');
      console.error('Lỗi gửi thông báo:', error);
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div style={{ padding: '1rem', fontFamily: 'sans-serif', maxWidth: '600px' }}>
      <h2 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.5rem' }}>
        <Bell size={28} color="#2c3e50" /> Gửi Thông Báo Hệ Thống
      </h2>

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

      <form onSubmit={handleSendNotification} style={{ background: '#fff', padding: '2rem', borderRadius: '8px', boxShadow: '0 2px 4px rgba(0,0,0,0.05)' }}>
        <div style={{ marginBottom: '1.25rem' }}>
          <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '14px', fontWeight: 'bold', color: '#34495e' }}>Tiêu đề thông báo</label>
          <input type="text" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Nhập tiêu đề..." style={{ width: '100%', padding: '0.75rem', borderRadius: '4px', border: '1px solid #ccc', boxSizing: 'border-box' }} required />
        </div>

        <div style={{ marginBottom: '1.5rem' }}>
          <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '14px', fontWeight: 'bold', color: '#34495e' }}>Nội dung chi tiết</label>
          <textarea value={content} onChange={(e) => setContent(e.target.value)} rows={5} placeholder="Nhập nội dung thông báo gửi đến học viên..." style={{ width: '100%', padding: '0.75rem', borderRadius: '4px', border: '1px solid #ccc', boxSizing: 'border-box', resize: 'vertical' }} required />
        </div>

        <button type="submit" disabled={isSending} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', width: '100%', padding: '0.75rem', background: isSending ? '#9ca3af' : '#3498db', color: '#fff', border: 'none', borderRadius: '4px', cursor: isSending ? 'default' : 'pointer', fontSize: '16px', fontWeight: 'bold' }}>
          <Send size={16} /> {isSending ? 'Đang gửi...' : 'Gửi Thông Báo Ngay'}
        </button>
      </form>
    </div>
  );
}
