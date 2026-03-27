import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { classApi } from '../api/client';
import { useAuth } from '../context/AuthContext';

export default function Students() {
  const { user }   = useAuth();
  const navigate   = useNavigate();
  const [classes, setClasses] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    classApi.list()
      .then(r => setClasses(r.data.classes.filter(c => c.status === 'active')))
      .finally(() => setLoading(false));
  }, []);

  // Build unique student list across all classes
  const studentMap = {};
  classes.forEach(c => {
    (c.students || []).forEach(s => {
      if (!studentMap[s.id]) studentMap[s.id] = { ...s, classes: [] };
      studentMap[s.id].classes.push({ id: c.id, name: c.name, color: c.color });
    });
  });
  const students = Object.values(studentMap);

  if (loading) return <div style={{ color:'var(--text-muted)', padding:20 }}>Loading…</div>;

  return (
    <div>
      <div style={{ marginBottom:24 }}>
        <h2 style={{ marginBottom:4 }}>All Students</h2>
        <p style={{ fontSize:14 }}>{students.length} students across {classes.length} active classes.</p>
      </div>

      {students.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">👥</div>
          <h3>No students yet</h3>
          <p>Students join your classes using class codes from the sidebar.</p>
        </div>
      ) : (
        <div style={{ display:'flex', flexDirection:'column', gap:10 }}>
          {students.map(s => (
            <div key={s.id} className="card card-sm" style={{ display:'flex', alignItems:'center', gap:14 }}>
              <div className="avatar avatar-md">{s.avatar}</div>
              <div style={{ flex:1 }}>
                <div style={{ fontWeight:600, fontSize:15 }}>{s.name}</div>
                <div style={{ fontSize:13, color:'var(--text-secondary)' }}>{s.email}</div>
                <div style={{ display:'flex', gap:6, marginTop:5, flexWrap:'wrap' }}>
                  {s.classes.map(c => (
                    <span key={c.id} style={{ fontSize:11, padding:'2px 8px', borderRadius:20, background: c.color+'22', color: c.color, fontWeight:500, border:`1px solid ${c.color}44` }}>
                      {c.name}
                    </span>
                  ))}
                </div>
              </div>
              <button className="btn btn-outline btn-sm"
                onClick={() => navigate('/dashboard/messages', { state: { peerId: s.id, classId: s.classes[0]?.id } })}>
                💬 Message
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
