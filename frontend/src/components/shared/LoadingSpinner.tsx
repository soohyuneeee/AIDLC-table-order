import React from 'react';

const LoadingSpinner: React.FC = () => (
  <div className="loading-spinner" data-testid="loading-spinner">
    <div className="spinner"></div>
    <p>로딩 중...</p>
  </div>
);

export default LoadingSpinner;
