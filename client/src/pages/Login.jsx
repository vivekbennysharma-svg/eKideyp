import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { showToast } from '../components/ui/Toast';

export default function Login() {
  const { login } = useAuth();
  const navigate  = useNavigate();
  const [email, setEmail]     = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async e => {
    e.preventDefault();
    setLoading(true);
    try {
      await login(email, password);
      navigate('/dashboard');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-wrap">
      <div className="auth-card">
        <div className="auth-logo">
          <img src="/eKideyp logo.png" alt="eKideyp" onError={e=>e.target.style.display='none'} />
          <span className="auth-logo-text">eKideyp</span>
        </div>
        <h2 style={{ marginBottom:4 }}>Welcome back</h2>
        <p style={{ marginBottom:24, fontSize:14 }}>Sign in to your account to continue.</p>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Email Address</label>
            <input className="form-control" type="email" placeholder="you@school.edu"
              value={email} onChange={e => setEmail(e.target.value)} required />
          </div>
          <div className="form-group">
            <label>Password</label>
            <input className="form-control" type="password" placeholder="Your password"
              value={password} onChange={e => setPassword(e.target.value)} required />
          </div>
          <button className="btn btn-primary btn-lg" type="submit" disabled={loading}>
            {loading ? 'Signing in…' : 'Sign In'}
          </button>
        </form>
        <div className="auth-divider">or</div>
        <div style={{ textAlign:'center', fontSize:14, color:'var(--text-secondary)' }}>
          Don't have an account? <Link to="/register" style={{ color:'var(--accent)', fontWeight:500 }}>Create one</Link>
        </div>
        <div style={{ marginTop:20, background:'var(--blue-50)', borderRadius:'var(--radius)', padding:'12px 14px', fontSize:12, color:'var(--text-secondary)' }}>
          <strong>Demo accounts</strong> (password: <code>password</code>)<br />
          Teacher: pwangdi@teacher.edu · Student: nnamgyel@student.edu
        </div>
      </div>
    </div>
  );
}
