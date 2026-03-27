import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { gradeApi, classApi } from '../api/client';

export default function GradeBook() {
  const { classId } = useParams();
  const navigate    = useNavigate();
  const [data, setData]   = useState(null);
  const [cls, setCls]     = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([classApi.get(classId), gradeApi.getGradebook(classId)])
      .then(([cr, gr]) => { setCls(cr.data.class); setData(gr.data); })
      .finally(() => setLoading(false));
  }, [classId]);

  if (loading) return <div style={{ color:'var(--text-muted)', padding:20 }}>Loading gradebook…</div>;
  if (!data)   return <div>Could not load gradebook.</div>;

  const { gradebook, posts } = data;

  return (
    <div>
      <button className="btn btn-ghost btn-sm" style={{ marginBottom:16 }}
        onClick={() => navigate(`/dashboard/class/${classId}`)}>
        ← Back to class
      </button>
      <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:20 }}>
        <div>
          <h2 style={{ marginBottom:4 }}>Gradebook</h2>
          <p style={{ fontSize:14 }}>{cls?.name} · {cls?.term}</p>
        </div>
      </div>

      {gradebook.length === 0 ? (
        <div className="empty-state"><div className="empty-icon">📊</div><h3>No students yet</h3></div>
      ) : (
        <div style={{ overflowX:'auto' }}>
          <table className="gradebook-table">
            <thead>
              <tr>
                <th style={{ minWidth:160 }}>Student</th>
                {posts.map(p => (
                  <th key={p.id} style={{ minWidth:120, textAlign:'center' }}>
                    <div>{p.title.length>18 ? p.title.slice(0,18)+'…' : p.title}</div>
                    <div style={{ fontSize:10, opacity:0.75, textTransform:'capitalize' }}>{p.type}</div>
                  </th>
                ))}
                <th style={{ textAlign:'center', minWidth:80 }}>Average</th>
              </tr>
            </thead>
            <tbody>
              {gradebook.map(({ student, entries }) => {
                const scored = entries.filter(e => (e.score ?? e.grade) !== null);
                const avg = scored.length > 0
                  ? Math.round(scored.reduce((s,e) => {
                      const earned = e.score ?? e.grade;
                      const max    = e.maxScore ?? e.maxMarks;
                      return s + (earned/max)*100;
                    }, 0) / scored.length)
                  : null;
                return (
                  <tr key={student.id}>
                    <td>
                      <div style={{ display:'flex', alignItems:'center', gap:8 }}>
                        <div className="avatar avatar-sm">{student.avatar}</div>
                        <span style={{ fontWeight:500 }}>{student.name}</span>
                      </div>
                    </td>
                    {entries.map(e => {
                      const val = e.type === 'quiz' ? e.score : e.grade;
                      const max = e.type === 'quiz' ? e.maxScore : e.maxMarks;
                      const cellClass = val === null
                        ? (e.attempted || e.submitted ? 'grade-cell-amber' : 'grade-cell-gray')
                        : (val/max >= 0.5 ? 'grade-cell-green' : 'grade-cell-red');
                      return (
                        <td key={e.postId} style={{ textAlign:'center' }}>
                          <span className={cellClass}>
                            {val !== null ? `${val}/${max}` : (e.attempted || e.submitted ? 'Pending' : '—')}
                          </span>
                        </td>
                      );
                    })}
                    <td style={{ textAlign:'center', fontWeight:700, color:'var(--blue-800)' }}>
                      {avg !== null ? `${avg}%` : '—'}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
