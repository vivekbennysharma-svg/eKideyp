import React, { useState, useEffect, useRef } from 'react';
import { gradeApi } from '../../api/client';
import { showToast } from '../ui/Toast';
import Avatar from '../ui/Avatar';

function fmtDate(iso) {
  return new Date(iso).toLocaleString('en-GB',{day:'2-digit',month:'short',hour:'2-digit',minute:'2-digit'});
}

// ── Teacher view ───────────────────────────────────────────
function TeacherQuizView({ post }) {
  const subs = post.submissions || {};
  const students = Object.entries(subs);
  const total = post.quiz.questions.length;

  return (
    <div>
      <div className="card" style={{ marginBottom:14 }}>
        <h3 style={{ marginBottom:14 }}>Quiz Settings</h3>
        <div className="grid-2">
          {[
            ['Duration',   `${post.quiz.duration} minutes`],
            ['Display',    post.quiz.displayMode === 'one-at-a-time' ? 'One at a time' : 'All at once'],
            ['Opens',      fmtDate(post.quiz.startsAt)],
            ['Closes',     fmtDate(post.quiz.endsAt)],
            ['Questions',  total],
            ['Submitted',  students.length],
          ].map(([l,v]) => (
            <div key={l} style={{ padding:'10px 0', borderBottom:'1px solid var(--border)' }}>
              <div style={{ fontSize:12, color:'var(--text-muted)', marginBottom:2 }}>{l}</div>
              <div style={{ fontWeight:500, fontSize:14 }}>{v}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="card">
        <h3 style={{ marginBottom:14 }}>Student Results</h3>
        {students.length === 0 ? (
          <div style={{ color:'var(--text-muted)', fontSize:14, padding:'10px 0' }}>No submissions yet.</div>
        ) : (
          <table style={{ width:'100%', borderCollapse:'collapse', fontSize:14 }}>
            <thead>
              <tr style={{ borderBottom:'2px solid var(--border)' }}>
                <th style={{ textAlign:'left', padding:'8px 10px', color:'var(--text-secondary)', fontWeight:500 }}>Student</th>
                <th style={{ textAlign:'center', padding:'8px 10px', color:'var(--text-secondary)', fontWeight:500 }}>Score</th>
                <th style={{ textAlign:'center', padding:'8px 10px', color:'var(--text-secondary)', fontWeight:500 }}>Percentage</th>
                <th style={{ textAlign:'center', padding:'8px 10px', color:'var(--text-secondary)', fontWeight:500 }}>Time Taken</th>
              </tr>
            </thead>
            <tbody>
              {students.map(([sid, sub]) => {
                const pct = Math.round((sub.score / total) * 100);
                return (
                  <tr key={sid} style={{ borderBottom:'1px solid var(--border)' }}>
                    <td style={{ padding:'10px' }}>{sid}</td>
                    <td style={{ textAlign:'center', padding:'10px', fontWeight:600, color: pct>=50?'var(--success)':'var(--danger)' }}>
                      {sub.score}/{total}
                    </td>
                    <td style={{ textAlign:'center', padding:'10px' }}>
                      <div className="progress-bar" style={{ width:80, display:'inline-block', verticalAlign:'middle', marginRight:8 }}>
                        <div className="progress-fill" style={{ width:`${pct}%` }} />
                      </div>
                      {pct}%
                    </td>
                    <td style={{ textAlign:'center', padding:'10px', color:'var(--text-secondary)' }}>
                      {sub.timeTaken ? `${Math.floor(sub.timeTaken/60)}m ${sub.timeTaken%60}s` : '—'}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      {/* Question breakdown */}
      <div className="card" style={{ marginTop:14 }}>
        <h3 style={{ marginBottom:14 }}>Questions</h3>
        {post.quiz.questions.map((q, i) => (
          <div key={q.id} style={{ marginBottom:16, paddingBottom:16, borderBottom:'1px solid var(--border)' }}>
            <div style={{ fontWeight:500, marginBottom:8 }}>{i+1}. {q.text}</div>
            {q.options.map((opt, oi) => (
              <div key={oi} style={{
                padding:'6px 12px', borderRadius:'var(--radius-sm)', marginBottom:4, fontSize:13,
                background: oi === q.correctIndex ? 'var(--success-light)' : 'var(--gray-50)',
                color: oi === q.correctIndex ? 'var(--success)' : 'var(--text)',
                fontWeight: oi === q.correctIndex ? 600 : 400,
              }}>
                {oi === q.correctIndex ? '✓ ' : ''}{opt}
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

// ── Student view ───────────────────────────────────────────
function StudentQuizView({ post, onSubmit }) {
  const now = Date.now();
  const startsAt = new Date(post.quiz.startsAt).getTime();
  const endsAt   = new Date(post.quiz.endsAt).getTime();
  const isOpen   = now >= startsAt && now <= endsAt;
  const existing = post.mySubmission;

  const [answers, setAnswers]     = useState({});
  const [current, setCurrent]     = useState(0);
  const [submitted, setSubmitted] = useState(false);
  const [result, setResult]       = useState(null);
  const [timeLeft, setTimeLeft]   = useState(post.quiz.duration * 60);
  const [started, setStarted]     = useState(false);
  const startTime = useRef(null);
  const timerRef  = useRef(null);

  const questions = post.quiz.questions;
  const total = questions.length;
  const oneAtATime = post.quiz.displayMode === 'one-at-a-time';

  useEffect(() => {
    if (!started) return;
    startTime.current = Date.now();
    timerRef.current = setInterval(() => {
      setTimeLeft(t => {
        if (t <= 1) { clearInterval(timerRef.current); handleSubmit(true); return 0; }
        return t - 1;
      });
    }, 1000);
    return () => clearInterval(timerRef.current);
  }, [started]);

  const handleSubmit = async (auto = false) => {
    clearInterval(timerRef.current);
    const elapsed = startTime.current ? Math.round((Date.now() - startTime.current) / 1000) : 0;
    try {
      const res = await gradeApi.submitQuiz(post.id, { answers, timeTaken: elapsed });
      setResult(res.data);
      setSubmitted(true);
      showToast(`Quiz submitted! Score: ${res.data.score}/${res.data.total}`);
      onSubmit();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  // Already submitted
  if (existing) {
    return (
      <div className="card">
        <h3 style={{ marginBottom:14 }}>Your Results</h3>
        <div style={{ display:'flex', alignItems:'baseline', gap:12, marginBottom:14 }}>
          <span style={{ fontSize:36, fontWeight:700, color:'var(--blue-800)' }}>{existing.score}</span>
          <span style={{ fontSize:18, color:'var(--text-muted)' }}>/ {total}</span>
          <span style={{ fontSize:15, color:'var(--text-secondary)' }}>({Math.round((existing.score/total)*100)}%)</span>
        </div>
        <div className="progress-bar" style={{ marginBottom:20 }}>
          <div className="progress-fill" style={{ width:`${(existing.score/total)*100}%` }} />
        </div>
        <p style={{ fontSize:13, color:'var(--text-muted)', marginBottom:16 }}>Submitted · One attempt only</p>
      </div>
    );
  }

  // Not open yet
  if (now < startsAt) return (
    <div className="card-blue" style={{ textAlign:'center', padding:32 }}>
      <div style={{ fontSize:32, marginBottom:10 }}>⏳</div>
      <h3 style={{ marginBottom:6 }}>Quiz not open yet</h3>
      <p>Opens on {fmtDate(post.quiz.startsAt)}</p>
    </div>
  );

  // Closed
  if (now > endsAt) return (
    <div className="card" style={{ textAlign:'center', padding:32, border:'1px solid var(--danger-light)' }}>
      <div style={{ fontSize:32, marginBottom:10 }}>🔒</div>
      <h3 style={{ marginBottom:6 }}>Quiz Closed</h3>
      <p>This quiz ended on {fmtDate(post.quiz.endsAt)}</p>
    </div>
  );

  // Not started
  if (!started) return (
    <div className="card-blue" style={{ textAlign:'center', padding:36 }}>
      <div style={{ fontSize:40, marginBottom:12 }}>🧩</div>
      <h3 style={{ marginBottom:8 }}>Ready to begin?</h3>
      <p style={{ marginBottom:6 }}>{total} questions · {post.quiz.duration} minutes</p>
      <p style={{ fontSize:13, marginBottom:20, color:'var(--text-muted)' }}>
        Once started the timer begins. You have one attempt.
      </p>
      <button className="btn btn-primary" style={{ padding:'10px 28px' }} onClick={() => setStarted(true)}>
        Start Quiz
      </button>
    </div>
  );

  // Timer display
  const mins = Math.floor(timeLeft / 60);
  const secs = timeLeft % 60;
  const timerClass = timeLeft < 60 ? 'danger' : timeLeft < 180 ? 'warning' : '';

  // Submitted — show results
  if (submitted && result) {
    return (
      <div className="card">
        <h3 style={{ marginBottom:14 }}>Results</h3>
        <div style={{ display:'flex', alignItems:'baseline', gap:12, marginBottom:14 }}>
          <span style={{ fontSize:36, fontWeight:700, color:'var(--blue-800)' }}>{result.score}</span>
          <span style={{ fontSize:18, color:'var(--text-muted)' }}>/ {total}</span>
        </div>
        <div className="progress-bar" style={{ marginBottom:20 }}>
          <div className="progress-fill" style={{ width:`${(result.score/total)*100}%` }} />
        </div>
        {result.questions?.map((q, i) => (
          <div key={q.id} style={{ marginBottom:14, paddingBottom:14, borderBottom:'1px solid var(--border)' }}>
            <div style={{ fontWeight:500, marginBottom:8, fontSize:14 }}>{i+1}. {q.text}</div>
            {q.options.map((opt, oi) => {
              const isCorrect = oi === q.correctIndex;
              const isMyAns   = answers[q.id] === oi;
              return (
                <div key={oi} className={`quiz-option ${isCorrect?'correct':isMyAns&&!isCorrect?'wrong':''}`} style={{ cursor:'default' }}>
                  <div className="quiz-radio" style={{ flexShrink:0 }} />
                  {opt}
                  {isCorrect && <span style={{ marginLeft:'auto', fontSize:12, color:'var(--success)', fontWeight:600 }}>✓ Correct</span>}
                  {isMyAns && !isCorrect && <span style={{ marginLeft:'auto', fontSize:12, color:'var(--danger)', fontWeight:600 }}>✗ Your answer</span>}
                </div>
              );
            })}
          </div>
        ))}
      </div>
    );
  }

  // Active quiz
  const renderQuestion = (q, i) => (
    <div key={q.id} style={{ marginBottom: oneAtATime ? 0 : 20 }}>
      <div style={{ fontWeight:600, marginBottom:12, fontSize:15 }}>
        {oneAtATime ? `Question ${i+1} of ${total}` : `${i+1}.`} {q.text}
      </div>
      {q.options.map((opt, oi) => (
        <div key={oi}
          className={`quiz-option ${answers[q.id]===oi?'selected':''}`}
          onClick={() => setAnswers(a => ({ ...a, [q.id]: oi }))}>
          <div className={`quiz-radio ${answers[q.id]===oi?'checked':''}`} />
          {opt}
        </div>
      ))}
    </div>
  );

  const allAnswered = questions.every(q => answers[q.id] !== undefined);

  return (
    <div>
      {/* Timer bar */}
      <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:16 }}>
        <div style={{ flex:1, marginRight:16 }}>
          <div className="progress-bar">
            <div className="progress-fill" style={{ width:`${(timeLeft/(post.quiz.duration*60))*100}%`, background: timerClass==='danger'?'var(--danger)':timerClass==='warning'?'var(--warning)':'var(--blue-600)' }} />
          </div>
        </div>
        <div className={`quiz-timer ${timerClass}`}>
          ⏱ {String(mins).padStart(2,'0')}:{String(secs).padStart(2,'0')}
        </div>
      </div>

      <div className="card">
        {oneAtATime ? (
          <>
            {renderQuestion(questions[current], current)}
            <div style={{ display:'flex', justifyContent:'space-between', marginTop:20, paddingTop:16, borderTop:'1px solid var(--border)' }}>
              <button className="btn btn-outline btn-sm" onClick={() => setCurrent(c=>c-1)} disabled={current===0}>← Previous</button>
              <span style={{ fontSize:13, color:'var(--text-muted)', alignSelf:'center' }}>{current+1} / {total}</span>
              {current < total-1
                ? <button className="btn btn-primary btn-sm" onClick={() => setCurrent(c=>c+1)}>Next →</button>
                : <button className="btn btn-primary btn-sm" onClick={() => handleSubmit()} disabled={!allAnswered}>Submit Quiz</button>
              }
            </div>
          </>
        ) : (
          <>
            {questions.map((q, i) => renderQuestion(q, i))}
            <div style={{ marginTop:20, paddingTop:16, borderTop:'1px solid var(--border)', textAlign:'right' }}>
              <span style={{ fontSize:13, color:'var(--text-muted)', marginRight:12 }}>
                {Object.keys(answers).length}/{total} answered
              </span>
              <button className="btn btn-primary" onClick={() => handleSubmit()} disabled={!allAnswered}>
                Submit Quiz
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default function QuizView({ post, isTeacher, onSubmit }) {
  return isTeacher ? <TeacherQuizView post={post} /> : <StudentQuizView post={post} onSubmit={onSubmit} />;
}
