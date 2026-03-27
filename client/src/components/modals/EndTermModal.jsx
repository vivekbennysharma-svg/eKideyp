import React, { useEffect, useState } from 'react';
import Modal from '../ui/Modal';
import { classApi, gradeApi } from '../../api/client';
import { showToast } from '../ui/Toast';
import { useNavigate } from 'react-router-dom';

export default function EndTermModal({ classId, onClose }) {
  const navigate = useNavigate();
  const [gradebook, setGradebook] = useState(null);
  const [cls, setCls]             = useState(null);
  const [loading, setLoading]     = useState(true);
  const [ending, setEnding]       = useState(false);

  useEffect(() => {
    Promise.all([classApi.get(classId), gradeApi.getGradebook(classId)])
      .then(([cr, gr]) => { setCls(cr.data.class); setGradebook(gr.data); })
      .finally(() => setLoading(false));
  }, []);

  const confirm = async () => {
    setEnding(true);
    try {
      await classApi.endTerm(classId);
      showToast('Term ended. Final report saved.');
      onClose();
      navigate(`/dashboard/past/${classId}`);
    } catch (err) {
      showToast(err.message, 'error');
      setEnding(false);
    }
  };

  return (
    <Modal title="End Term" onClose={onClose}
      footer={<>
        <button className="btn btn-outline" onClick={onClose}>Cancel</button>
        <button className="btn btn-danger" onClick={confirm} disabled={ending}>{ending?'Ending term…':'Confirm End Term'}</button>
      </>}>
      {loading ? <p style={{ color:'var(--text-muted)' }}>Loading preview…</p> : (
        <>
          <div style={{ background:'var(--warning-light)', border:'1px solid var(--warning)', borderRadius:'var(--radius)', padding:'12px 14px', marginBottom:18, fontSize:14 }}>
            ⚠️ <strong>This cannot be undone.</strong> The class will become read-only and a final report will be saved permanently.
          </div>
          <h4 style={{ marginBottom:12 }}>Final Results Preview</h4>
          {gradebook?.gradebook?.length === 0 ? (
            <p style={{ fontSize:14, color:'var(--text-muted)' }}>No students enrolled.</p>
          ) : (
            <table style={{ width:'100%', borderCollapse:'collapse', fontSize:13 }}>
              <thead>
                <tr style={{ borderBottom:'2px solid var(--border)' }}>
                  <th style={{ textAlign:'left', padding:'6px 8px', color:'var(--text-secondary)', fontWeight:500 }}>Student</th>
                  <th style={{ textAlign:'center', padding:'6px 8px', color:'var(--text-secondary)', fontWeight:500 }}>Items</th>
                  <th style={{ textAlign:'center', padding:'6px 8px', color:'var(--text-secondary)', fontWeight:500 }}>Average</th>
                </tr>
              </thead>
              <tbody>
                {gradebook.gradebook.map(({ student, entries }) => {
                  const scored = entries.filter(e => (e.score ?? e.grade) !== null);
                  const avg = scored.length > 0
                    ? Math.round(scored.reduce((s,e) => s + ((e.score??e.grade)/(e.maxScore??e.maxMarks))*100, 0) / scored.length)
                    : null;
                  return (
                    <tr key={student.id} style={{ borderBottom:'1px solid var(--border)' }}>
                      <td style={{ padding:'8px' }}>{student.name}</td>
                      <td style={{ textAlign:'center', padding:'8px' }}>{scored.length}/{entries.length}</td>
                      <td style={{ textAlign:'center', padding:'8px', fontWeight:600, color: avg===null?'var(--text-muted)':avg>=50?'var(--success)':'var(--danger)' }}>
                        {avg !== null ? `${avg}%` : '—'}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </>
      )}
    </Modal>
  );
}
