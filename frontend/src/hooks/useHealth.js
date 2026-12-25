import { useCallback, useEffect, useState } from 'react';
import { systemApi } from '../services/api';

export function useHealth(pollIntervalMs = 30000) {
  const [health, setHealth] = useState(null);
  const [status, setStatus] = useState('checking'); // 'checking' | 'online' | 'offline'
  const [error, setError] = useState(null);

  const checkHealth = useCallback(async () => {
    try {
      const data = await systemApi.getHealth();
      setHealth(data);
      setStatus(data.status === 'ok' ? 'online' : 'degraded');
      setError(null);
    } catch (err) {
      setHealth(null);
      setStatus('offline');
      setError(err instanceof Error ? err.message : 'Unable to reach API');
    }
  }, []);

  useEffect(() => {
    checkHealth();
    if (!pollIntervalMs) return undefined;
    const timer = setInterval(checkHealth, pollIntervalMs);
    return () => clearInterval(timer);
  }, [checkHealth, pollIntervalMs]);

  return { health, status, error, refresh: checkHealth };
}
