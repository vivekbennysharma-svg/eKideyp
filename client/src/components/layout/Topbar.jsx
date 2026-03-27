import React from 'react';

export default function Topbar({ title, actions }) {
  return (
    <div className="topbar">
      <span className="topbar-title">{title}</span>
      <div style={{ display:'flex', alignItems:'center', gap:10 }}>{actions}</div>
    </div>
  );
}
