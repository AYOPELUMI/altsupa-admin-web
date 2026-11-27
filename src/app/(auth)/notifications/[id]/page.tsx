import React from 'react';
import Link from 'next/link';
import { mockNotifications, findNotificationById } from '@/lib/mockNotifications';
import NotificationMarkReadButton from '@/components/NotificationMarkReadButton';



export default async function NotificationDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const notification = findNotificationById(id);

  if (!notification) {
    return (
      <div className="p-6">
        <h1 className="text-xl font-bold">Notification not found</h1>
        <p className="text-gray-600">The requested notification could not be located.</p>
        <Link href="/notifications" className="text-blue-600">Back to notifications</Link>
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">{notification.title}</h1>
          <p className="text-sm text-gray-500">From: {notification.sender} • {new Date(notification.timestamp).toLocaleString()}</p>
        </div>
        <div>
          <Link href="/notifications" className="text-blue-600">Back</Link>
        </div>
      </div>

      <div className="mt-6 bg-white p-6 rounded border border-gray-200">
        <p className="text-gray-800">{notification.message}</p>
        {notification.relatedId && (
          <p className="mt-4 text-sm text-gray-600">Related ID: {notification.relatedId}</p>
        )}
        <div className="mt-6">
          <NotificationMarkReadButton id={notification.id} />
        </div>
      </div>
    </div>
  );
}
