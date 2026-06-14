import React, { useContext } from 'react';
import { AppContext } from '../App';
import { CheckCircle, AlertTriangle, XCircle, Info } from 'lucide-react';

const icons = {
  success: CheckCircle,
  warning: AlertTriangle,
  error: XCircle,
  info: Info
};

const colors = {
  success: 'var(--green)',
  warning: 'var(--orange)',
  error: 'var(--red)',
  info: 'var(--blue)'
};

export default function ToastContainer() {
  const { toasts } = useContext(AppContext);

  return (
    <div className="toast-container">
      {toasts.map(toast => {
        const Icon = icons[toast.type] || Info;
        return (
          <div key={toast.id} className={`toast ${toast.type}`}>
            <Icon size={18} color={colors[toast.type]} />
            <span>{toast.message}</span>
          </div>
        );
      })}
    </div>
  );
}