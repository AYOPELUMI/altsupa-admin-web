'use client';

import MyRequestsTable from './MyRequestsTable';

export default function MyRequestsPage() {
  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">My Requests</h1>
          <p className="text-gray-600">Facility applications you created on behalf of others</p>
        </div>
      </div>

      <MyRequestsTable />
    </div>
  );
}
