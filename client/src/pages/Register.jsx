import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { authApi } from '../api/client';
import OTPInput from '../components/ui/OTPInput';
import { showToast } from '../components/ui/Toast';

export default function Register() {
  const { setUserAfterVerify } = useAuth();
  const navigate = useNavigate();
  const [step, setStep]       = useState(1); // 1=form, 2=otp
  const [role, setRole]       = useState('');
  const [name, setName]       = useState('');
  const [email, setEmail]     = useState('');
  const [password, setPassword] = useState('');
  const [otp, setOtp]         = useState('');
  const [devOtp, setDevOtp]   = useState('');
  const [loading, setLoading] = useState(false);

  const handleRegister = async e => {
    e.preventDefault();
    if (!role) return showToast('Please select a role.', 'error');
    if (password.length < 6) return showToast('Password must be at least 6 characters.', 'error');
    setLoading(true);
    try {
      const res = await authApi.register({ name, email, password, role });
      if (res.data.devOTP) setDevOtp(res.data.devOTP);
      setStep(2);
      showToast('Verification code sent to your email.');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleVerify = async e => {
    e.preventDefault();
    if (otp.length < 6) return showToast('Enter the full 6-digit code.', 'error');
    setLoading(true);
    try {
      const res = await authApi.verifyOTP({ email, otp });
      setUserAfterVerify(res.data.user);
      showToast(`Welcome, ${res.data.user.name.split(' ')[0]}! 🎉`);
      navigate('/dashboard');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  const resend = async () => {
    try {
      const res = await authApi.register({ name, email, password, role });
      if (res.data.devOTP) setDevOtp(res.data.devOTP);
      showToast('New code sent.');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  return (
    <div className="auth-wrap">
      <div className="auth-card">
        <div className="auth-logo">
          <img src="/logo.png" alt="eKideyp" onError={e => e.target.style.display='none'} />
          <span className="auth-logo-text">eKideyp</span>
        </div>

        {step === 1 ? (
          <>
            <h2 style={{ marginBottom:4 }}>Create an account</h2>
            <p style={{ marginBottom:22, fontSize:14 }}>Join eKideyp to start teaching or learning.</p>

            {/* Role selector */}
            <div className="form-group">
              <label>I am a…</label>
              <div className="role-grid">
                {[['teacher','👩‍🏫','Teacher','Create & manage classes'],
                  ['student','🎓','Student','Join classes & learn']].map(([r,icon,label,desc]) => (
                  <div key={r} className={`role-opt ${role===r?'selected':''}`} onClick={() => setRole(r)}>
                    <div className="role-icon">{icon}</div>
                    <div className="role-name">{label}</div>
                    <div className="role-desc">{desc}</div>
                  </div>
                ))}
              </div>
            </div>

            <form onSubmit={handleRegister}>
              <div className="form-group">
                <label>Full Name</label>
                <input className="form-control" placeholder="Your full name"
                  value={name} onChange={e => setName(e.target.value)} required />
              </div>
              <div className="form-group">
                <label>Email Address</label>
                <input className="form-control" type="email" placeholder="you@school.edu"
                  value={email} onChange={e => setEmail(e.target.value)} required />
              </div>
              <div className="form-group">
                <label>Password</label>
                <input className="form-control" type="password" placeholder="Min. 6 characters"
                  value={password} onChange={e => setPassword(e.target.value)} required />
              </div>
              <button className="btn btn-primary btn-lg" type="submit" disabled={loading}>
                {loading ? 'Sending code…' : 'Send Verification Code'}
              </button>
            </form>
            <div className="auth-divider">or</div>
            <div style={{ textAlign:'center', fontSize:14, color:'var(--text-secondary)' }}>
              Already have an account? <Link to="/login" style={{ color:'var(--accent)', fontWeight:500 }}>Sign in</Link>
            </div>
          </>
        ) : (
          <>
            <div style={{ textAlign:'center', marginBottom:20 }}>
              <div style={{ fontSize:44, marginBottom:12 }}>📬</div>
              <h2 style={{ marginBottom:6 }}>Check your email</h2>
              <p style={{ fontSize:14 }}>
                We sent a 6-digit code to <strong>{email}</strong>.
                <br />It expires in 10 minutes.
              </p>
            </div>
            {devOtp && (
              <div style={{ background:'var(--warning-light)', border:'1px solid var(--warning)', borderRadius:'var(--radius)', padding:'10px 14px', fontSize:13, color:'var(--warning)', marginBottom:16, textAlign:'center' }}>
                Dev mode — OTP: <strong style={{ fontSize:18, letterSpacing:'0.15em' }}>{devOtp}</strong>
              </div>
            )}
            <form onSubmit={handleVerify}>
              <OTPInput value={otp} onChange={setOtp} />
              <button className="btn btn-primary btn-lg" type="submit" disabled={loading} style={{ marginTop:16 }}>
                {loading ? 'Verifying…' : 'Verify & Create Account'}
              </button>
            </form>
            <div style={{ textAlign:'center', marginTop:14, fontSize:13, color:'var(--text-secondary)' }}>
              Didn't receive it?{' '}
              <button className="btn btn-ghost btn-sm" onClick={resend} style={{ color:'var(--accent)', padding:'2px 4px' }}>
                Resend code
              </button>
            </div>
            <div style={{ textAlign:'center', marginTop:8 }}>
              <button className="btn btn-ghost btn-sm" onClick={() => setStep(1)} style={{ color:'var(--text-secondary)' }}>
                ← Back
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
