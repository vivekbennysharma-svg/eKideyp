import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { postApi } from '../api/client';
import { useAuth } from '../context/AuthContext';
import NotesView      from '../components/posts/NotesView';
import QuizView       from '../components/posts/QuizView';
import AssignmentView from '../components/posts/AssignmentView';
import Avatar from '../components/ui/Avatar';

function fmtDate(iso) {
  return new Date(iso).toLocaleDateString('en-GB',{day:'2-digit',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit'});
}

export default function PostView() {
  const { classId, postId } = useParams();
  const { user }            = useAuth();
  const navigate            = useNavigate();
  const [post, setPost]     = useState(null);
  const [loading, setLoading] = useState(true);

  const reload = () => {
    postApi.get(postId)
      .then(r => setPost(r.data.post))
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => { reload(); }, [postId]);

  if (loading) return <div style={{ color:'var(--text-muted)', padding:20 }}>Loading…</div>;
  if (!post)   return <div style={{ color:'var(--danger)', padding:20 }}>Post not found.</div>;

  const isTeacher = user?.role === 'teacher';

  return (
    <div>
      <button className="btn btn-ghost btn-sm" style={{ marginBottom:16 }}
        onClick={() => navigate(`/dashboard/class/${classId}`)}>
        ← Back to class
      </button>

      {/* Post header */}
      <div className="card" style={{ marginBottom:16 }}>
        <div style={{ display:'flex', alignItems:'center', gap:10, marginBottom:14 }}>
          <Avatar name={user?.name} role={user?.role} size="sm" />
          <div>
            <div style={{ fontWeight:500, fontSize:14 }}>{user?.name}</div>
            <div style={{ fontSize:12, color:'var(--text-muted)' }}>{fmtDate(post.createdAt)}</div>
          </div>
          <span className={`tag tag-${post.type}`} style={{ marginLeft:'auto' }}>{post.type}</span>
        </div>
        <h2 style={{ fontSize:22, marginBottom:10 }}>{post.title}</h2>
        <p style={{ fontSize:15, lineHeight:1.75 }}>{post.body}</p>
      </div>

      {/* Type-specific content */}
      {post.type === 'notes'      && <NotesView      post={post} />}
      {post.type === 'quiz'       && <QuizView       post={post} isTeacher={isTeacher} onSubmit={reload} />}
      {post.type === 'assignment' && <AssignmentView post={post} isTeacher={isTeacher} onSubmit={reload} />}
    </div>
  );
}
