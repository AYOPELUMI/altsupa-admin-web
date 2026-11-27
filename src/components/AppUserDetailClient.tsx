"use client";

import React from 'react';
import mockAppUsers from '@/lib/mockAppUsers';
import { Mail, Phone, MapPin, Calendar, Shield, User } from 'lucide-react';
import Link from 'next/link';

type AppUser = {
  id: string;
  name: string;
  email: string;
  phone: string;
  address: string;
  status: string;
  registrationDate: string;
  lastLogin: string;
  kycStatus: string;
  creditScore: number;
  totalLoans?: number;
  activeLoans?: number;
  deviceInfo?: string;
  appVersion?: string;
  location?: string;
};

export default function AppUserDetailClient({ id }: { id: string }) {
  const fallback: AppUser = {
    id,
    name: 'Unknown User',
    email: '',
    phone: '',
    address: '',
    status: 'unknown',
    registrationDate: '',
    lastLogin: '',
    kycStatus: 'unknown',
    creditScore: 0,
    totalLoans: 0,
    activeLoans: 0,
    deviceInfo: '',
    appVersion: '',
    location: ''
  };

  const user: AppUser = (mockAppUsers.find((u) => u.id === id) as AppUser) ?? fallback;

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/app-users" className="flex items-center gap-2 text-sm text-gray-600">Back</Link>
        <h1 className="text-2xl font-bold">User: {user.id}</h1>
      </div>

      <div className="bg-white rounded shadow p-6">
        <div className="flex items-center gap-6">
          <div className="w-20 h-20 bg-blue-100 rounded-full flex items-center justify-center">
            <User size={28} className="text-blue-600" />
          </div>
          <div>
            <h2 className="text-xl font-semibold">{user.name}</h2>
            <p className="text-sm text-gray-500">{user.location}</p>
            <div className="mt-3 flex gap-3">
              <span className="inline-flex items-center gap-2 px-3 py-1 bg-green-100 text-green-800 rounded">{user.status}</span>
              <span className="inline-flex items-center gap-2 px-3 py-1 bg-gray-100 text-gray-800 rounded">KYC: {user.kycStatus}</span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-sm text-gray-600"><Mail size={14} /> {user.email}</div>
            <div className="flex items-center gap-2 text-sm text-gray-600"><Phone size={14} /> {user.phone}</div>
            <div className="flex items-center gap-2 text-sm text-gray-600"><MapPin size={14} /> {user.address}</div>
          </div>
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-sm text-gray-600"><Calendar size={14} /> Registered: {user.registrationDate}</div>
            <div className="flex items-center gap-2 text-sm text-gray-600"><Calendar size={14} /> Last Login: {user.lastLogin}</div>
            <div className="flex items-center gap-2 text-sm text-gray-600"><Shield size={14} /> Credit Score: {user.creditScore ?? 'N/A'}</div>
          </div>
        </div>

        <div className="mt-6 flex gap-2">
          <button className="px-4 py-2 bg-green-600 text-white rounded">Verify</button>
          <button className="px-4 py-2 bg-red-100 text-red-700 rounded">Suspend</button>
        </div>
      </div>
    </div>
  );
}
