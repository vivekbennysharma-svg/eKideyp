import React from 'react';

export default function Avatar({ name = '', role = '', size = 'md' }) {
  const initials = name.split(' ').map(w => w[0]).slice(0, 2).join('').toUpperCase() || '?';
  const roleClass = role === 'teacher' ? 'avatar-teacher' : 'avatar-student';
  return <div className={`avatar avatar-${size} ${roleClass}`}>{initials}</div>;
}
