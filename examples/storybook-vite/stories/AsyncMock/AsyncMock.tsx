import type React from 'react';
import { useState } from 'react';
import { fetchUser, type User } from './fetchUser';

export const AsyncMock: React.FC<{ userId?: number }> = ({ userId = 1 }) => {
  const [user, setUser] = useState<User | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleLoad = async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await fetchUser(userId);
      setUser(result);
    } catch (e) {
      setUser(null);
      setError(e instanceof Error ? e.message : 'Unknown error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main>
      <h1>Async User Loader</h1>
      <button type="button" onClick={handleLoad} disabled={loading}>
        {loading ? 'Loading...' : 'Load User'}
      </button>
      {user && (
        <p role="status" aria-live="polite">
          User: {user.name} (#{user.id})
        </p>
      )}
      {error && <p role="alert">Error: {error}</p>}
    </main>
  );
};
