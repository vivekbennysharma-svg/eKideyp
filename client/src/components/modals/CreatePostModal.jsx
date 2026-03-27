import React, { useState } from 'react';
import Modal from '../ui/Modal';
import { postApi } from '../../api/client';
import { showToast } from '../ui/Toast';
import QuizBuilder from './QuizBuilder';

export default function CreatePostModal({ classId, onClose }) {
  const [type, setType]   = useState('notes');
  const [title, setTitle] = useState('');
  const [body, setBody]   = useState('');
  // Quiz fields
  const [questions, setQuestions]   = useState([{ id:1, text:'', options:['','','',''], correctIndex:0 }]);
  const [duration, setDuration]     = useState(10);
  const [startsAt, setStartsAt]     = useState('');
  const [endsAt, setEndsAt]         = useState('');
  const [displayMode, setDisplayMode] = useState('one-at-a-time');
  // Assignment fields
  const [maxMarks, setMaxMarks]         = useState(50);
  const [dueDate, setDueDate]           = useState('');
  const [submissionType, setSubmissionType] = useState('both');
  const [loading, setLoading] = useState(false);

  const submit = async () => {
    if (!title.trim() || !body.trim()) return showToast('Title and description are required.', 'error');
    const payload = { classId, type, title, body };

    if (type === 'quiz') {
      if (!startsAt || !endsAt) return showToast('Quiz start and end times are required.', 'error');
      if (questions.some(q => !q.text.trim() || q.options.some(o => !o.trim())))
        return showToast('Fill in all question text and options.', 'error');
      payload.quiz = { duration, startsAt: new Date(startsAt).toISOString(), endsAt: new Date(endsAt).toISOString(), displayMode, questions };
    }

    if (type === 'assignment') {
      if (!dueDate) return showToast('Due date is required.', 'error');
      payload.assignment = { maxMarks, dueDate: new Date(dueDate).toISOString(), submissionType };
    }

    setLoading(true);
    try {
      await postApi.create(payload);
      showToast('Post published!');
      onClose();
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal title="Create Post" onClose={onClose} wide
      footer={<>
        <button className="btn btn-outline" onClick={onClose}>Cancel</button>
        <button className="btn btn-primary" onClick={submit} disabled={loading}>{loading?'Publishing…':'Publish'}</button>
      </>}>

      {/* Type selector */}
      <div className="form-group">
        <label>Post Type</label>
        <div style={{ display:'flex', gap:8 }}>
          {[['notes','📝','Notes'],['quiz','🧩','Quiz'],['assignment','📋','Assignment']].map(([t,icon,label]) => (
            <div key={t} onClick={() => setType(t)} style={{ flex:1, border:`2px solid ${type===t?'var(--accent)':'var(--border)'}`, borderRadius:'var(--radius)', padding:'10px 8px', textAlign:'center', cursor:'pointer', background: type===t?'var(--blue-50)':'transparent', transition:'all 0.12s' }}>
              <div style={{ fontSize:20 }}>{icon}</div>
              <div style={{ fontSize:13, fontWeight:500, color: type===t?'var(--accent)':'var(--text)' }}>{label}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="form-group">
        <label>Title</label>
        <input className="form-control" placeholder="Post title…" value={title} onChange={e=>setTitle(e.target.value)} />
      </div>
      <div className="form-group">
        <label>{type==='notes'?'Content':'Description / Instructions'}</label>
        <textarea className="form-control" rows={4} placeholder="Write here…" value={body} onChange={e=>setBody(e.target.value)} />
      </div>

      {/* Quiz extra fields */}
      {type === 'quiz' && (
        <>
          <div className="grid-2">
            <div className="form-group">
              <label>Duration (minutes)</label>
              <input className="form-control" type="number" min={1} value={duration} onChange={e=>setDuration(parseInt(e.target.value)||10)} />
            </div>
            <div className="form-group">
              <label>Display Mode</label>
              <select className="form-control" value={displayMode} onChange={e=>setDisplayMode(e.target.value)}>
                <option value="one-at-a-time">One at a time</option>
                <option value="all-at-once">All at once</option>
              </select>
            </div>
          </div>
          <div className="grid-2">
            <div className="form-group">
              <label>Opens At</label>
              <input className="form-control" type="datetime-local" value={startsAt} onChange={e=>setStartsAt(e.target.value)} />
            </div>
            <div className="form-group">
              <label>Closes At</label>
              <input className="form-control" type="datetime-local" value={endsAt} onChange={e=>setEndsAt(e.target.value)} />
            </div>
          </div>
          <QuizBuilder questions={questions} setQuestions={setQuestions} />
        </>
      )}

      {/* Assignment extra fields */}
      {type === 'assignment' && (
        <div className="grid-2">
          <div className="form-group">
            <label>Max Marks</label>
            <input className="form-control" type="number" min={1} value={maxMarks} onChange={e=>setMaxMarks(parseInt(e.target.value)||50)} />
          </div>
          <div className="form-group">
            <label>Due Date</label>
            <input className="form-control" type="datetime-local" value={dueDate} onChange={e=>setDueDate(e.target.value)} />
          </div>
          <div className="form-group" style={{ gridColumn:'1/-1' }}>
            <label>Submission Type</label>
            <select className="form-control" value={submissionType} onChange={e=>setSubmissionType(e.target.value)}>
              <option value="text">Text only</option>
              <option value="offline">Offline only</option>
              <option value="both">Both allowed</option>
            </select>
          </div>
        </div>
      )}
    </Modal>
  );
}
