import React, { useState, useEffect } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { classApi } from '../../api/client';
import Avatar from '../ui/Avatar';

export default function Sidebar({ onCreateClass, onJoinClass }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [classes, setClasses] = useState([]);

  useEffect(() => {
    classApi.list().then(r => setClasses(r.data.classes)).catch(() => {});
  }, []);

  const active = classes.filter(c => c.status === 'active');
  const past   = classes.filter(c => c.status === 'completed');

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  return (
    <div className="sidebar">
      {/* Logo */}
      <div className="sidebar-logo">
        <img src="/logo.png" alt="eKideyp logo" onError={e => e.target.style.display='none'} />
        <span className="sidebar-logo-text">eKideyp</span>
      </div>

      <nav className="sidebar-nav">
        {/* Main nav */}
        <NavLink to="/dashboard" end className={({isActive}) => `nav-item ${isActive ? 'active' : ''}`}>
          <span className="nav-icon">🏠</span> Home
        </NavLink>
        <NavLink to="/dashboard/messages" className={({isActive}) => `nav-item ${isActive ? 'active' : ''}`}>
          <span className="nav-icon">💬</span> Messages
        </NavLink>
        {user?.role === 'teacher' && (
          <NavLink to="/dashboard/students" className={({isActive}) => `nav-item ${isActive ? 'active' : ''}`}>
            <span className="nav-icon">👥</span> Students
          </NavLink>
        )}
        <NavLink to="/dashboard/profile" className={({isActive}) => `nav-item ${isActive ? 'active' : ''}`}>
          <span className="nav-icon">⚙️</span> Profile
        </NavLink>

        {/* Active classes */}
        <div className="nav-section" style={{ marginTop: 12 }}>Active Classes</div>
        {active.map(c => (
          <NavLink
            key={c.id}
            to={`/dashboard/class/${c.id}`}
            className={({isActive}) => `nav-item ${isActive ? 'active' : ''}`}
          >
            <span className="class-dot" style={{ background: c.color }} />
            <span style={{ overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{c.name}</span>
          </NavLink>
        ))}
        {user?.role === 'teacher' && (
          <div className="nav-item" onClick={onCreateClass} style={{ cursor:'pointer' }}>
            <span className="nav-icon" style={{ color:'var(--sidebar-muted)' }}>＋</span>
            <span style={{ color:'var(--sidebar-muted)' }}>New Class</span>
          </div>
        )}
        {user?.role === 'student' && (
          <div className="nav-item" onClick={onJoinClass} style={{ cursor:'pointer' }}>
            <span className="nav-icon" style={{ color:'var(--sidebar-muted)' }}>＋</span>
            <span style={{ color:'var(--sidebar-muted)' }}>Join Class</span>
          </div>
        )}

        {/* Past classes */}
        {past.length > 0 && (
          <>
            <div className="nav-section" style={{ marginTop: 12 }}>Past Classes</div>
            {past.map(c => (
              <NavLink
                key={c.id}
                to={`/dashboard/past/${c.id}`}
                className={({isActive}) => `nav-item ${isActive ? 'active' : ''}`}
              >
                <span className="class-dot" style={{ background: c.color, opacity: 0.5 }} />
                <span style={{ overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap', opacity: 0.7 }}>{c.name}</span>
              </NavLink>
            ))}
          </>
        )}
      </nav>

      {/* User footer */}
      <div className="sidebar-footer">
        <div className="user-chip">
          <Avatar name={user?.name} role={user?.role} size="sm" />
          <div style={{ flex: 1, overflow: 'hidden' }}>
            <div className="user-chip-name">{user?.name}</div>
            <div className="user-chip-role">{user?.role}</div>
          </div>
          <button
            className="btn btn-ghost btn-sm"
            onClick={handleLogout}
            style={{ color:'var(--sidebar-muted)', fontSize:18, padding:'4px 6px' }}
            title="Sign out"
          >↩</button>
        </div>
      </div>
    </div>
  );
}
