import React from 'react';

export default function QuizBuilder({ questions, setQuestions }) {
  const addQuestion = () => {
    setQuestions(qs => [...qs, { id: Date.now(), text:'', options:['','','',''], correctIndex:0 }]);
  };

  const removeQuestion = (idx) => {
    setQuestions(qs => qs.filter((_,i)=>i!==idx));
  };

  const moveUp   = (idx) => { if (idx===0) return; const a=[...questions]; [a[idx-1],a[idx]]=[a[idx],a[idx-1]]; setQuestions(a); };
  const moveDown = (idx) => { if (idx===questions.length-1) return; const a=[...questions]; [a[idx],a[idx+1]]=[a[idx+1],a[idx]]; setQuestions(a); };

  const updateQ   = (idx, field, val) => setQuestions(qs => qs.map((q,i)=>i===idx?{...q,[field]:val}:q));
  const updateOpt = (qi, oi, val)    => setQuestions(qs => qs.map((q,i)=>i===qi?{...q,options:q.options.map((o,j)=>j===oi?val:o)}:q));
  const addOpt    = (qi)              => setQuestions(qs => qs.map((q,i)=>i===qi?{...q,options:[...q.options,'']}:q));
  const removeOpt = (qi, oi)          => setQuestions(qs => qs.map((q,i)=>i===qi?{...q,options:q.options.filter((_,j)=>j!==oi),correctIndex:q.correctIndex>=oi?Math.max(0,q.correctIndex-1):q.correctIndex}:q));

  return (
    <div>
      <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:12 }}>
        <label style={{ fontSize:13, fontWeight:500, color:'var(--text-secondary)' }}>Questions ({questions.length})</label>
        <button className="btn btn-secondary btn-sm" type="button" onClick={addQuestion}>＋ Add Question</button>
      </div>

      {questions.map((q, qi) => (
        <div key={q.id} style={{ border:'1px solid var(--border)', borderRadius:'var(--radius)', padding:14, marginBottom:12, background:'var(--surface-raised)' }}>
          <div style={{ display:'flex', alignItems:'center', gap:8, marginBottom:10 }}>
            <span style={{ fontWeight:600, fontSize:13, color:'var(--blue-700)', minWidth:24 }}>Q{qi+1}</span>
            <input
              className="form-control"
              placeholder={`Question ${qi+1}`}
              value={q.text}
              onChange={e => updateQ(qi,'text',e.target.value)}
              style={{ flex:1 }}
            />
            <button className="btn btn-ghost btn-sm" type="button" onClick={() => moveUp(qi)} title="Move up" style={{ padding:'4px 8px' }}>↑</button>
            <button className="btn btn-ghost btn-sm" type="button" onClick={() => moveDown(qi)} title="Move down" style={{ padding:'4px 8px' }}>↓</button>
            {questions.length > 1 && (
              <button className="btn btn-ghost btn-sm" type="button" onClick={() => removeQuestion(qi)} style={{ color:'var(--danger)', padding:'4px 8px' }}>✕</button>
            )}
          </div>

          {q.options.map((opt, oi) => (
            <div key={oi} style={{ display:'flex', gap:6, alignItems:'center', marginBottom:6 }}>
              <input
                type="radio"
                name={`correct-${q.id}`}
                checked={q.correctIndex === oi}
                onChange={() => updateQ(qi,'correctIndex',oi)}
                title="Mark as correct answer"
                style={{ accentColor:'var(--accent)', cursor:'pointer' }}
              />
              <input
                className="form-control"
                placeholder={`Option ${oi+1}`}
                value={opt}
                onChange={e => updateOpt(qi, oi, e.target.value)}
                style={{ flex:1, fontSize:13, padding:'6px 10px' }}
              />
              {q.options.length > 2 && (
                <button className="btn btn-ghost btn-sm" type="button" onClick={() => removeOpt(qi,oi)} style={{ color:'var(--danger)', padding:'4px 6px' }}>−</button>
              )}
            </div>
          ))}

          <div style={{ display:'flex', alignItems:'center', gap:10, marginTop:6 }}>
            <button className="btn btn-ghost btn-sm" type="button" onClick={() => addOpt(qi)} style={{ fontSize:12, color:'var(--accent)' }}>
              ＋ Add option
            </button>
            <span style={{ fontSize:11, color:'var(--text-muted)' }}>Select the radio button next to the correct answer</span>
          </div>
        </div>
      ))}
    </div>
  );
}
