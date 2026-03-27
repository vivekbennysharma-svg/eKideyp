// ============================================================
// grade.routes.js
// POST /api/grades/quiz/:postId/submit        — student submits quiz
// POST /api/grades/assignment/:postId/submit  — student submits assignment
// POST /api/grades/assignment/:postId/grade/:studentId — teacher grades
// GET  /api/grades/class/:classId             — get full gradebook
// ============================================================

const router = require('express').Router();
const db = require('../db');

function requireAuth(req, res, next) {
  if (!req.session.user) return res.status(401).json({ error: 'Not authenticated' });
  next();
}

// Submit quiz (student)
router.post('/quiz/:postId/submit', requireAuth, (req, res) => {
  if (req.session.user.role !== 'student')
    return res.status(403).json({ error: 'Only students can submit quizzes' });

  const p = db.posts.find(x => x.id === req.params.postId);
  if (!p || p.type !== 'quiz') return res.status(404).json({ error: 'Quiz not found' });

  const c = db.classes.find(x => x.id === p.classId);
  if (!c.studentIds.includes(req.session.user.id))
    return res.status(403).json({ error: 'You are not enrolled in this class' });

  // Check time window (server-side)
  const now = Date.now();
  if (now < new Date(p.quiz.startsAt).getTime())
    return res.status(400).json({ error: 'This quiz has not started yet' });
  if (now > new Date(p.quiz.endsAt).getTime())
    return res.status(400).json({ error: 'This quiz has already ended' });

  // One attempt only
  if (p.submissions[req.session.user.id])
    return res.status(409).json({ error: 'You have already submitted this quiz' });

  const { answers, timeTaken } = req.body;
  // answers: { [questionId]: selectedIndex }

  let score = 0;
  p.quiz.questions.forEach(q => {
    if (answers[q.id] === q.correctIndex) score++;
  });

  const submission = {
    answers,
    score,
    timeTaken: timeTaken || 0,
    submittedAt: db.now(),
  };

  p.submissions[req.session.user.id] = submission;

  // Return with correct answers revealed
  res.json({ submission, score, total: p.quiz.questions.length, questions: p.quiz.questions });
});

// Submit assignment (student)
router.post('/assignment/:postId/submit', requireAuth, (req, res) => {
  if (req.session.user.role !== 'student')
    return res.status(403).json({ error: 'Only students can submit assignments' });

  const p = db.posts.find(x => x.id === req.params.postId);
  if (!p || p.type !== 'assignment') return res.status(404).json({ error: 'Assignment not found' });

  const c = db.classes.find(x => x.id === p.classId);
  if (!c.studentIds.includes(req.session.user.id))
    return res.status(403).json({ error: 'You are not enrolled in this class' });

  const { type, text } = req.body;
  if (!['text', 'offline'].includes(type))
    return res.status(400).json({ error: 'Submission type must be text or offline' });
  if (type === 'text' && !text?.trim())
    return res.status(400).json({ error: 'Text submission requires content' });

  const existing = p.submissions[req.session.user.id];
  // Allow resubmission before grading
  if (existing?.grade !== null && existing?.grade !== undefined)
    return res.status(409).json({ error: 'Already graded — cannot resubmit' });

  p.submissions[req.session.user.id] = {
    type,
    text: type === 'text' ? text.trim() : null,
    submittedAt: db.now(),
    grade: null,
    feedback: '',
  };

  res.json({ submission: p.submissions[req.session.user.id] });
});

// Grade assignment (teacher) — works even with no submission
router.post('/assignment/:postId/grade/:studentId', requireAuth, (req, res) => {
  if (req.session.user.role !== 'teacher')
    return res.status(403).json({ error: 'Only teachers can grade' });

  const p = db.posts.find(x => x.id === req.params.postId);
  if (!p || p.type !== 'assignment') return res.status(404).json({ error: 'Assignment not found' });

  const c = db.classes.find(x => x.id === p.classId);
  if (c.teacherId !== req.session.user.id)
    return res.status(403).json({ error: 'You do not own this class' });

  const { grade, feedback } = req.body;
  if (grade === undefined || grade === null)
    return res.status(400).json({ error: 'Grade is required' });
  if (grade < 0 || grade > p.assignment.maxMarks)
    return res.status(400).json({ error: `Grade must be between 0 and ${p.assignment.maxMarks}` });

  // Create a grade entry even if student never submitted
  if (!p.submissions[req.params.studentId]) {
    p.submissions[req.params.studentId] = {
      type: null,
      text: null,
      submittedAt: null,
      grade: null,
      feedback: '',
    };
  }

  p.submissions[req.params.studentId].grade = grade;
  p.submissions[req.params.studentId].feedback = feedback || '';

  res.json({ submission: p.submissions[req.params.studentId] });
});

// Get full gradebook for a class (teacher)
router.get('/class/:classId', requireAuth, (req, res) => {
  const c = db.classes.find(x => x.id === req.params.classId);
  if (!c) return res.status(404).json({ error: 'Class not found' });
  if (c.teacherId !== req.session.user.id)
    return res.status(403).json({ error: 'Only the class teacher can view the gradebook' });

  const gradedPosts = db.posts.filter(p => p.classId === c.id && p.type !== 'notes');
  const students = c.studentIds.map(id => db.users.find(u => u.id === id)).filter(Boolean);

  const gradebook = students.map(student => {
    const entries = gradedPosts.map(p => {
      const sub = p.submissions?.[student.id];
      if (p.type === 'quiz') {
        return {
          postId: p.id, title: p.title, type: 'quiz',
          score: sub?.score ?? null,
          maxScore: p.quiz.questions.length,
          attempted: !!sub,
          timeTaken: sub?.timeTaken ?? null,
          answers: sub?.answers ?? null,
          questions: p.quiz.questions,
        };
      } else {
        return {
          postId: p.id, title: p.title, type: 'assignment',
          grade: sub?.grade ?? null,
          maxMarks: p.assignment.maxMarks,
          submitted: !!sub?.submittedAt,
          text: sub?.text ?? null,
          feedback: sub?.feedback ?? '',
        };
      }
    });
    return { student: { id: student.id, name: student.name, avatar: student.avatar }, entries };
  });

  res.json({ gradebook, posts: gradedPosts.map(p => ({ id: p.id, title: p.title, type: p.type })) });
});

module.exports = router;
