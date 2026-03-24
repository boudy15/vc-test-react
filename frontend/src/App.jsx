import { useEffect, useRef, useState } from 'react';
import DailyIframe from '@daily-co/daily-js';

const API_URL = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '');

function App() {
  const containerRef = useRef(null);
  const callFrameRef = useRef(null);
  const [isStarting, setIsStarting] = useState(false);
  const [isJoined, setIsJoined] = useState(false);
  const [error, setError] = useState('');
  const [roomName, setRoomName] = useState('');

  useEffect(() => {
    // Create the Daily Prebuilt iframe once when the component mounts.
    if (!containerRef.current || callFrameRef.current) {
      return undefined;
    }

    callFrameRef.current = DailyIframe.createFrame(containerRef.current, {
      showLeaveButton: true,
      iframeStyle: {
        width: '100%',
        height: '100%',
        border: '0',
      },
    });

    return () => {
      // Clean up the iframe when the component unmounts.
      if (callFrameRef.current) {
        callFrameRef.current.destroy();
        callFrameRef.current = null;
      }
    };
  }, []);

  const handleStartCall = async () => {
    if (!callFrameRef.current || isStarting) {
      return;
    }

    setIsStarting(true);
    setError('');

    try {
      if (!API_URL) {
        throw new Error('Missing VITE_API_URL in frontend environment variables.');
      }

      const response = await fetch(`${API_URL}/create-room`, {
        method: 'POST',
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data?.error || 'Failed to create room.');
      }

      // Join the room URL returned by the backend.
      await callFrameRef.current.join({ url: data.roomUrl });
      setIsJoined(true);
      setRoomName(data.roomName || '');
    } catch (err) {
      setError(err.message || 'Unable to start the call.');
    } finally {
      setIsStarting(false);
    }
  };

  const handleOpenChat = () => {
    if (!callFrameRef.current || !isJoined) {
      return;
    }

    // Open Daily Prebuilt's built-in chat sidebar.
    callFrameRef.current.setSidebarView('chat');
  };

  return (
    <main
      style={{
        width: '100%',
        minHeight: '100vh',
        padding: '32px 20px',
        boxSizing: 'border-box',
        backgroundColor: '#f7f7f7',
      }}
    >
      <div
        style={{
          maxWidth: '960px',
          margin: '0 auto',
          display: 'grid',
          gap: '20px',
        }}
      >
        <div
          style={{
            backgroundColor: '#ffffff',
            border: '1px solid #dddddd',
            borderRadius: '12px',
            padding: '24px',
            textAlign: 'left',
          }}
        >
          <h1 style={{ margin: '0 0 12px', fontSize: '32px' }}>
            Daily Video Call Demo
          </h1>
          <p style={{ margin: '0 0 16px', color: '#444444' }}>
            Click the button below to create a Daily room from the backend and
            join it with Daily Prebuilt.
          </p>

          <button
            onClick={handleStartCall}
            disabled={isStarting}
            style={{
              border: '0',
              borderRadius: '8px',
              padding: '12px 18px',
              backgroundColor: isStarting ? '#999999' : '#111111',
              color: '#ffffff',
              cursor: isStarting ? 'not-allowed' : 'pointer',
              fontSize: '16px',
            }}
          >
            {isStarting ? 'Starting...' : 'Start Call'}
          </button>

          <button
            onClick={handleOpenChat}
            disabled={!isJoined}
            style={{
              marginLeft: '12px',
              border: '1px solid #111111',
              borderRadius: '8px',
              padding: '12px 18px',
              backgroundColor: isJoined ? '#ffffff' : '#e5e5e5',
              color: '#111111',
              cursor: isJoined ? 'pointer' : 'not-allowed',
              fontSize: '16px',
            }}
          >
            Open Chat
          </button>

          {roomName ? (
            <p style={{ margin: '14px 0 0', color: '#1f6f3e' }}>
              Joined room: {roomName}
            </p>
          ) : null}

          {error ? (
            <p style={{ margin: '14px 0 0', color: '#b42318' }}>{error}</p>
          ) : null}
        </div>

        <div
          ref={containerRef}
          style={{
            width: '100%',
            minHeight: '700px',
            backgroundColor: '#ffffff',
            border: '1px solid #dddddd',
            borderRadius: '12px',
            overflow: 'hidden',
          }}
        />
      </div>
    </main>
  );
}

export default App;
