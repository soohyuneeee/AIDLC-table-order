import React from 'react';

interface Props {
  title: string;
  message: string;
  onConfirm: () => void;
  onCancel: () => void;
  confirmText?: string;
  cancelText?: string;
}

const ConfirmDialog: React.FC<Props> = ({ title, message, onConfirm, onCancel, confirmText = '확인', cancelText = '취소' }) => (
  <div className="confirm-overlay" data-testid="confirm-dialog">
    <div className="confirm-dialog">
      <h3>{title}</h3>
      <p>{message}</p>
      <div className="confirm-actions">
        <button className="btn-cancel" onClick={onCancel} data-testid="confirm-cancel-button">{cancelText}</button>
        <button className="btn-confirm" onClick={onConfirm} data-testid="confirm-ok-button">{confirmText}</button>
      </div>
    </div>
  </div>
);

export default ConfirmDialog;
