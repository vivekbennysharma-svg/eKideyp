import React, { createContext, useContext, useState, useCallback } from 'react';

const ToastContext = createContext(null);

let _showToast = null;

export function useToast() {
  return useContext(ToastContext);
}

export function showToast(msg, type = 'default') {
  if (_showToast) _showToast(msg, type);
}

export default function Toast() {
  const [toast, setToast] = useState(null);

  React.useEffect(() => {
    _showToast = (msg, type) => {
      setToast({ msg, type });
      setTimeout(() => setToast(null), 3000);
    };
    return () => { _showToast = null; };
  }, []);

  if (!toast) return null;
  return (
    <div className={`toast ${toast.type}`}>{toast.msg}</div>
  );
}
