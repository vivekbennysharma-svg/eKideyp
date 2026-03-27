import React, { useState } from 'react';
import { Outlet, useLocation, useParams } from 'react-router-dom';
import Sidebar from '../components/layout/Sidebar';
import Topbar  from '../components/layout/Topbar';
import CreateClassModal    from '../components/modals/CreateClassModal';
import JoinClassModal      from '../components/modals/JoinClassModal';
import CreatePostModal     from '../components/modals/CreatePostModal';
import ManageStudentsModal from '../components/modals/ManageStudentsModal';
import EndTermModal        from '../components/modals/EndTermModal';
import AskTeacherModal     from '../components/modals/AskTeacherModal';
import { useAuth } from '../context/AuthContext';

// Modal context so any child can trigger modals
export const ModalContext = React.createContext(null);

function getTitle(pathname) {
  if (pathname === '/dashboard') return 'Home';
  if (pathname.includes('/messages'))  return 'Messages';
  if (pathname.includes('/students'))  return 'Students';
  if (pathname.includes('/profile'))   return 'My Profile';
  if (pathname.includes('/gradebook')) return 'Gradebook';
  if (pathname.includes('/past/'))     return 'Past Class';
  if (pathname.includes('/post/'))     return 'Post';
  if (pathname.includes('/class/'))    return 'Class';
  return 'eKideyp';
}

export default function Dashboard() {
  const { user } = useAuth();
  const location = useLocation();
  const [modal, setModal]               = useState(null); // { type, props }
  const [sidebarRefresh, setSidebarRefresh] = useState(0);

  const openModal  = (type, props = {}) => setModal({ type, props });
  const closeModal = () => { setModal(null); setSidebarRefresh(n => n + 1); };

  const isClassPage = location.pathname.includes('/class/') && !location.pathname.includes('/post/');
  const classId = location.pathname.match(/\/class\/([^/]+)/)?.[1];
  const isTeacherClass = isClassPage && user?.role === 'teacher';

  return (
    <ModalContext.Provider value={{ openModal, closeModal }}>
      <div className="app-layout">
        <Sidebar
          key={sidebarRefresh}
          onCreateClass={() => openModal('create-class')}
          onJoinClass={() => openModal('join-class')}
        />
        <div className="main-content">
          <Topbar
            title={getTitle(location.pathname)}
            actions={
              isTeacherClass && classId ? (
                <button className="btn btn-primary btn-sm"
                  onClick={() => openModal('create-post', { classId })}>
                  ＋ New Post
                </button>
              ) : null
            }
          />
          <div className="page-area">
            <Outlet context={{ openModal }} />
          </div>
        </div>
      </div>

      {/* Modals */}
      {modal?.type === 'create-class'    && <CreateClassModal    onClose={closeModal} />}
      {modal?.type === 'join-class'      && <JoinClassModal      onClose={closeModal} />}
      {modal?.type === 'create-post'     && <CreatePostModal     classId={modal.props.classId} onClose={closeModal} />}
      {modal?.type === 'manage-students' && <ManageStudentsModal classId={modal.props.classId} onClose={closeModal} />}
      {modal?.type === 'end-term'        && <EndTermModal        classId={modal.props.classId} onClose={closeModal} />}
      {modal?.type === 'ask-teacher'     && <AskTeacherModal     classId={modal.props.classId} onClose={closeModal} />}
    </ModalContext.Provider>
  );
}
