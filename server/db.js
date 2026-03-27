// ============================================================
// db.js — In-memory data store
// All services import from here. Single source of truth.
// ============================================================

const { v4: uuidv4 } = require('uuid');

function id() { return uuidv4(); }
function now() { return new Date().toISOString(); }

const db = {
  // ── Users ──────────────────────────────────────────────────
  users: [
    {
      id: 'u1',
      name: 'Dr. Phuntsho Wangdi',
      email: 'pwangdi@teacher.edu',
      passwordHash: '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', // "password"
      role: 'teacher',
      avatar: 'PW',
      createdAt: now(),
    },
    {
      id: 'u2',
      name: 'Ngawang Namgyel',
      email: 'nnamgyel@student.edu',
      passwordHash: '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi',
      role: 'student',
      avatar: 'NN',
      createdAt: now(),
    },
    {
      id: 'u3',
      name: 'Passang Chophel',
      email: 'pchophel@student.edu',
      passwordHash: '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi',
      role: 'student',
      avatar: 'MP',
      createdAt: now(),
    },
  ],

  // ── Pending OTPs ───────────────────────────────────────────
  // { email: { otp, expiresAt, userData } }
  pendingOTPs: {},

  // ── Classes ────────────────────────────────────────────────
  classes: [
    {
      id: 'c1',
      name: 'Physics — Grade 12',
      term: 'Term 1 — 2025',
      code: 'PHY12',
      teacherId: 'u1',
      color: '#2d5f3f',
      description: 'Mechanics, Thermodynamics, Optics and Modern Physics',
      studentIds: ['u2', 'u3'],
      status: 'active', // 'active' | 'completed'
      finalReport: null,
      createdAt: now(),
      completedAt: null,
    },
    {
      id: 'c2',
      name: 'Mathematics — Grade 11',
      term: 'Term 1 — 2025',
      code: 'MATH11',
      teacherId: 'u1',
      color: '#1a4f8a',
      description: 'Calculus, Algebra, Statistics',
      studentIds: ['u2'],
      status: 'active',
      finalReport: null,
      createdAt: now(),
      completedAt: null,
    },
  ],

  // ── Posts ──────────────────────────────────────────────────
  // type: 'notes' | 'quiz' | 'assignment'
  posts: [
    {
      id: 'p1',
      classId: 'c1',
      authorId: 'u1',
      type: 'notes',
      title: "Newton's Laws of Motion",
      body: "Newton's three laws form the foundation of classical mechanics. The first law: an object at rest stays at rest unless acted on by a net force. The second: F = ma. The third: every action has an equal and opposite reaction.",
      createdAt: now(),
      // quiz fields
      quiz: null,
      // assignment fields
      assignment: null,
      // submissions map: { [studentId]: submissionObject }
      submissions: {},
    },
    {
      id: 'p2',
      classId: 'c1',
      authorId: 'u1',
      type: 'quiz',
      title: "Quiz: Newton's Laws",
      body: 'Test your understanding of the three laws of motion.',
      createdAt: now(),
      quiz: {
        duration: 10, // minutes
        startsAt: new Date(Date.now() - 60 * 60 * 1000).toISOString(), // started 1hr ago
        endsAt: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(), // ends tomorrow
        displayMode: 'one-at-a-time', // 'one-at-a-time' | 'all-at-once'
        questions: [
          {
            id: 'q1',
            text: "Which law explains why you slide forward when a car brakes suddenly?",
            options: ['First Law', 'Second Law', 'Third Law', 'Gravitational Law'],
            correctIndex: 0,
          },
          {
            id: 'q2',
            text: 'If F = 20 N and m = 4 kg, what is the acceleration?',
            options: ['5 m/s²', '80 m/s²', '0.2 m/s²', '16 m/s²'],
            correctIndex: 0,
          },
          {
            id: 'q3',
            text: 'A rocket expels gas backward and moves forward. Which law explains this?',
            options: ['First Law', 'Second Law', 'Third Law', 'None'],
            correctIndex: 2,
          },
        ],
      },
      assignment: null,
      submissions: {
        u2: {
          answers: { q1: 0, q2: 0, q3: 2 },
          score: 3,
          timeTaken: 240, // seconds
          submittedAt: now(),
        },
      },
    },
    {
      id: 'p3',
      classId: 'c1',
      authorId: 'u1',
      type: 'assignment',
      title: 'Assignment: Friction & Motion',
      body: 'Solve the 5 problems on friction and inclined planes from Chapter 3.',
      createdAt: now(),
      quiz: null,
      assignment: {
        maxMarks: 50,
        dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
        submissionType: 'both', // 'text' | 'offline' | 'both'
      },
      submissions: {
        u2: {
          type: 'text',
          text: 'Solved all 5 problems using free body diagrams.',
          submittedAt: now(),
          grade: null,
          feedback: '',
        },
      },
    },
  ],

  // ── Messages ───────────────────────────────────────────────
  messages: [
    {
      id: 'm1',
      fromId: 'u2',
      toId: 'u1',
      classId: 'c1',
      body: "Sir, I didn't understand the difference between static and kinetic friction.",
      createdAt: now(),
    },
    {
      id: 'm2',
      fromId: 'u1',
      toId: 'u2',
      classId: 'c1',
      body: 'Great question, Ngawang! Static friction prevents motion; kinetic friction acts during motion. Static is generally greater.',
      createdAt: now(),
    },
  ],

  // helpers
  id,
  now,
};

module.exports = db;
