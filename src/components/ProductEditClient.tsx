"use client";

import React, { useState } from 'react';

export default function ProductEditClient({ id }: { id: string }) {
  const [name, setName] = useState(id);
  const [notes, setNotes] = useState('');

  const handleSave = () => {
    //console.log('Save product', { id, name, notes });
    alert('Saved (mock)');
  };

  return (
    <div className="p-4 bg-white rounded shadow">
      <h2 className="text-lg font-semibold mb-4">Editing product: {id}</h2>
      <div className="space-y-3">
        <div>
          <label className="block text-sm text-gray-600">Name</label>
          <input value={name} onChange={(e) => setName(e.target.value)} className="w-full mt-1 px-3 py-2 border rounded" />
        </div>
        <div>
          <label className="block text-sm text-gray-600">Notes</label>
          <textarea value={notes} onChange={(e) => setNotes(e.target.value)} className="w-full mt-1 px-3 py-2 border rounded" />
        </div>
        <div className="flex items-center gap-2">
          <button onClick={handleSave} className="px-4 py-2 bg-blue-600 text-white rounded">Save</button>
        </div>
      </div>
    </div>
  );
}
