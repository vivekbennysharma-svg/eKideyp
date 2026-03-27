import React from 'react';

function timeAgo(iso) {
  const d = (Date.now() - new Date(iso)) / 1000;
  if (d < 60) return 'just now';
  if (d < 3600) return Math.floor(d/60) + 'm ago';
  if (d < 86400) return Math.floor(d/3600) + 'h ago';
  return Math.floor(d/86400) + 'd ago';
}

function fmtDate(iso) {
  return new Date(iso).toLocaleDateString('en-GB',{day:'2-digit',month:'short',year:'numeric'});
}

export default function PostCard({ post: p, onClick }) {
  const sub = p.mySubmission;
  const graded = sub?.grade !== null && sub?.grade !== undefined;

  return (
    <div className="card" style={{ marginBottom:12, cursor:'pointer', transition:'box-shadow 0.15s' }}
      onClick={onClick}
      onMouseEnter={e => e.currentTarget.style.boxShadow='var(--shadow-md)'}
      onMouseLeave={e => e.currentTarget.style.boxShadow=''}>
      <div style={{ display:'flex', alignItems:'flex-start', justifyContent:'space-between', gap:10, marginBottom:8 }}>
        <div style={{ display:'flex', alignItems:'center', gap:8 }}>
          <span className={`tag tag-${p.type}`}>{p.type}</span>
          {p.type === 'quiz' && p.quiz?.endsAt && new Date(p.quiz.endsAt) < new Date() && (
            <span className="badge badge-gray">Closed</span>
          )}
          {p.type === 'assignment' && p.assignment?.dueDate && (
            <span style={{ fontSize:12, color:'var(--warning)' }}>Due {fmtDate(p.assignment.dueDate)}</span>
          )}
        </div>
        <span style={{ fontSize:12, color:'var(--text-muted)', whiteSpace:'nowrap' }}>{timeAgo(p.createdAt)}</span>
      </div>
      <h4 style={{ marginBottom:6, fontSize:15 }}>{p.title}</h4>
      <p style={{ fontSize:14, lineHeight:1.6, display:'-webkit-box', WebkitLineClamp:2, WebkitBoxOrient:'vertical', overflow:'hidden' }}>{p.body}</p>
      {/* Student status */}
      {sub !== undefined && (
        <div style={{ marginTop:10, display:'flex', gap:8 }}>
          {p.type === 'quiz' && (
            sub ? <span className="badge badge-green">✓ Attempted — {sub.score}/{p.quiz?.questions?.length}</span>
                : <span className="badge badge-gray">Not attempted</span>
          )}
          {p.type === 'assignment' && (
            sub ? (graded
              ? <span className="badge badge-green">Graded: {sub.grade}/{p.assignment?.maxMarks}</span>
              : <span className="badge badge-amber">Submitted — Awaiting grade</span>)
            : <span className="badge badge-red">Not submitted</span>
          )}
        </div>
      )}
      {/* Teacher submission count */}
      {p.submissions !== undefined && (
        <div style={{ marginTop:10 }}>
          <span className="badge badge-blue">{Object.keys(p.submissions).length} submissions</span>
        </div>
      )}
    </div>
  );
}
