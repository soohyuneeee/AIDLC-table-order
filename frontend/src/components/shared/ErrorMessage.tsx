import React from 'react';

interface Props {
  message: string;
  onRetry?: () => void;
}

const ErrorMessage: React.FC<Props> = ({ message, onRetry }) => (
  <div className="error-message" data-testid="error-message">
    <p>{message}</p>
    {onRetry && <button onClick={onRetry} data-testid="error-retry-button">다시 시도</button>}
  </div>
);

export default ErrorMessage;
