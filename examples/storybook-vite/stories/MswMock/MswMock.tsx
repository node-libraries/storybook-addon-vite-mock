import type React from 'react';
import { useState } from 'react';
import { formatGreeting } from './formatGreeting';

export const MswMock: React.FC = () => {
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleFetch = async () => {
    setError(null);
    try {
      const response = await fetch('/api/profile');
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }
      const data = (await response.json()) as { name: string };
      setMessage(formatGreeting(data.name));
    } catch (e) {
      setMessage(null);
      setError(e instanceof Error ? e.message : 'Request failed');
    }
  };

  return (
    <section aria-label="MSW and Vite Mock integration">
      <h2>MSW + Vite Mock</h2>
      <button type="button" onClick={handleFetch}>
        Fetch Profile
      </button>
      {message && <p role="status">{message}</p>}
      {error && <p role="alert">{error}</p>}
    </section>
  );
};
