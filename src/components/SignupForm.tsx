"use client";

import React, { useState } from 'react';
import { CountryCodeSelect } from '@/components/form fields/FormFieldCountryCode';

export default function SignupForm({ onSigned }: { onSigned?: () => void }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phoneCountryCode, setPhoneCountryCode] = useState('+234');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!name || !email || !password) {
      setError('Please fill required fields');
      return;
    }
    if (password !== confirm) {
      setError('Passwords do not match');
      return;
    }
    setLoading(true);
    // Mock signup: no backend call for now
    setTimeout(() => {
      setLoading(false);
      if (onSigned) onSigned();
    }, 800);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="text-sm text-gray-600">Full name</label>
        <input value={name} onChange={(e) => setName(e.target.value)} className="w-full mt-1 p-2 border rounded" required />
      </div>

      <div>
        <label className="text-sm text-gray-600">Email</label>
        <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full mt-1 p-2 border rounded" required />
      </div>

      <div>
        <label className="text-sm text-gray-600 block mb-1">Phone</label>
        <div className="grid grid-cols-3 gap-2">
          <CountryCodeSelect
            value={phoneCountryCode}
            onChange={setPhoneCountryCode}
            label=""
          />
          <div className="col-span-2">
            <input
              type="tel"
              value={phoneNumber}
              onChange={(e) => setPhoneNumber(e.target.value)}
              placeholder="Enter phone number"
              className="w-full p-2 border rounded"
            />
          </div>
        </div>
      </div>

      <div>
        <label className="text-sm text-gray-600">Password</label>
        <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} className="w-full mt-1 p-2 border rounded" required />
      </div>

      <div>
        <label className="text-sm text-gray-600">Confirm Password</label>
        <input type="password" value={confirm} onChange={(e) => setConfirm(e.target.value)} className="w-full mt-1 p-2 border rounded" required />
      </div>

      {error && <div className="text-red-500">{error}</div>}

      <div>
        <button type="submit" disabled={loading} className="w-full bg-amber-500 text-black py-2 rounded font-medium">
          {loading ? 'Creating account...' : 'Create account'}
        </button>
      </div>
    </form>
  );
}
