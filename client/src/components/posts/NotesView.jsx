import React from 'react';

export default function NotesView({ post }) {
  return (
    <div className="card-blue" style={{ lineHeight:1.8, fontSize:15, whiteSpace:'pre-wrap' }}>
      {post.body}
    </div>
  );
}
