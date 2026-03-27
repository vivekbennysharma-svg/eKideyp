import React, { useState } from 'react';
import Modal from '../ui/Modal';
import { classApi } from '../../api/client';
import { showToast } from '../ui/Toast';

const COLORS = ['#0f3460','#1a4f8a','#1e6abf','#2d5f3f','#7a4500','#5a2d99','#8a1a2a','#1a5c5a'];

export default function CreateClassModal({ onClose }) {
  const [name, setName]   = useState('');
  const [term, setTerm]   = useState('');
  const [code, setCode]   = useState('');
  const [desc, setDesc]   = useState('');
  const [color, setColor] = useState(COLORS[0]);
  const [loading, setLoading] = useState(false);

  const submit = async () => {
    if (!name || !code) return showToast('Name and class code are required.', 'error');
    setLoading(true);
    try {
      await classApi.create({ name, term, code, color, description: desc });
      showToast('Class created! Share the code with students.');
      onClose();
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal title="Create New Class" onClose={onClose}
      footer={<>
        <button className="btn btn-outline" onClick={onClose}>Cancel</button>
        <button className="btn btn-primary" onClick={submit} disabled={loading}>{loading?'Creating…':'Create Class'}</button>
      </>}>
      <div className="form-group">
        <label>Class Name</label>
        <input className="form-control" placeholder="e.g. Physics — Grade 12" value={name} onChange={e=>setName(e.target.value)} />
      </div>
      <div className="grid-2">
        <div className="form-group">
          <label>Term</label>
          <input className="form-control" placeholder="e.g. Term 1 — 2025" value={term} onChange={e=>setTerm(e.target.value)} />
        </div>
        <div className="form-group">
          <label>Class Code (unique)</label>
          <input className="form-control" placeholder="e.g. PHY12" value={code} onChange={e=>setCode(e.target.value.toUpperCase())} />
        </div>
      </div>
      <div className="form-group">
        <label>Description</label>
        <textarea className="form-control" placeholder="What will students learn?" value={desc} onChange={e=>setDesc(e.target.value)} />
      </div>
      <div className="form-group">
        <label>Class Colour</label>
        <div style={{ display:'flex', gap:8, flexWrap:'wrap', marginTop:4 }}>
          {COLORS.map(c => (
            <div key={c} onClick={() => setColor(c)} style={{ width:30, height:30, borderRadius:'50%', background:c, cursor:'pointer', border:`3px solid ${color===c?'#fff':'transparent'}`, outline:`2px solid ${color===c?c:'transparent'}` }} />
          ))}
        </div>
      </div>
    </Modal>
  );
}
