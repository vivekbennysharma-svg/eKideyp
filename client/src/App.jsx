import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';

import Landing     from './pages/Landing';
import Login       from './pages/Login';
import Register    from './pages/Register';
import Dashboard   from './pages/Dashboard';
import Home        from './pages/Home';
import ClassView   from './pages/ClassView';
import PostView    from './pages/PostView';
import Messages    from './pages/Messages';
import Students    from './pages/Students';
import GradeBook   from './pages/GradeBook';
import Profile     from './pages/Profile';
import PastClassView from './pages/PastClassView';
import Toast       from './components/ui/Toast';

function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <div style={{ display:'flex', alignItems:'center', justifyContent:'center', height:'100vh', color:'var(--blue-600)' }}>Loading…</div>;
  if (!user) return <Navigate to="/login" replace />;
  return children;
}

function PublicRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return null;
  if (user) return <Navigate to="/dashboard" replace />;
  return children;
}

function AppRoutes() {
  return (
    <>
      <Routes>
        <Route path="/" element={<PublicRoute><Landing /></PublicRoute>} />
        <Route path="/login" element={<PublicRoute><Login /></PublicRoute>} />
        <Route path="/register" element={<PublicRoute><Register /></PublicRoute>} />
        <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>}>
          <Route index element={<Home />} />
          <Route path="class/:classId" element={<ClassView />} />
          <Route path="class/:classId/post/:postId" element={<PostView />} />
          <Route path="class/:classId/gradebook" element={<GradeBook />} />
          <Route path="past/:classId" element={<PastClassView />} />
          <Route path="messages" element={<Messages />} />
          <Route path="students" element={<Students />} />
          <Route path="profile" element={<Profile />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <Toast />
    </>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppRoutes />
    </AuthProvider>
  );
}
