"use client";

import useAuthStore from '@/store/auth';

export default function ProfilePage() {
  const user = useAuthStore((state) => state.user);

  if (!user) return <div className="p-4 text-red-600">No user data</div>;

  return (
    <div className="p-4 max-w-4xl mx-auto">
      <h1 className="text-2xl font-bold mb-4">Profile</h1>
      <div className="bg-white p-6 rounded shadow">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700">First Name</label>
            <p className="mt-1">{user.firstName}</p>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Last Name</label>
            <p className="mt-1">{user.lastName}</p>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Email</label>
            <p className="mt-1">{user.email}</p>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Status</label>
            <p className="mt-1">{user.status}</p>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Email Confirmed</label>
            <p className="mt-1">{user.emailVerified ? 'Yes' : 'No'}</p>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">2FA Enabled</label>
            <p className="mt-1">{user.is2FaEnabled ? 'Yes' : 'No'}</p>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Needs Password Reset</label>
            <p className="mt-1">{user.shouldChangePassword ? 'Yes' : 'No'}</p>
          </div>

        </div>
        <div className="mt-6">
          <label className="block text-sm font-medium text-gray-700">Roles</label>
          <ul className="mt-1 list-disc list-inside">
            {(user?.roles ?? []).map((role) => (
              <li key={role.id}>{role.name}</li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
