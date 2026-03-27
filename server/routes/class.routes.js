// ============================================================
// class.routes.js
// GET    /api/classes              — get my classes
// POST   /api/classes              — create class (teacher)
// GET    /api/classes/:id          — get single class
// PATCH  /api/classes/:id          — update class info (teacher)
// POST   /api/classes/join         — join by code (student)
// DELETE /api/classes/:id/students/:studentId — remove student
// POST   /api/classes/:id/end-term — end term, generate report
// DELETE /api/classes/:id          — delete completed class (teacher)
// ============================================================

const router = require('express').Router();
const db = require('../db');

function requireAuth(req, res, next) {
  if (!req.session.user) return res.status(401).json({ error: 'Not authenticated' });
  next();
}

// ── GET all classes for current user ──────────────────────
router.get('/', requireAuth, (req, res) => {
  const userId = req.session.user.id;
  const role   = req.session.user.role;
  const classes = role === 'teacher'
    ? db.classes.filter(c => c.teacherId === userId)
    : db.classes.filter(c => c.studentIds.includes(userId));

  const result = classes.map(c => {
    const teacher = db.users.find(u => u.id === c.teacherId);
    return { ...c, teacherName: teacher?.name };
  });
  res.json({ classes: result });
});

// ── GET single class ───────────────────────────────────────
router.get('/:id', requireAuth, (req, res) => {
  const c = db.classes.find(x => x.id === req.params.id);
  if (!c) return res.status(404).json({ error: 'Class not found' });
  const userId    = req.session.user.id;
  const isTeacher = c.teacherId === userId;
  const isStudent = c.studentIds.includes(userId);
  if (!isTeacher && !isStudent)
    return res.status(403).json({ error: 'You are not a member of this class' });

  const teacher  = db.users.find(u => u.id === c.teacherId);
  const students = c.studentIds
    .map(id => db.users.find(u => u.id === id))
    .filter(Boolean)
    .map(u => ({ id: u.id, name: u.name, email: u.email, avatar: u.avatar }));

  res.json({ class: { ...c, teacherName: teacher?.name, teacherId: c.teacherId, students } });
});

// ── POST create class (teacher only) ──────────────────────
router.post('/', requireAuth, (req, res) => {
  if (req.session.user.role !== 'teacher')
    return res.status(403).json({ error: 'Only teachers can create classes' });
  const { name, term, code, color, description } = req.body;
  if (!name || !code) return res.status(400).json({ error: 'Name and code are required' });
  if (db.classes.find(c => c.code === code.toUpperCase()))
    return res.status(409).json({ error: 'Class code already in use' });

  const newClass = {
    id: db.id(),
    name,
    term: term || '',
    code: code.toUpperCase(),
    teacherId: req.session.user.id,
    color: color || '#1a4f8a',
    description: description || '',
    studentIds: [],
    status: 'active',
    finalReport: null,
    createdAt: db.now(),
    completedAt: null,
  };
  db.classes.push(newClass);
  res.status(201).json({ class: newClass });
});

// ── POST join class by code (student only) ────────────────
router.post('/join', requireAuth, (req, res) => {
  if (req.session.user.role !== 'student')
    return res.status(403).json({ error: 'Only students can join classes' });
  const { code } = req.body;
  const c = db.classes.find(x => x.code === code?.toUpperCase());
  if (!c) return res.status(404).json({ error: 'No class found with that code' });
  if (c.status === 'completed')
    return res.status(400).json({ error: 'This class has ended and is no longer accepting students' });
  const userId = req.session.user.id;
  if (c.studentIds.includes(userId))
    return res.status(409).json({ error: 'You are already enrolled in this class' });
  c.studentIds.push(userId);
  res.json({ class: c });
});

// ── DELETE remove student (teacher only) ──────────────────
router.delete('/:id/students/:studentId', requireAuth, (req, res) => {
  const c = db.classes.find(x => x.id === req.params.id);
  if (!c) return res.status(404).json({ error: 'Class not found' });
  if (c.teacherId !== req.session.user.id)
    return res.status(403).json({ error: 'Only the class teacher can remove students' });
  c.studentIds = c.studentIds.filter(id => id !== req.params.studentId);
  res.json({ message: 'Student removed' });
});

// ── POST end term — generate final report ─────────────────
router.post('/:id/end-term', requireAuth, (req, res) => {
  const c = db.classes.find(x => x.id === req.params.id);
  if (!c) return res.status(404).json({ error: 'Class not found' });
  if (c.teacherId !== req.session.user.id)
    return res.status(403).json({ error: 'Only the class teacher can end the term' });
  if (c.status === 'completed')
    return res.status(400).json({ error: 'Term has already ended' });

  const classPosts   = db.posts.filter(p => p.classId === c.id);
  const gradedPosts  = classPosts.filter(p => p.type === 'quiz' || p.type === 'assignment');

  const studentReports = c.studentIds.map(studentId => {
    const student = db.users.find(u => u.id === studentId);
    const scores  = gradedPosts.map(p => {
      const sub = p.submissions?.[studentId];
      if (p.type === 'quiz') {
        return {
          postId: p.id, title: p.title, type: 'quiz',
          score: sub?.score ?? null,
          maxScore: p.quiz.questions.length,
          attempted: !!sub,
        };
      }
      return {
        postId: p.id, title: p.title, type: 'assignment',
        score: sub?.grade ?? null,
        maxScore: p.assignment.maxMarks,
        submitted: !!sub?.submittedAt,
      };
    });

    const attempted   = scores.filter(s => s.score !== null);
    const totalEarned = attempted.reduce((sum, s) => sum + s.score, 0);
    const totalMax    = attempted.reduce((sum, s) => sum + s.maxScore, 0);
    const average     = totalMax > 0 ? Math.round((totalEarned / totalMax) * 100) : null;

    return {
      studentId,
      studentName:   student?.name,
      studentAvatar: student?.avatar,
      scores,
      totalEarned,
      totalMax,
      average,
    };
  });

  const finalReport = {
    generatedAt: db.now(),
    className:   c.name,
    term:        c.term,
    studentReports,
  };

  c.status       = 'completed';
  c.finalReport  = finalReport;
  c.completedAt  = db.now();

  res.json({ class: c, finalReport });
});

// ── DELETE completed class (teacher only) ─────────────────
router.delete('/:id', requireAuth, (req, res) => {
  const idx = db.classes.findIndex(x => x.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Class not found' });
  const c = db.classes[idx];
  if (c.teacherId !== req.session.user.id)
    return res.status(403).json({ error: 'Only the class teacher can delete this record' });
  if (c.status !== 'completed')
    return res.status(400).json({ error: 'Only completed classes can be deleted' });
  db.classes.splice(idx, 1);
  db.posts    = db.posts.filter(p => p.classId !== req.params.id);
  db.messages = db.messages.filter(m => m.classId !== req.params.id);
  res.json({ message: 'Class record deleted' });
});

module.exports = router;
