import React, { useState, useCallback, useRef } from 'react';
import ReactPlayer from 'react-player/youtube';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { useWebSocket } from '../../hooks/useWebSocket';
import '../../styles/admin.css';

interface QueueItem {
  id: string;
  table_id: number;
  request_text: string;
  video_id: string;
  title: string;
  duration: number;
  status: string;
  created_at: string;
}

interface MusicState {
  queue: QueueItem[];
  current: QueueItem | null;
  is_playing: boolean;
}

const MusicPlayer: React.FC = () => {
  const [musicState, setMusicState] = useState<MusicState>({
    queue: [],
    current: null,
    is_playing: false,
  });
  const playerRef = useRef<ReactPlayer>(null);
  const { isAuthenticated, user } = useAuth();
  const navigate = useNavigate();

  const handleMessage = useCallback((msg: any) => {
    if (msg.type === 'state_update') {
      setMusicState(msg.data);
    }
  }, []);

  const { isConnected, sendMessage } = useWebSocket('/ws/music', {
    onMessage: handleMessage,
  });

  if (!isAuthenticated || user?.role !== 'admin') {
    navigate('/admin/login');
    return null;
  }

  const handleEnded = () => {
    sendMessage({ action: 'ended' });
  };

  const handleSkip = () => {
    sendMessage({ action: 'skip' });
  };

  const handlePause = () => {
    sendMessage({ action: 'pause' });
  };

  const handleResume = () => {
    sendMessage({ action: 'resume' });
  };

  const handlePlayNext = () => {
    sendMessage({ action: 'play_next' });
  };

  const handleRemove = (itemId: string) => {
    sendMessage({ action: 'remove', item_id: itemId });
  };

  const handleMoveUp = (itemId: string, currentIndex: number) => {
    if (currentIndex > 0) {
      sendMessage({ action: 'reorder', item_id: itemId, new_index: currentIndex - 1 });
    }
  };

  const handleMoveDown = (itemId: string, currentIndex: number) => {
    if (currentIndex < musicState.queue.length - 1) {
      sendMessage({ action: 'reorder', item_id: itemId, new_index: currentIndex + 1 });
    }
  };

  const formatDuration = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s.toString().padStart(2, '0')}`;
  };

  return (
    <div className="music-player-page" data-testid="music-player">
      <header className="admin-header">
        <button onClick={() => navigate('/admin/dashboard')} data-testid="music-back">← 대시보드</button>
        <h1>음악 플레이어</h1>
        <span className={`ws-status ${isConnected ? 'connected' : ''}`}>
          {isConnected ? '연결됨' : '연결 중...'}
        </span>
      </header>

      <div className="music-layout">
        <div className="player-section">
          {musicState.current ? (
            <>
              <div className="now-playing">
                <span className="now-label">Now Playing</span>
                <h2>{musicState.current.title}</h2>
                <p>테이블 {musicState.current.table_id} 신청</p>
              </div>
              <div className="player-wrapper">
                <ReactPlayer
                  ref={playerRef}
                  url={`https://www.youtube.com/watch?v=${musicState.current.video_id}`}
                  playing={musicState.is_playing}
                  controls
                  width="100%"
                  height="360px"
                  onEnded={handleEnded}
                  data-testid="react-player"
                />
              </div>
              <div className="player-controls">
                {musicState.is_playing ? (
                  <button onClick={handlePause} data-testid="music-pause">일시정지</button>
                ) : (
                  <button onClick={handleResume} data-testid="music-resume">재생</button>
                )}
                <button onClick={handleSkip} data-testid="music-skip">다음 곡</button>
              </div>
            </>
          ) : (
            <div className="no-playing">
              <p>재생 중인 곡이 없습니다</p>
              {musicState.queue.length > 0 && (
                <button onClick={handlePlayNext} data-testid="music-play-first">첫 번째 곡 재생</button>
              )}
            </div>
          )}
        </div>

        <div className="queue-section">
          <h3>대기열 ({musicState.queue.length}곡)</h3>
          {musicState.queue.length === 0 ? (
            <p className="empty-text">대기 중인 곡이 없습니다</p>
          ) : (
            <div className="queue-list">
              {musicState.queue.map((item, index) => (
                <div key={item.id} className="queue-item" data-testid={`queue-item-${item.id}`}>
                  <div className="queue-item-info">
                    <span className="queue-index">{index + 1}</span>
                    <div>
                      <strong>{item.title}</strong>
                      <span className="queue-meta">
                        테이블 {item.table_id} · {item.duration > 0 ? formatDuration(item.duration) : ''}
                      </span>
                    </div>
                  </div>
                  <div className="queue-item-actions">
                    <button onClick={() => handleMoveUp(item.id, index)} disabled={index === 0} data-testid={`queue-up-${item.id}`}>▲</button>
                    <button onClick={() => handleMoveDown(item.id, index)} disabled={index === musicState.queue.length - 1} data-testid={`queue-down-${item.id}`}>▼</button>
                    <button className="btn-delete" onClick={() => handleRemove(item.id)} data-testid={`queue-remove-${item.id}`}>✕</button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default MusicPlayer;
