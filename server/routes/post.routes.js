// ============================================================
// post.routes.js
// GET  /api/posts/class/:classId   — get all posts for a class
// GET  /api/posts/:id              — get single post
// POST /api/posts                  — create post (teacher)
// DELETE /api/posts/:id            — delete post (teacher)
// ============================================================

const router = require('express').Router();
const db = require('../db');

function requireAuth(req, res, next) {
  if (!req.session.user) return res.status(401).json({ error: 'Not authenticated' });
  next();
}

// Get all posts for a class
router.get('/class/:classId', requireAuth, (req, res) => {
  const c = db.classes.find(x => x.id === req.params.classId);
  if (!c) return res.status(404).json({ error: 'Class not found' });
  const userId = req.session.user.id;
  if (c.teacherId !== userId && !c.studentIds.includes(userId))
    return res.status(403).json({ error: 'Not a member of this class' });

  const posts = db.posts
    .filter(p => p.classId === req.params.classId)
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .map(p => {
      // Strip correct answers from quiz for students
      if (req.session.user.role === 'student' && p.type === 'quiz') {
        const quiz = p.quiz ? {
          ...p.quiz,
          questions: p.quiz.questions.map(q => ({
            id: q.id, text: q.text, options: q.options
            // correctIndex intentionally omitted
          }))
        } : null;
        const mySubmission = p.submissions?.[userId] || null;
        return { ...p, quiz, submissions: undefined, mySubmission };
      }
      if (req.session.user.role === 'student' && p.type === 'assignment') {
        const mySubmission = p.submissions?.[userId] || null;
        return { ...p, submissions: undefined, mySubmission };
      }
      return p;
    });

  res.json({ posts });
});

// Get single post
router.get('/:id', requireAuth, (req, res) => {
  const p = db.posts.find(x => x.id === req.params.id);
  if (!p) return res.status(404).json({ error: 'Post not found' });
  const c = db.classes.find(x => x.id === p.classId);
  const userId = req.session.user.id;
  if (c.teacherId !== userId && !c.studentIds.includes(userId))
    return res.status(403).json({ error: 'Not a member of this class' });

  if (req.session.user.role === 'student' && p.type === 'quiz') {
    const quiz = p.quiz ? {
      ...p.quiz,
      questions: p.quiz.questions.map(q => ({ id: q.id, text: q.text, options: q.options }))
    } : null;
    const mySubmission = p.submissions?.[userId] || null;
    return res.json({ post: { ...p, quiz, submissions: undefined, mySubmission } });
  }
  if (req.session.user.role === 'student' && p.type === 'assignment') {
    const mySubmission = p.submissions?.[userId] || null;
    return res.json({ post: { ...p, submissions: undefined, mySubmission } });
  }
  res.json({ post: p });
});

// Create post (teacher only)
router.post('/', requireAuth, (req, res) => {
  if (req.session.user.role !== 'teacher')
    return res.status(403).json({ error: 'Only teachers can create posts' });

  const { classId, type, title, body, quiz, assignment } = req.body;
  if (!classId || !type || !title || !body)
    return res.status(400).json({ error: 'classId, type, title, and body are required' });

  const c = db.classes.find(x => x.id === classId);
  if (!c) return res.status(404).json({ error: 'Class not found' });
  if (c.teacherId !== req.session.user.id)
    return res.status(403).json({ error: 'You do not own this class' });
  if (c.status === 'completed')
    return res.status(400).json({ error: 'Cannot post to a completed class' });
  if (!['notes', 'quiz', 'assignment'].includes(type))
    return res.status(400).json({ error: 'Type must be notes, quiz, or assignment' });

  // Validate quiz fields
  if (type === 'quiz') {
    if (!quiz?.questions?.length)
      return res.status(400).json({ error: 'Quiz must have at least one question' });
    if (!quiz.duration || !quiz.startsAt || !quiz.endsAt)
      return res.status(400).json({ error: 'Quiz requires duration, startsAt, and endsAt' });
  }

  if (type === 'assignment') {
    if (!assignment?.maxMarks || !assignment?.dueDate || !assignment?.submissionType)
      return res.status(400).json({ error: 'Assignment requires maxMarks, dueDate, and submissionType' });
  }

  const newPost = {
    id: db.id(),
    classId,
    authorId: req.session.user.id,
    type,
    title,
    body,
    createdAt: db.now(),
    quiz: type === 'quiz' ? {
      duration: quiz.duration,
      startsAt: quiz.startsAt,
      endsAt: quiz.endsAt,
      displayMode: quiz.displayMode || 'one-at-a-time',
      questions: quiz.questions.map(q => ({
        id: db.id(),
        text: q.text,
        options: q.options,
        correctIndex: q.correctIndex,
      })),
    } : null,
    assignment: type === 'assignment' ? {
      maxMarks: assignment.maxMarks,
      dueDate: assignment.dueDate,
      submissionType: assignment.submissionType,
    } : null,
    submissions: {},
  };

  db.posts.push(newPost);
  res.status(201).json({ post: newPost });
});

// Delete post (teacher only)
router.delete('/:id', requireAuth, (req, res) => {
  const idx = db.posts.findIndex(x => x.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Post not found' });
  const p = db.posts[idx];
  const c = db.classes.find(x => x.id === p.classId);
  if (c.teacherId !== req.session.user.id)
    return res.status(403).json({ error: 'Only the class teacher can delete posts' });
  db.posts.splice(idx, 1);
  res.json({ message: 'Post deleted' });
});

module.exports = router;
