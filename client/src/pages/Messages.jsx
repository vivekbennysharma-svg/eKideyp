import React, { useEffect, useState, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { messageApi } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { showToast } from '../components/ui/Toast';

function timeAgo(iso) {
  const d = (Date.now() - new Date(iso)) / 1000;
  if (d < 60) return 'just now';
  if (d < 3600) return Math.floor(d/60) + 'm ago';
  return Math.floor(d/3600) + 'h ago';
}

export default function Messages() {
  const { user }      = useAuth();
  const location      = useLocation();
  const [convos, setConvos]   = useState([]);
  const [active, setActive]   = useState(null); // { classId, peerId, peerName, className }
  const [messages, setMessages] = useState([]);
  const [body, setBody]       = useState('');
  const [sending, setSending] = useState(false);
  const msgEnd = useRef(null);

  // Load conversations
  useEffect(() => {
    messageApi.conversations().then(r => {
      setConvos(r.data.conversations);
      // Auto-open if navigated with state
      if (location.state?.classId && location.state?.peerId) {
        const cv = r.data.conversations.find(c => c.classId === location.state.classId && c.peerId === location.state.peerId);
        if (cv) setActive(cv);
      }
    });
  }, []);

  // Load thread when active changes
  useEffect(() => {
    if (!active) return;
    messageApi.getThread(active.classId, active.peerId)
      .then(r => setMessages(r.data.messages))
      .catch(() => {});
  }, [active]);

  useEffect(() => {
    msgEnd.current?.scrollIntoView({ behavior:'smooth' });
  }, [messages]);

  const send = async () => {
    if (!body.trim() || !active) return;
    setSending(true);
    try {
      const res = await messageApi.send(active.classId, active.peerId, body.trim());
      setMessages(m => [...m, res.data.message]);
      setBody('');
      // Refresh convos
      messageApi.conversations().then(r => setConvos(r.data.conversations));
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSending(false);
    }
  };

  const height = 'calc(100vh - 130px)';

  return (
    <div style={{ display:'grid', gridTemplateColumns:'300px 1fr', gap:0, height, border:'1px solid var(--border)', borderRadius:'var(--radius-lg)', overflow:'hidden', background:'var(--white)' }}>
      {/* Sidebar */}
      <div style={{ borderRight:'1px solid var(--border)', display:'flex', flexDirection:'column' }}>
        <div style={{ padding:'14px 16px', borderBottom:'1px solid var(--border)', fontWeight:600, fontSize:14, color:'var(--blue-900)' }}>
          Conversations
        </div>
        <div style={{ flex:1, overflowY:'auto' }}>
          {convos.length === 0 && (
            <div style={{ padding:24, textAlign:'center', color:'var(--text-muted)', fontSize:13 }}>
              No conversations yet.
            </div>
          )}
          {convos.map(cv => {
            const isActive = active?.classId === cv.classId && active?.peerId === cv.peerId;
            return (
              <div key={`${cv.classId}-${cv.peerId}`}
                style={{ padding:'12px 16px', cursor:'pointer', borderBottom:'1px solid var(--border)', background: isActive ? 'var(--blue-50)' : 'transparent', transition:'background 0.12s' }}
                onClick={() => setActive(cv)}>
                <div style={{ display:'flex', alignItems:'center', gap:8 }}>
                  <div className={`avatar avatar-sm ${cv.peerRole === 'teacher' ? 'avatar-teacher' : ''}`}>
                    {(cv.peerName||'?').split(' ').map(w=>w[0]).slice(0,2).join('')}
                  </div>
                  <div style={{ flex:1, overflow:'hidden' }}>
                    <div style={{ fontWeight:500, fontSize:13, color:'var(--blue-900)' }}>{cv.peerName}</div>
                    <div style={{ fontSize:11, color:'var(--text-muted)' }}>{cv.className}</div>
                    {cv.lastMessage && (
                      <div style={{ fontSize:12, color:'var(--text-secondary)', whiteSpace:'nowrap', overflow:'hidden', textOverflow:'ellipsis', marginTop:2 }}>
                        {cv.lastMessage.body.slice(0,42)}{cv.lastMessage.body.length>42?'…':''}
                      </div>
                    )}
                  </div>
                  {cv.lastMessage && (
                    <div style={{ fontSize:11, color:'var(--text-muted)', flexShrink:0 }}>{timeAgo(cv.lastMessage.createdAt)}</div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Chat panel */}
      {active ? (
        <div style={{ display:'flex', flexDirection:'column' }}>
          {/* Header */}
          <div style={{ padding:'12px 18px', borderBottom:'1px solid var(--border)', display:'flex', alignItems:'center', gap:10, background:'var(--blue-50)' }}>
            <div className="avatar avatar-sm avatar-teacher">
              {(active.peerName||'?').split(' ').map(w=>w[0]).slice(0,2).join('')}
            </div>
            <div>
              <div style={{ fontWeight:600, fontSize:14, color:'var(--blue-900)' }}>{active.peerName}</div>
              <div style={{ fontSize:12, color:'var(--text-muted)' }}>{active.className} · Private</div>
            </div>
          </div>

          {/* Messages */}
          <div style={{ flex:1, overflowY:'auto', padding:'18px 20px', display:'flex', flexDirection:'column', gap:12 }}>
            {messages.length === 0 && (
              <div style={{ textAlign:'center', color:'var(--text-muted)', fontSize:13, marginTop:40 }}>
                Start a private conversation
              </div>
            )}
            {messages.map(m => {
              const isMe = m.fromId === user?.id;
              return (
                <div key={m.id} style={{ display:'flex', flexDirection:'column', alignItems: isMe ? 'flex-end' : 'flex-start' }}>
                  <div className={`msg-bubble ${isMe ? 'msg-out' : 'msg-in'}`}>{m.body}</div>
                  <div className="msg-time">{timeAgo(m.createdAt)}</div>
                </div>
              );
            })}
            <div ref={msgEnd} />
          </div>

          {/* Input */}
          <div style={{ padding:'12px 16px', borderTop:'1px solid var(--border)', display:'flex', gap:8 }}>
            <input
              className="form-control"
              placeholder="Type a message…"
              value={body}
              onChange={e => setBody(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && !e.shiftKey && send()}
              style={{ flex:1 }}
            />
            <button className="btn btn-primary" onClick={send} disabled={sending || !body.trim()}>
              {sending ? '…' : 'Send'}
            </button>
          </div>
        </div>
      ) : (
        <div style={{ display:'flex', alignItems:'center', justifyContent:'center', color:'var(--text-muted)', fontSize:15 }}>
          Select a conversation
        </div>
      )}
    </div>
  );
}
