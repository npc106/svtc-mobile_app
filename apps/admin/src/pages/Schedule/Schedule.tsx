import React from 'react';
import { Calendar, BookOpen, Clock } from 'lucide-react';

export default function Schedule() {
  // Mock data dựa theo cấu trúc session trong openapi.yaml
  const sessions = [
    { id: 1, title: 'Lập trình Android nâng cao', room: 'Phòng Lab 3', instructor: 'Nguyễn Giảng Viên', time: '08:00 - 11:30 | 09/07/2026' },
    { id: 2, title: 'Kiểm thử phần mềm tự động', room: 'Phòng 402', instructor: 'Trần Giảng Viên', time: '13:30 - 17:00 | 10/07/2026' },
  ];

  return (
    <div style={{ padding: '1rem', fontFamily: 'sans-serif' }}>
      <h2 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.5rem' }}>
        <Calendar size={28} color="#2c3e50" /> Quản Lý Lịch Học & Buổi Học
      </h2>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1rem' }}>
        {sessions.map((session) => (
          <div key={session.id} style={{ background: '#fff', padding: '1.25rem', borderRadius: '8px', boxShadow: '0 2px 4px rgba(0,0,0,0.05)', borderLeft: '5px solid #3498db' }}>
            <h3 style={{ margin: '0 0 0.5rem 0', color: '#2c3e50', fontSize: '18px' }}>{session.title}</h3>
            <p style={{ margin: '0 0 0.5rem 0', fontSize: '14px', color: '#7f8c8d', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
              <BookOpen size={14} /> Giảng viên: {session.instructor}
            </p>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '1rem', paddingTop: '0.75rem', borderTop: '1px solid #f1f2f6', fontSize: '13px' }}>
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