import React from 'react';
import { useNavigate } from 'react-router-dom';

export default function Landing() {
  const navigate = useNavigate();
  return (
    <div style={{ minHeight:'100vh', background:'var(--white)' }}>
      {/* Nav */}
      <nav style={{ background:'var(--blue-900)', padding:'0 40px', height:62, display:'flex', alignItems:'center', justifyContent:'space-between' }}>
        <div style={{ display:'flex', alignItems:'center', gap:12 }}>
          <img src="/logo.png" alt="logo" style={{ height:36, filter:'brightness(0) invert(1)' }} onError={e=>e.target.style.display='none'} />
          <span style={{ color:'#fff', fontWeight:700, fontSize:22, letterSpacing:'-0.3px' }}>eKideyp</span>
        </div>
        <div style={{ display:'flex', gap:10 }}>
          <button className="btn btn-ghost" style={{ color:'#fff' }} onClick={() => navigate('/login')}>Sign In</button>
          <button className="btn btn-primary" onClick={() => navigate('/register')}>Get Started</button>
        </div>
      </nav>

      {/* Hero */}
      <div style={{ background:'var(--blue-900)', padding:'80px 40px', textAlign:'center' }}>
        <div style={{ fontSize:13, fontWeight:600, color:'var(--blue-300)', textTransform:'uppercase', letterSpacing:'0.1em', marginBottom:14 }}>Teaching & Learning Platform</div>
        <h1 style={{ fontSize:52, fontWeight:700, color:'#fff', lineHeight:1.15, maxWidth:640, margin:'0 auto 18px' }}>
          The classroom, <span style={{ color:'var(--blue-300)' }}>reimagined</span>
        </h1>
        <p style={{ color:'var(--blue-200)', fontSize:17, maxWidth:520, margin:'0 auto 36px', lineHeight:1.7 }}>
          Post notes, run timed quizzes, assign and grade work, and connect with students privately — all in one secure place.
        </p>
        <div style={{ display:'flex', gap:12, justifyContent:'center', flexWrap:'wrap' }}>
          <button className="btn btn-primary" style={{ padding:'12px 28px', fontSize:15 }} onClick={() => navigate('/register')}>Create Account →</button>
          <button className="btn btn-ghost" style={{ padding:'12px 28px', fontSize:15, color:'var(--blue-200)', border:'1px solid rgba(255,255,255,0.2)' }} onClick={() => navigate('/login')}>Sign In</button>
        </div>
      </div>

      {/* Features */}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(200px,1fr))', borderTop:'1px solid var(--border)', background:'var(--white)' }}>
        {[
          ['📝','Notes','Share rich study notes with your class'],
          ['🧩','Timed Quizzes','Auto-graded with configurable time windows'],
          ['📋','Assignments','Collect text or offline submissions, grade anytime'],
          ['💬','Private Messages','Students ask doubts directly, confidentially'],
          ['📊','Gradebook','Full record per student across all posts'],
          ['🏛️','Term Records','Archive completed terms with final reports'],
        ].map(([icon, title, desc]) => (
          <div key={title} style={{ padding:'28px 22px', borderRight:'1px solid var(--border)', borderBottom:'1px solid var(--border)' }}>
            <div style={{ fontSize:28, marginBottom:8 }}>{icon}</div>
            <div style={{ fontWeight:600, fontSize:14, color:'var(--blue-900)', marginBottom:4 }}>{title}</div>
            <div style={{ fontSize:13, color:'var(--text-secondary)' }}>{desc}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
