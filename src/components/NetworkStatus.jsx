import { useEffect, useRef, useState } from 'react';

export default function NetworkStatus() {
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [showOnlineBack, setShowOnlineBack] = useState(false);
  const onlineTimerRef = useRef(null);

  useEffect(() => {
    const handleOnline = () => {
      if (onlineTimerRef.current) {
        clearTimeout(onlineTimerRef.current);
      }
      setIsOnline(true);
      setShowOnlineBack(true);
      onlineTimerRef.current = setTimeout(() => setShowOnlineBack(false), 2500);
    };

    const handleOffline = () => {
      setShowOnlineBack(false);
      setIsOnline(false);
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      if (onlineTimerRef.current) {
        clearTimeout(onlineTimerRef.current);
      }
    };
  }, []);

  if (isOnline && !showOnlineBack) {
    return null;
  }

  return (
    <div className={`network-banner ${isOnline ? 'network-banner--online' : 'network-banner--offline'}`} role="status" aria-live="polite">
      {isOnline ? 'Connection restored.' : 'You are offline. Some actions may fail until you reconnect.'}
    </div>
  );
}
