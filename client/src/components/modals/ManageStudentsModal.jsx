import React, { useEffect, useState } from 'react';
import Modal from '../ui/Modal';
import { classApi } from '../../api/client';
import { showToast } from '../ui/Toast';

export default function ManageStudentsModal({ classId, onClose }) {
  const [cls, setCls]   = useState(null);
  const [loading, setLoading] = useState(true);
  const [removing, setRemoving] = useState(null);

  const load = () => {
    classApi.get(classId).then(r => setCls(r.data.class)).finally(() => setLoading(false));
  };
  useEffect(() => { load(); }, []);

  const remove = async (sid) => {
    if (!window.confirm('Remove this student from the class?')) return;
    setRemoving(sid);
    try {
      await classApi.removeStudent(classId, sid);
      showToast('Student removed.');
      load();
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setRemoving(null);
    }
  };

  return (
    <Modal title="Manage Students" onClose={onClose}
      footer={<button className="btn btn-primary" onClick={onClose}>Done</button>}>
      {loading ? <p style={{ color:'var(--text-muted)' }}>Loading…</p> : (
        <>
          <div style={{ background:'var(--blue-50)', border:'1px solid var(--blue-200)', borderRadius:'var(--radius)', padding:'12px 16px', marginBottom:18 }}>
            <div style={{ fontSize:13, color:'var(--blue-700)', marginBottom:4 }}>Share this code with students to invite them:</div>
            <div style={{ fontSize:26, fontWeight:700, letterSpacing:'0.14em', color:'var(--blue-900)' }}>{cls?.code}</div>
          </div>
          <h4 style={{ marginBottom:10, fontSize:14 }}>Enrolled Students ({cls?.students?.length ?? 0})</h4>
          {(!cls?.students || cls.students.length === 0) ? (
            <p style={{ color:'var(--text-muted)', fontSize:14 }}>No students enrolled yet.</p>
          ) : (
            cls.students.map(s => (
              <div key={s.id} style={{ display:'flex', alignItems:'center', gap:10, padding:'8px 0', borderBottom:'1px solid var(--border)' }}>
                <div className="avatar avatar-sm">{s.avatar}</div>
                <div style={{ flex:1 }}>
                  <div style={{ fontWeight:500, fontSize:14 }}>{s.name}</div>
                  <div style={{ fontSize:12, color:'var(--text-muted)' }}>{s.email}</div>
                </div>
                <button className="btn btn-ghost btn-sm" style={{ color:'var(--danger)' }}
                  onClick={() => remove(s.id)} disabled={removing===s.id}>
                  {removing===s.id ? '…' : 'Remove'}
                </button>
              </div>
            ))
          )}
        </>
      )}
    </Modal>
  );
}
