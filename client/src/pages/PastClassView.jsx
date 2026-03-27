import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { classApi } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { showToast } from '../components/ui/Toast';

function fmtDate(iso) {
  return new Date(iso).toLocaleDateString('en-GB',{day:'2-digit',month:'short',year:'numeric'});
}

export default function PastClassView() {
  const { classId } = useParams();
  const navigate    = useNavigate();
  const { user }    = useAuth();
  const [cls, setCls]     = useState(null);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    classApi.get(classId)
      .then(r => setCls(r.data.class))
      .finally(() => setLoading(false));
  }, [classId]);

  const handleDelete = async () => {
    if (!window.confirm('Permanently delete this class record? This cannot be undone.')) return;
    setDeleting(true);
    try {
      await classApi.delete(classId);
      showToast('Class record deleted.');
      navigate('/dashboard');
    } catch (err) {
      showToast(err.message, 'error');
      setDeleting(false);
    }
  };

  if (loading) return <div style={{ color:'var(--text-muted)', padding:20 }}>Loading…</div>;
  if (!cls)    return <div>Class not found.</div>;

  const report = cls.finalReport;
  const isTeacher = user?.role === 'teacher' && cls.teacherId === user?.id;

  return (
    <div>
      <button className="btn btn-ghost btn-sm" style={{ marginBottom:16 }} onClick={() => navigate('/dashboard')}>
        ← Back to Home
      </button>

      {/* Report header */}
      <div className="report-header">
        <div style={{ display:'flex', alignItems:'flex-start', justifyContent:'space-between' }}>
          <div>
            <div style={{ fontSize:12, opacity:0.7, marginBottom:4 }}>{cls.code} · Completed {fmtDate(cls.completedAt)}</div>
            <h2 style={{ marginBottom:4 }}>{cls.name}</h2>
            <p>{cls.term}</p>
          </div>
          <span style={{ background:'rgba(255,255,255,0.15)', color:'#fff', padding:'4px 10px', borderRadius:20, fontSize:12 }}>
            Completed
          </span>
        </div>
      </div>

      {/* Final report */}
      {report ? (
        <>
          <h3 style={{ marginBottom:14 }}>Final Results</h3>
          {report.studentReports.map(sr => {
            // For students, only show their own
            if (!isTeacher && sr.studentId !== user?.id) return null;
            return (
              <div key={sr.studentId} className="card" style={{ marginBottom:14 }}>
                <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:14 }}>
                  <div style={{ display:'flex', alignItems:'center', gap:10 }}>
                    <div className="avatar avatar-md">{sr.studentAvatar}</div>
                    <div>
                      <div style={{ fontWeight:600 }}>{sr.studentName}</div>
                      <div style={{ fontSize:13, color:'var(--text-muted)' }}>
                        {sr.totalMax > 0 ? `${sr.totalEarned}/${sr.totalMax} total marks` : 'No graded work'}
                      </div>
                    </div>
                  </div>
                  <div style={{ textAlign:'right' }}>
                    <div style={{ fontSize:11, color:'var(--text-muted)', marginBottom:2 }}>Final Average</div>
                    <div style={{ fontSize:26, fontWeight:700, color: sr.average >= 50 ? 'var(--success)' : 'var(--danger)' }}>
                      {sr.average !== null ? `${sr.average}%` : '—'}
                    </div>
                  </div>
                </div>
                <table style={{ width:'100%', borderCollapse:'collapse', fontSize:13 }}>
                  <thead>
                    <tr style={{ borderBottom:'1px solid var(--border)' }}>
                      <th style={{ textAlign:'left', padding:'6px 0', color:'var(--text-muted)', fontWeight:500 }}>Post</th>
                      <th style={{ textAlign:'center', padding:'6px 0', color:'var(--text-muted)', fontWeight:500 }}>Type</th>
                      <th style={{ textAlign:'center', padding:'6px 0', color:'var(--text-muted)', fontWeight:500 }}>Score</th>
                    </tr>
                  </thead>
                  <tbody>
                    {sr.scores.map(s => (
                      <tr key={s.postId} style={{ borderBottom:'1px solid var(--border)' }}>
                        <td style={{ padding:'8px 0' }}>{s.title}</td>
                        <td style={{ textAlign:'center', padding:'8px 0' }}>
                          <span className={`tag tag-${s.type}`}>{s.type}</span>
                        </td>
                        <td style={{ textAlign:'center', padding:'8px 0', fontWeight:600,
                          color: s.score === null ? 'var(--text-muted)' : s.score/s.maxScore >= 0.5 ? 'var(--success)' : 'var(--danger)' }}>
                          {s.score !== null ? `${s.score}/${s.maxScore}` : '—'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            );
          })}
        </>
      ) : (
        <div className="card" style={{ textAlign:'center', padding:32, color:'var(--text-muted)' }}>
          No final report was generated for this class.
        </div>
      )}

      {/* Delete (teacher only) */}
      {isTeacher && (
        <div style={{ marginTop:32, paddingTop:24, borderTop:'1px solid var(--border)' }}>
          <h4 style={{ marginBottom:8, color:'var(--danger)' }}>Danger Zone</h4>
          <p style={{ fontSize:14, color:'var(--text-secondary)', marginBottom:14 }}>
            Permanently delete this class record and all associated posts and messages. This cannot be undone.
          </p>
          <button className="btn btn-danger" onClick={handleDelete} disabled={deleting}>
            {deleting ? 'Deleting…' : 'Delete Class Record'}
          </button>
        </div>
      )}
    </div>
  );
}
