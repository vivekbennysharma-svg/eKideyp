import React, { useState, useEffect } from 'react';
import Modal from '../ui/Modal';
import { classApi, messageApi } from '../../api/client';
import { showToast } from '../ui/Toast';
import { useNavigate } from 'react-router-dom';

export default function AskTeacherModal({ classId, onClose }) {
  const navigate  = useNavigate();
  const [cls, setCls]     = useState(null);
  const [body, setBody]   = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    classApi.get(classId).then(r => setCls(r.data.class)).catch(() => {});
  }, [classId]);

  const send = async () => {
    if (!body.trim()) return showToast('Please write your question.', 'error');
    setLoading(true);
    try {
      await messageApi.send(classId, cls.teacherId, body.trim());
      showToast('Message sent to teacher!');
      onClose();
      navigate('/dashboard/messages', { state: { classId, peerId: cls.teacherId } });
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      title="Ask Teacher Privately"
      onClose={onClose}
      footer={<>
        <button className="btn btn-outline" onClick={onClose}>Cancel</button>
        <button className="btn btn-primary" onClick={send} disabled={loading || !cls}>
          {loading ? 'Sending…' : 'Send Message'}
        </button>
      </>}
    >
      {cls && (
        <div style={{ display:'flex', alignItems:'center', gap:10, marginBottom:18, padding:'10px 14px', background:'var(--blue-50)', borderRadius:'var(--radius)', border:'1px solid var(--blue-200)' }}>
          <div className="avatar avatar-sm avatar-teacher">
            {cls.teacherName?.split(' ').map(w => w[0]).slice(0,2).join('')}
          </div>
          <div>
            <div style={{ fontWeight:600, fontSize:14, color:'var(--blue-900)' }}>{cls.teacherName}</div>
            <div style={{ fontSize:12, color:'var(--text-muted)' }}>{cls.name} · Private conversation</div>
          </div>
        </div>
      )}
      <div className="form-group">
        <label>Your Question or Doubt</label>
        <textarea
          className="form-control"
          rows={5}
          placeholder="Type your question here. Only you and the teacher will see this."
          value={body}
          onChange={e => setBody(e.target.value)}
        />
      </div>
      <p style={{ fontSize:12, color:'var(--text-muted)' }}>
        This message is private and will not be visible to other students.
      </p>
    </Modal>
  );
}
