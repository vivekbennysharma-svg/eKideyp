import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { classApi, postApi, messageApi } from '../api/client';

function timeAgo(iso) {
  const d = (Date.now() - new Date(iso)) / 1000;
  if (d < 60) return 'just now';
  if (d < 3600) return Math.floor(d/60) + 'm ago';
  if (d < 86400) return Math.floor(d/3600) + 'h ago';
  return Math.floor(d/86400) + 'd ago';
}

export default function Home() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [classes, setClasses]   = useState([]);
  const [convos, setConvos]     = useState([]);
  const [loading, setLoading]   = useState(true);

  useEffect(() => {
    Promise.all([
      classApi.list(),
      messageApi.conversations(),
    ]).then(([cr, mr]) => {
      setClasses(cr.data.classes);
      setConvos(mr.data.conversations);
    }).finally(() => setLoading(false));
  }, []);

  const active  = classes.filter(c => c.status === 'active');
  const past    = classes.filter(c => c.status === 'completed');

  if (loading) return <div style={{ color:'var(--text-muted)', padding:40 }}>Loading…</div>;

  return (
    <div>
      {/* Dorji Banner */}
      <div className="dorji-banner">
        <img src="/public/dorji.png" alt="Dorji symbol" onError={e => e.target.style.display='none'} />
        <div className="dorji-banner-text">
          <h2>Good day, {user?.name?.split(' ')[0]} 👋</h2>
          <div className="dorji-banner-dzongkha">ཁྱོད་ཀྱི་ཤེས་ཡོན་དོན་ལུ།</div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid-3" style={{ marginBottom:28 }}>
        <div className="stat-card">
          <div className="stat-label">Active Classes</div>
          <div className="stat-value">{active.length}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Past Classes</div>
          <div className="stat-value">{past.length}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Conversations</div>
          <div className="stat-value">{convos.length}</div>
        </div>
      </div>

      <div style={{ display:'grid', gridTemplateColumns:'3fr 2fr', gap:24 }}>
        {/* Classes */}
        <div>
          <h3 style={{ marginBottom:14 }}>My Classes</h3>
          {active.length === 0 && (
            <div className="empty-state">
              <div className="empty-icon">🏫</div>
              <h3>No active classes</h3>
              <p>{user?.role === 'teacher' ? 'Create your first class using "+ New Class" in the sidebar.' : 'Join a class using "+ Join Class" in the sidebar.'}</p>
            </div>
          )}
          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:12 }}>
            {active.map(c => (
              <div key={c.id} className="class-card" onClick={() => navigate(`/dashboard/class/${c.id}`)}>
                <div className="class-card-header" style={{ background: c.color }}>
                  <div>
                    <div className="class-card-name">{c.name}</div>
                    <div className="class-card-term">{c.term}</div>
                  </div>
                </div>
                <div className="class-card-body">
                  <div className="class-card-meta">
                    <span>👤 {c.teacherName}</span>
                    <span>👥 {c.studentIds?.length ?? 0}</span>
                  </div>
                  <div style={{ fontSize:12, color:'var(--text-muted)', marginTop:4 }}>{c.code}</div>
                </div>
              </div>
            ))}
          </div>

          {/* Past classes */}
          {past.length > 0 && (
            <div style={{ marginTop:24 }}>
              <h3 style={{ marginBottom:12 }}>Past Classes</h3>
              {past.map(c => (
                <div key={c.id} className="card card-sm" style={{ marginBottom:8, cursor:'pointer', opacity:0.8, borderLeft:`4px solid ${c.color}` }}
                  onClick={() => navigate(`/dashboard/past/${c.id}`)}>
                  <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between' }}>
                    <div>
                      <div style={{ fontWeight:500, fontSize:14 }}>{c.name}</div>
                      <div style={{ fontSize:12, color:'var(--text-muted)' }}>{c.term}</div>
                    </div>
                    <span className="badge badge-gray">Completed</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent conversations */}
        <div>
          <h3 style={{ marginBottom:14 }}>Recent Messages</h3>
          {convos.length === 0 && (
            <div style={{ color:'var(--text-muted)', fontSize:14, padding:'20px 0' }}>No conversations yet.</div>
          )}
          {convos.slice(0, 6).map(cv => (
            <div key={`${cv.classId}-${cv.peerId}`} className="card card-sm" style={{ marginBottom:8, cursor:'pointer' }}
              onClick={() => navigate('/dashboard/messages', { state:{ classId:cv.classId, peerId:cv.peerId } })}>
              <div style={{ display:'flex', alignItems:'center', gap:8 }}>
                <div className="avatar avatar-sm">{(cv.peerName||'?').split(' ').map(w=>w[0]).slice(0,2).join('')}</div>
                <div style={{ flex:1, overflow:'hidden' }}>
                  <div style={{ fontWeight:500, fontSize:13 }}>{cv.peerName}</div>
                  <div style={{ fontSize:12, color:'var(--text-muted)', whiteSpace:'nowrap', overflow:'hidden', textOverflow:'ellipsis' }}>
                    {cv.lastMessage?.body?.slice(0,45)}…
                  </div>
                </div>
                <div style={{ fontSize:11, color:'var(--text-muted)', flexShrink:0 }}>{timeAgo(cv.lastMessage?.createdAt)}</div>
              </div>
            </div>
          ))}
          {convos.length > 0 && (
            <button className="btn btn-outline btn-sm w-full" style={{ marginTop:6 }} onClick={() => navigate('/dashboard/messages')}>
              All Messages
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
