import React, { useState } from 'react';
import { gradeApi } from '../../api/client';
import { showToast } from '../ui/Toast';

function fmtDate(iso) {
  return new Date(iso).toLocaleDateString('en-GB',{day:'2-digit',month:'short',year:'numeric'});
}

// ── Teacher view ───────────────────────────────────────────
function TeacherAssignmentView({ post, onSubmit }) {
  const subs = post.submissions || {};
  const [grades, setGrades]     = useState({});
  const [feedbacks, setFeedbacks] = useState({});
  const [saving, setSaving]     = useState({});

  const saveGrade = async (studentId) => {
    const grade = parseFloat(grades[studentId]);
    if (isNaN(grade)) return showToast('Enter a valid grade.', 'error');
    if (grade < 0 || grade > post.assignment.maxMarks)
      return showToast(`Grade must be 0–${post.assignment.maxMarks}`, 'error');
    setSaving(s => ({ ...s, [studentId]: true }));
    try {
      await gradeApi.gradeAssignment(post.id, studentId, { grade, feedback: feedbacks[studentId] || '' });
      showToast('Grade saved.');
      onSubmit();
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSaving(s => ({ ...s, [studentId]: false }));
    }
  };

  // Get all student IDs from submissions + the class roster
  const studentIds = Object.keys(subs);

  return (
    <div>
      <div className="card" style={{ marginBottom:14 }}>
        <div className="grid-2">
          {[
            ['Max Marks', post.assignment.maxMarks],
            ['Due Date',  fmtDate(post.assignment.dueDate)],
            ['Submission Type', post.assignment.submissionType],
            ['Submitted', studentIds.filter(id => subs[id]?.submittedAt).length],
          ].map(([l,v]) => (
            <div key={l} style={{ padding:'10px 0', borderBottom:'1px solid var(--border)' }}>
              <div style={{ fontSize:12, color:'var(--text-muted)', marginBottom:2 }}>{l}</div>
              <div style={{ fontWeight:500, fontSize:14, textTransform:'capitalize' }}>{v}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="card">
        <h3 style={{ marginBottom:16 }}>Grade Submissions</h3>
        <p style={{ fontSize:13, color:'var(--text-muted)', marginBottom:16 }}>
          You can grade any student at any time, even without a submission.
        </p>
        {studentIds.length === 0 && (
          <div style={{ color:'var(--text-muted)', fontSize:14 }}>No submissions yet. Add student IDs manually to grade.</div>
        )}
        {studentIds.map(sid => {
          const sub = subs[sid];
          const currentGrade = grades[sid] !== undefined ? grades[sid] : (sub?.grade ?? '');
          const currentFb    = feedbacks[sid] !== undefined ? feedbacks[sid] : (sub?.feedback || '');
          return (
            <div key={sid} style={{ paddingBottom:18, marginBottom:18, borderBottom:'1px solid var(--border)' }}>
              <div style={{ display:'flex', alignItems:'center', gap:10, marginBottom:8 }}>
                <div className="avatar avatar-sm">{sid.slice(0,2).toUpperCase()}</div>
                <div style={{ flex:1 }}>
                  <div style={{ fontWeight:500, fontSize:14 }}>Student: {sid}</div>
                  {sub?.submittedAt
                    ? <span className="badge badge-blue" style={{ fontSize:11 }}>Submitted {fmtDate(sub.submittedAt)}</span>
                    : <span className="badge badge-gray" style={{ fontSize:11 }}>Not submitted</span>}
                </div>
                {sub?.grade !== null && sub?.grade !== undefined && (
                  <span className="badge badge-green">{sub.grade}/{post.assignment.maxMarks}</span>
                )}
              </div>
              {sub?.text && (
                <div style={{ background:'var(--blue-50)', borderRadius:'var(--radius-sm)', padding:'10px 12px', fontSize:14, marginBottom:10, lineHeight:1.6 }}>
                  {sub.text}
                </div>
              )}
              {sub?.type === 'offline' && (
                <div style={{ background:'var(--gray-50)', borderRadius:'var(--radius-sm)', padding:'8px 12px', fontSize:13, color:'var(--text-secondary)', marginBottom:10 }}>
                  📄 Offline submission acknowledged
                </div>
              )}
              <div style={{ display:'flex', gap:8, alignItems:'center' }}>
                <input
                  type="number" min={0} max={post.assignment.maxMarks}
                  placeholder={`Grade (/${post.assignment.maxMarks})`}
                  value={currentGrade}
                  onChange={e => setGrades(g => ({ ...g, [sid]: e.target.value }))}
                  className="form-control" style={{ width:120 }}
                />
                <input
                  placeholder="Feedback (optional)"
                  value={currentFb}
                  onChange={e => setFeedbacks(f => ({ ...f, [sid]: e.target.value }))}
                  className="form-control" style={{ flex:1 }}
                />
                <button className="btn btn-primary btn-sm" onClick={() => saveGrade(sid)} disabled={saving[sid]}>
                  {saving[sid] ? 'Saving…' : 'Save'}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ── Student view ───────────────────────────────────────────
function StudentAssignmentView({ post, onSubmit }) {
  const sub  = post.mySubmission;
  const [type, setType] = useState(post.assignment?.submissionType === 'offline' ? 'offline' : 'text');
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (type === 'text' && !text.trim()) return showToast('Please write your answer.', 'error');
    setLoading(true);
    try {
      await gradeApi.submitAssignment(post.id, { type, text });
      showToast('Assignment submitted!');
      onSubmit();
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  const isPastDue = post.assignment?.dueDate && new Date(post.assignment.dueDate) < new Date();

  if (sub) {
    const graded = sub.grade !== null && sub.grade !== undefined;
    return (
      <div className="card" style={{ borderColor: graded ? 'var(--success)' : 'var(--border)' }}>
        <h3 style={{ marginBottom:12 }}>Your Submission</h3>
        {sub.text && (
          <div style={{ background:'var(--blue-50)', borderRadius:'var(--radius-sm)', padding:'12px 14px', fontSize:14, lineHeight:1.7, marginBottom:14 }}>
            {sub.text}
          </div>
        )}
        {sub.type === 'offline' && (
          <div style={{ background:'var(--gray-50)', borderRadius:'var(--radius-sm)', padding:'10px 12px', fontSize:13, color:'var(--text-secondary)', marginBottom:14 }}>
            📄 Offline submission acknowledged
          </div>
        )}
        {graded ? (
          <div style={{ display:'flex', alignItems:'center', gap:20, padding:'14px 0', borderTop:'1px solid var(--border)' }}>
            <div>
              <div style={{ fontSize:11, color:'var(--text-muted)', marginBottom:2 }}>Grade</div>
              <div style={{ fontSize:28, fontWeight:700, color:'var(--blue-800)' }}>
                {sub.grade}<span style={{ fontSize:16, color:'var(--text-muted)' }}>/{post.assignment.maxMarks}</span>
              </div>
            </div>
            {sub.feedback && (
              <div style={{ flex:1 }}>
                <div style={{ fontSize:11, color:'var(--text-muted)', marginBottom:2 }}>Teacher Feedback</div>
                <div style={{ fontSize:14 }}>{sub.feedback}</div>
              </div>
            )}
          </div>
        ) : (
          <span className="badge badge-amber">Submitted — awaiting grade</span>
        )}
      </div>
    );
  }

  return (
    <div className="card">
      <h3 style={{ marginBottom:12 }}>Submit Assignment</h3>
      {post.assignment?.dueDate && (
        <div style={{ fontSize:13, color: isPastDue ? 'var(--danger)' : 'var(--warning)', marginBottom:14 }}>
          {isPastDue ? '⚠️ Past due: ' : '⏰ Due: '}{fmtDate(post.assignment.dueDate)}
        </div>
      )}
      {post.assignment?.submissionType === 'both' && (
        <div style={{ display:'flex', gap:8, marginBottom:16 }}>
          {['text','offline'].map(t => (
            <button key={t} className={`btn btn-sm ${type===t?'btn-primary':'btn-outline'}`} onClick={() => setType(t)}>
              {t === 'text' ? '✍️ Text Submission' : '📄 Offline Submission'}
            </button>
          ))}
        </div>
      )}
      {type === 'text' ? (
        <div className="form-group">
          <label>Your Answer</label>
          <textarea className="form-control" rows={6} placeholder="Write your answer here…"
            value={text} onChange={e => setText(e.target.value)} />
        </div>
      ) : (
        <div style={{ background:'var(--blue-50)', border:'1px solid var(--blue-200)', borderRadius:'var(--radius)', padding:'14px 16px', marginBottom:16, fontSize:14 }}>
          Marking this as an <strong>offline submission</strong> tells your teacher you have completed the work offline (handwritten, etc.) and will submit it in person.
        </div>
      )}
      <button className="btn btn-primary" onClick={handleSubmit} disabled={loading}>
        {loading ? 'Submitting…' : 'Submit Assignment'}
      </button>
    </div>
  );
}

export default function AssignmentView({ post, isTeacher, onSubmit }) {
  return isTeacher
    ? <TeacherAssignmentView post={post} onSubmit={onSubmit} />
    : <StudentAssignmentView post={post} onSubmit={onSubmit} />;
}
