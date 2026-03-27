import React, { useState } from 'react';
import Modal from '../ui/Modal';
import { classApi } from '../../api/client';
import { showToast } from '../ui/Toast';

export default function JoinClassModal({ onClose }) {
  const [code, setCode]     = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async () => {
    if (!code.trim()) return showToast('Enter a class code.', 'error');
    setLoading(true);
    try {
      const res = await classApi.join(code);
      showToast(`Joined "${res.data.class.name}" successfully!`);
      onClose();
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal title="Join a Class" onClose={onClose}
      footer={<>
        <button className="btn btn-outline" onClick={onClose}>Cancel</button>
        <button className="btn btn-primary" onClick={submit} disabled={loading}>{loading?'Joining…':'Join Class'}</button>
      </>}>
      <p style={{ fontSize:14, marginBottom:18 }}>Enter the class code your teacher shared with you.</p>
      <div className="form-group">
        <label>Class Code</label>
        <input className="form-control" placeholder="e.g. PHY12" value={code}
          onChange={e => setCode(e.target.value.toUpperCase())}
          onKeyDown={e => e.key === 'Enter' && submit()} />
      </div>
    </Modal>
  );
}
