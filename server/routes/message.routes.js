// ============================================================
// message.routes.js
// GET  /api/messages/:classId/:peerId   — get conversation
// POST /api/messages/:classId/:peerId   — send message
// GET  /api/messages/conversations      — list all conversations
// ============================================================

const router = require('express').Router();
const db = require('../db');

function requireAuth(req, res, next) {
  if (!req.session.user) return res.status(401).json({ error: 'Not authenticated' });
  next();
}

// List all conversations for current user
router.get('/conversations', requireAuth, (req, res) => {
  const userId = req.session.user.id;
  const myClassIds = db.classes
    .filter(c => c.teacherId === userId || c.studentIds.includes(userId))
    .map(c => c.id);

  const myMessages = db.messages.filter(
    m => myClassIds.includes(m.classId) && (m.fromId === userId || m.toId === userId)
  );

  // Group by classId + peerId
  const convMap = {};
  myMessages.forEach(m => {
    const peerId = m.fromId === userId ? m.toId : m.fromId;
    const key = `${m.classId}::${peerId}`;
    if (!convMap[key] || new Date(m.createdAt) > new Date(convMap[key].lastMessage.createdAt)) {
      convMap[key] = { classId: m.classId, peerId, lastMessage: m };
    }
  });

  const conversations = Object.values(convMap).map(conv => {
    const peer = db.users.find(u => u.id === conv.peerId);
    const cls = db.classes.find(c => c.id === conv.classId);
    return {
      classId: conv.classId,
      className: cls?.name,
      peerId: conv.peerId,
      peerName: peer?.name,
      peerAvatar: peer?.avatar,
      peerRole: peer?.role,
      lastMessage: conv.lastMessage,
    };
  });

  conversations.sort((a, b) => new Date(b.lastMessage.createdAt) - new Date(a.lastMessage.createdAt));
  res.json({ conversations });
});

// Get messages between current user and peer in a class
router.get('/:classId/:peerId', requireAuth, (req, res) => {
  const { classId, peerId } = req.params;
  const userId = req.session.user.id;

  const c = db.classes.find(x => x.id === classId);
  if (!c) return res.status(404).json({ error: 'Class not found' });
  if (c.teacherId !== userId && !c.studentIds.includes(userId))
    return res.status(403).json({ error: 'Not a member of this class' });

  const messages = db.messages
    .filter(m =>
      m.classId === classId &&
      ((m.fromId === userId && m.toId === peerId) ||
       (m.fromId === peerId && m.toId === userId))
    )
    .sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));

  res.json({ messages });
});

// Send a message
router.post('/:classId/:peerId', requireAuth, (req, res) => {
  const { classId, peerId } = req.params;
  const userId = req.session.user.id;
  const { body } = req.body;

  if (!body?.trim()) return res.status(400).json({ error: 'Message cannot be empty' });

  const c = db.classes.find(x => x.id === classId);
  if (!c) return res.status(404).json({ error: 'Class not found' });
  if (c.teacherId !== userId && !c.studentIds.includes(userId))
    return res.status(403).json({ error: 'Not a member of this class' });

  // Ensure peer is also a member
  const peerInClass = c.teacherId === peerId || c.studentIds.includes(peerId);
  if (!peerInClass) return res.status(403).json({ error: 'Recipient is not in this class' });

  const message = {
    id: db.id(),
    fromId: userId,
    toId: peerId,
    classId,
    body: body.trim(),
    createdAt: db.now(),
  };

  db.messages.push(message);
  res.status(201).json({ message });
});

module.exports = router;
