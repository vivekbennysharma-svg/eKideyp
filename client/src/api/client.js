// ============================================================
// client.js — Axios API wrapper
// All HTTP calls go through here. One place for error handling.
// ============================================================

import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  withCredentials: true,
  headers: { 'Content-Type': 'application/json' },
});

// Response interceptor — normalise errors
api.interceptors.response.use(
  res => res,
  err => {
    const message = err.response?.data?.error || 'Something went wrong.';
    return Promise.reject(new Error(message));
  }
);

// ── Auth ───────────────────────────────────────────────────
export const authApi = {
  me:         ()           => api.get('/auth/me'),
  register:   (data)       => api.post('/auth/register', data),
  verifyOTP:  (data)       => api.post('/auth/verify-otp', data),
  login:      (data)       => api.post('/auth/login', data),
  logout:     ()           => api.post('/auth/logout'),
};

// ── Classes ────────────────────────────────────────────────
export const classApi = {
  list:           ()           => api.get('/classes'),
  get:            (id)         => api.get(`/classes/${id}`),
  create:         (data)       => api.post('/classes', data),
  join:           (code)       => api.post('/classes/join', { code }),
  removeStudent:  (id, sid)    => api.delete(`/classes/${id}/students/${sid}`),
  endTerm:        (id)         => api.post(`/classes/${id}/end-term`),
  delete:         (id)         => api.delete(`/classes/${id}`),
};

// ── Posts ──────────────────────────────────────────────────
export const postApi = {
  listForClass:  (classId)    => api.get(`/posts/class/${classId}`),
  get:           (id)         => api.get(`/posts/${id}`),
  create:        (data)       => api.post('/posts', data),
  delete:        (id)         => api.delete(`/posts/${id}`),
};

// ── Grades ─────────────────────────────────────────────────
export const gradeApi = {
  submitQuiz:      (postId, data)              => api.post(`/grades/quiz/${postId}/submit`, data),
  submitAssignment:(postId, data)              => api.post(`/grades/assignment/${postId}/submit`, data),
  gradeAssignment: (postId, studentId, data)   => api.post(`/grades/assignment/${postId}/grade/${studentId}`, data),
  getGradebook:    (classId)                   => api.get(`/grades/class/${classId}`),
};

// ── Messages ───────────────────────────────────────────────
export const messageApi = {
  conversations: ()                    => api.get('/messages/conversations'),
  getThread:     (classId, peerId)     => api.get(`/messages/${classId}/${peerId}`),
  send:          (classId, peerId, body) => api.post(`/messages/${classId}/${peerId}`, { body }),
};

export default api;
