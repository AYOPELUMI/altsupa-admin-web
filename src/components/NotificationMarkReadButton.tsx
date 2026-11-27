'use client';

import { useState, useEffect } from 'react';

export default function NotificationMarkReadButton({ id }: { id: string }) {
  const [read, setRead] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem('notifications_read') || '[]';
      const arr: string[] = JSON.parse(raw);
      setRead(arr.includes(id));
    } catch (e) {
      // ignore
    }
  }, [id]);

  const markRead = () => {
    try {
      const key = 'notifications_read';
      const raw = localStorage.getItem(key) || '[]';
      const arr: string[] = JSON.parse(raw);
      if (!arr.includes(id)) {
        arr.push(id);
        localStorage.setItem(key, JSON.stringify(arr));
      }
      setRead(true);
    } catch (e) {
      console.error(e);
    }
  };

  if (read) {
    return (
      <button className="px-4 py-2 bg-gray-200 text-gray-700 rounded" disabled>
        Marked
      </button>
    );
  }

  return (
    <button onClick={markRead} className="px-4 py-2 bg-blue-600 text-white rounded">
      Mark as read
    </button>
  );
}
