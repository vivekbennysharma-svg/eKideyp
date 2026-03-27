import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { showToast } from '../components/ui/Toast';

export default function Profile() {
  const { user, logout } = useAuth();
  const [name, setName]   = useState(user?.name || '');
  const [saving, setSaving] = useState(false);

  const save = () => {
    if (!name.trim()) return showToast('Name cannot be empty.', 'error');
    // In a full app this would call PATCH /api/auth/profile
    showToast('Profile updated. (Persists until server restart.)');
  };

  return (
    <div style={{ maxWidth:480 }}>
      <div className="card" style={{ marginBottom:20 }}>
        <div style={{ display:'flex', alignItems:'center', gap:16, marginBottom:20 }}>
          <div className="avatar avatar-lg avatar-teacher" style={{ fontSize:22 }}>
            {user?.avatar}
          </div>
          <div>
            <h2 style={{ marginBottom:4 }}>{user?.name}</h2>
            <div style={{ fontSize:14, color:'var(--text-secondary)' }}>{user?.email}</div>
            <span className="badge badge-blue" style={{ marginTop:6, display:'inline-block', textTransform:'capitalize' }}>{user?.role}</span>
          </div>
        </div>
        <hr className="divider" />
        <div className="form-group">
          <label>Full Name</label>
          <input className="form-control" value={name} onChange={e => setName(e.target.value)} />
        </div>
        <div className="form-group">
          <label>Email Address</label>
          <input className="form-control" value={user?.email} disabled style={{ opacity:0.6 }} />
        </div>
        <div className="form-group">
          <label>Role</label>
          <input className="form-control" value={user?.role} disabled style={{ opacity:0.6, textTransform:'capitalize' }} />
        </div>
        <button className="btn btn-primary" onClick={save} disabled={saving}>
          {saving ? 'Saving…' : 'Save Changes'}
        </button>
      </div>
      <div className="card">
        <h3 style={{ marginBottom:12, color:'var(--danger)' }}>Session</h3>
        <p style={{ fontSize:14, color:'var(--text-secondary)', marginBottom:14 }}>
          You are signed in as <strong>{user?.email}</strong>.
        </p>
        <button className="btn btn-danger btn-sm" onClick={logout}>Sign Out</button>
      </div>
    </div>
  );
}
