'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { Plus, Edit, Trash, Search } from 'lucide-react';
import { CategoryProvider, useCategoryContext } from './context/CategoryContextProvider';
import CategoryTable from './CategoryTable';
import { Button } from '@/components/ui/button';

type Category = {
  id: string;
  name: string;
  description?: string;
  channel?: string;
};

const DUMMY_CATEGORIES: Category[] = [
  { id: 'c1', name: 'Consumer Loans', description: 'Unsecured consumer lending', channel: 'Salary Advance' },
  { id: 'c2', name: 'Solar Home Loans', description: 'Household solar installments', channel: 'Altpower' },
  { id: 'c3', name: 'Car Financing', description: 'Altdrive vehicle loans', channel: 'Altdrive' },
  { id: 'c4', name: 'Merchant Cash', description: 'Working capital for merchants', channel: 'Wakeel Business Advance' },
  { id: 'c5', name: 'Mobile Device Financing', description: 'Phones & accessories', channel: 'Altmobile' }
];

export default function CategoriesPage() {
  const { setSelected } = useCategoryContext()





  return (
    <>
      <div className="p-6 space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">Product Categories</h1>
            <p className="text-gray-600">Manage product categories for different channels</p>
          </div>
          <div className="flex gap-2">
            <Button asChild variant={"outline"}>
              <Link href="/configuration/categories/bulk-create">
                <Plus size={16} /> Bulk Upload
              </Link>
            </Button>
            <Button asChild variant={"default"} onClick={() => {
              setSelected(null)
            }}>
              <Link href="/configuration/categories/new">
                <Plus size={16} /> New Category
              </Link>
            </Button>
          </div>
        </div>

        <CategoryTable />
      </div>
    </>
  );
}