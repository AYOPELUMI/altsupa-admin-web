'use client';

import { useState, useMemo } from 'react';
import dynamic from 'next/dynamic';

const RepaymentScheduler = dynamic(() => import('../../../components/RepaymentScheduler'), { ssr: false });
const RepaymentCalendar = dynamic(() => import('../../../components/RepaymentCalendar'), { ssr: false });
import {
  Search,
  Filter,
  MoreHorizontal,
  Eye,
  CheckCircle,
  XCircle,
  Clock,
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
  Download,
  RefreshCw
} from 'lucide-react';
import Link from 'next/link';
import LoanApplicationTable from './LoanApplicationTable';



const statusColors = {
  pending: 'bg-yellow-100 text-yellow-800',
  approved: 'bg-green-100 text-green-800',
  rejected: 'bg-red-100 text-red-800',
  under_review: 'bg-blue-100 text-blue-800',
  documentation_required: 'bg-orange-100 text-orange-800'
};

const statusIcons = {
  pending: Clock,
  approved: CheckCircle,
  rejected: XCircle,
  under_review: AlertTriangle,
  documentation_required: RefreshCw
};

const priorityColors = {
  high: 'text-red-600',
  medium: 'text-yellow-600',
  low: 'text-green-600'
};

export default function LoanRequestsPage() {

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Facility Requests</h1>
          <p className="text-gray-600">Manage and review all facility applications</p>
        </div>

      </div>

      <LoanApplicationTable />



    </div>
  );
}


//  <div className="absolute right-0 top-full mt-1 w-48 bg-white border border-gray-200 rounded-md shadow-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-10">
//                           <div className="py-1">
//                             <button
//                               onClick={() => handleStatusChange(request.id, 'approved')}
//                               className="block w-full text-left px-4 py-2 text-sm text-green-700 hover:bg-green-50"
//                             >
//                               Approve
//                             </button>
//                             <button
//                               onClick={() => handleStatusChange(request.id, 'rejected')}
//                               className="block w-full text-left px-4 py-2 text-sm text-red-700 hover:bg-red-50"
//                             >
//                               Reject
//                             </button>
//                             <button
//                               onClick={() => handleStatusChange(request.id, 'under_review')}
//                               className="block w-full text-left px-4 py-2 text-sm text-blue-700 hover:bg-blue-50"
//                             >
//                               Move to Review
//                             </button>
//                             <button
//                               onClick={() => handleStatusChange(request.id, 'documentation_required')}
//                               className="block w-full text-left px-4 py-2 text-sm text-orange-700 hover:bg-orange-50"
//                             >
//                               Request Documents
//                             </button>
//                           </div>
//                           <div className="py-1 border-t">
//                             <button
//                               onClick={() => setShowSchedulerFor(request.id)}
//                               className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
//                             >
//                               Repayment Schedule
//                             </button>
//                           </div>
//                         </div>