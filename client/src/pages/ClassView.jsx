import React, { useEffect, useState, useContext } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { classApi, postApi } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { ModalContext } from './Dashboard';
import PostCard from '../components/posts/PostCard';
import { showToast } from '../components/ui/Toast';

const TABS = ['All','Notes','Quiz','Assignment'];

function fmtDate(iso) {
  return new Date(iso).toLocaleDateString('en-GB',{day:'2-digit',month:'short',year:'numeric'});
}

export default function ClassView() {
  const { classId }   = useParams();
  const { user }      = useAuth();
  const navigate      = useNavigate();
  const { openModal } = useContext(ModalContext);
  const [cls, setCls]     = useState(null);
  const [posts, setPosts] = useState([]);
  const [tab, setTab]     = useState('All');
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    Promise.all([classApi.get(classId), postApi.listForClass(classId)])
      .then(([cr, pr]) => { setCls(cr.data.class); setPosts(pr.data.posts); })
      .catch(() => showToast('Failed to load class.', 'error'))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, [classId]);

  const isTeacher = user?.role === 'teacher' && cls?.teacherId === user?.id;
  const filtered  = tab === 'All' ? posts : posts.filter(p => p.type === tab.toLowerCase());

  if (loading) return <div style={{ color:'var(--text-muted)', padding:20 }}>Loading…</div>;
  if (!cls)    return <div style={{ color:'var(--danger)', padding:20 }}>Class not found.</div>;

  return (
    <div>
      {/* Class header */}
      <div style={{ background:cls.color, borderRadius:'var(--radius-xl)', padding:'24px 26px', marginBottom:22, color:'#fff' }}>
        <div style={{ fontSize:12, opacity:0.75, marginBottom:4 }}>{cls.code} · {cls.term}</div>
        <h2 style={{ color:'#fff', fontSize:24, marginBottom:4 }}>{cls.name}</h2>
        <p style={{ color:'rgba(255,255,255,0.8)', fontSize:14, marginBottom:12 }}>{cls.description}</p>
        <div style={{ display:'flex', alignItems:'center', gap:16, fontSize:13, opacity:0.85 }}>
          <span>👩‍🏫 {cls.teacherName}</span>
          <span>👥 {cls.students?.length ?? 0} students</span>
        </div>
        {isTeacher && cls.status === 'active' && (
          <div style={{ display:'flex', gap:8, marginTop:14 }}>
            <button className="btn btn-sm" style={{ background:'rgba(255,255,255,0.15)', color:'#fff', border:'1px solid rgba(255,255,255,0.25)' }}
              onClick={() => openModal('manage-students', { classId })}>
              Manage Students
            </button>
            <button className="btn btn-sm" style={{ background:'rgba(255,255,255,0.15)', color:'#fff', border:'1px solid rgba(255,255,255,0.25)' }}
              onClick={() => navigate(`/dashboard/class/${classId}/gradebook`)}>
              Gradebook
            </button>
            <button className="btn btn-sm" style={{ background:'rgba(255,255,255,0.15)', color:'#fff', border:'1px solid rgba(255,255,255,0.25)' }}
              onClick={() => openModal('end-term', { classId })}>
              End Term
            </button>
          </div>
        )}
        {!isTeacher && cls.status === 'active' && (
          <button className="btn btn-sm" style={{ marginTop:12, background:'rgba(255,255,255,0.15)', color:'#fff', border:'1px solid rgba(255,255,255,0.25)' }}
            onClick={() => openModal('ask-teacher', { classId })}>
            💬 Ask Teacher Privately
          </button>
        )}
        {cls.status === 'completed' && (
          <span className="badge badge-gray" style={{ marginTop:12, display:'inline-block' }}>Term Ended — {fmtDate(cls.completedAt)}</span>
        )}
      </div>

      {/* Tabs */}
      <div className="tabs">
        {TABS.map(t => (
          <button key={t} className={`tab ${tab===t?'active':''}`} onClick={() => setTab(t)}>{t}</button>
        ))}
      </div>

      {/* Posts */}
      {filtered.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">📭</div>
          <h3>No {tab === 'All' ? '' : tab.toLowerCase()} posts yet</h3>
          {isTeacher && <p>Click "+ New Post" in the top bar to create one.</p>}
        </div>
      ) : (
        filtered.map(p => (
          <PostCard key={p.id} post={p} classId={classId}
            onClick={() => navigate(`/dashboard/class/${classId}/post/${p.id}`)} />
        ))
      )}
    </div>
  );
}
