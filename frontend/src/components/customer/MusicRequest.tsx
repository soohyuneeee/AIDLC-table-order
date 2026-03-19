import React, { useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { useWebSocket } from '../../hooks/useWebSocket';
import '../../styles/music.css';

const extractVideoId = (input: string): string | null => {
  const trimmed = input.trim();
  // Direct video ID (11 chars)
  if (/^[a-zA-Z0-9_-]{11}$/.test(trimmed)) return trimmed;
  // YouTube URL patterns
  const patterns = [
    /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/|youtube\.com\/shorts\/)([a-zA-Z0-9_-]{11})/,
    /youtube\.com\/.*[?&]v=([a-zA-Z0-9_-]{11})/,
  ];
  for (const p of patterns) {
    const match = trimmed.match(p);
    if (match) return match[1];
  }
  return null;
};

const MusicRequest: React.FC = () => {
  const [input, setInput] = useState('');
  const [status, setStatus] = useState<'idle' | 'resolving' | 'success' | 'error'>('idle');
  const [errorMsg, setErrorMsg] = useState('');
  const [resolvedTitle, setResolvedTitle] = useState('');
  const { user } = useAuth();

  const { isConnected, sendMessage } = useWebSocket('/ws/music', {
    onMessage: (msg) => {
      if (msg.type === 'song_added' && msg.data.table_id === user?.table_id) {
        setStatus('success');
        setInput('');
        setResolvedTitle(msg.data.title);
        setTimeout(() => { setStatus('idle'); setResolvedTitle(''); }, 3000);
      }
      if (msg.type === 'error') {
        setStatus('error');
        setErrorMsg(msg.data.message || '오류가 발생했습니다.');
        setTimeout(() => setStatus('idle'), 3000);
      }
    },
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || !user) return;

    const videoId = extractVideoId(input);
    if (!videoId) {
      setStatus('error');
      setErrorMsg('유효한 YouTube 링크 또는 Video ID를 입력해주세요.');
      setTimeout(() => setStatus('idle'), 3000);
      return;
    }

    setStatus('resolving');

    // Resolve title via noembed
    try {
      const res = await fetch(`https://noembed.com/embed?url=https://www.youtube.com/watch?v=${videoId}`);
      const data = await res.json();
      const title = data.title || input.trim();

      sendMessage({
        action: 'request_song',
        table_id: user.table_id,
        video_id: videoId,
        title: title,
      });
    } catch {
      // Fallback: send with input as title
      sendMessage({
        action: 'request_song',
        table_id: user.table_id,
        video_id: videoId,
        title: input.trim(),
      });
    }
  };

  return (
    <div className="music-request" data-testid="music-request">
      <h3>음악 신청</h3>
      <p className="music-hint">YouTube에서 곡을 검색한 후 링크를 붙여넣으세요</p>
      <form onSubmit={handleSubmit}>
        <input
          type="text"
          placeholder="YouTube 링크 또는 Video ID"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          disabled={status === 'resolving'}
          data-testid="music-request-input"
        />
        <button
          type="submit"
          disabled={!input.trim() || status === 'resolving' || !isConnected}
          data-testid="music-request-submit"
        >
          {status === 'resolving' ? '확인 중...' : '신청'}
        </button>
      </form>
      {status === 'success' && <p className="music-success">"{resolvedTitle}" 신청 완료!</p>}
      {status === 'error' && <p className="music-error">{errorMsg}</p>}
      {!isConnected && <p className="music-offline">연결 중...</p>}
    </div>
  );
};

export default MusicRequest;
