'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { Plus, Edit, Trash, Search, Tag as TagIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import TagCategoryTable from './TagCategoryTable';
import { useRouter } from 'next/navigation';

type TagItem = { id: string; name: string; description?: string };


export default function TagsPage() {
  const router = useRouter()

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Tags</h1>
          <p className="text-gray-600">Manage product tags</p>
        </div>

        <div className="flex gap-2">
          <Button variant="outline" onClick={() => router.push("/configuration/tags/bulk-create")}>
            <Plus size={16} /> Bulk Upload
          </Button>
          <Button onClick={() => router.push("/configuration/tags/new")}>
            <Plus size={16} /> New Tag
          </Button>
        </div>
      </div>

      <div className="bg-white rounded shadow p-4">
        <TagCategoryTable />
      </div>
    </div>
  );
}
