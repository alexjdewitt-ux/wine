import { useEffect, useState } from 'react';

export function useUserId() {
  const [userId, setUserId] = useState<string>('');

  useEffect(() => {
    let id = localStorage.getItem('wine-poll-user-id');
    if (!id) {
      id = `user_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
      localStorage.setItem('wine-poll-user-id', id);
    }
    setUserId(id);
  }, []);

  return userId;
}
