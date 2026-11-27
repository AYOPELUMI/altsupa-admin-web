'use client';

import { useState, useMemo } from 'react';
import dynamic from 'next/dynamic';

const RepaymentScheduler = dynamic(() => import('../../../../../components/RepaymentScheduler'), { ssr: false });
const RepaymentCalendar = dynamic(() => import('../../../../../components/RepaymentCalendar'), { ssr: false });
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
import LoanApplicationTable from '../../LoanApplicationTable';
import { useParams, usePathname, useSearchParams } from 'next/navigation';

// Mock data for loan requests
const mockLoanRequests = [
    {
        id: 'LR-2024-001',
        applicantName: 'John Doe',
        applicantEmail: 'john.doe@email.com',
        loanType: 'Personal Loan',
        amount: 50000,
        status: 'pending',
        submittedDate: '2024-01-15',
        lastUpdated: '2024-01-16',
        priority: 'high',
        creditScore: 720,
        assignedTo: 'Sarah Johnson'
    },
    {
        id: 'LR-2024-002',
        applicantName: 'Jane Smith',
        applicantEmail: 'jane.smith@email.com',
        loanType: 'Business Loan',
        amount: 150000,
        status: 'approved',
        submittedDate: '2024-01-14',
        lastUpdated: '2024-01-18',
        priority: 'medium',
        creditScore: 780,
        assignedTo: 'Michael Brown'
    },
    {
        id: 'LR-2024-003',
        applicantName: 'Robert Wilson',
        applicantEmail: 'robert.wilson@email.com',
        loanType: 'Auto Loan',
        amount: 35000,
        status: 'under_review',
        submittedDate: '2024-01-13',
        lastUpdated: '2024-01-17',
        priority: 'low',
        creditScore: 650,
        assignedTo: 'Emily Davis'
    },
    {
        id: 'LR-2024-004',
        applicantName: 'Maria Garcia',
        applicantEmail: 'maria.garcia@email.com',
        loanType: 'Home Loan',
        amount: 450000,
        status: 'rejected',
        submittedDate: '2024-01-12',
        lastUpdated: '2024-01-19',
        priority: 'high',
        creditScore: 580,
        assignedTo: 'David Miller'
    },
    {
        id: 'LR-2024-005',
        applicantName: 'James Johnson',
        applicantEmail: 'james.johnson@email.com',
        loanType: 'Personal Loan',
        amount: 25000,
        status: 'documentation_required',
        submittedDate: '2024-01-11',
        lastUpdated: '2024-01-20',
        priority: 'medium',
        creditScore: 695,
        assignedTo: 'Sarah Johnson'
    },
    // Add more mock data...
    ...Array.from({ length: 45 }, (_, i) => ({
        id: `LR-2024-${String(i + 6).padStart(3, '0')}`,
        applicantName: `Applicant ${i + 6}`,
        applicantEmail: `applicant${i + 6}@email.com`,
        loanType: ['Personal Loan', 'Business Loan', 'Auto Loan', 'Home Loan'][i % 4],
        amount: Math.floor(Math.random() * 500000) + 10000,
        status: ['pending', 'approved', 'rejected', 'under_review', 'documentation_required'][i % 5],
        submittedDate: new Date(2024, 0, Math.floor(Math.random() * 30) + 1).toISOString().split('T')[0],
        lastUpdated: new Date(2024, 0, Math.floor(Math.random() * 30) + 1).toISOString().split('T')[0],
        priority: ['high', 'medium', 'low'][i % 3],
        creditScore: Math.floor(Math.random() * 300) + 500,
        assignedTo: ['Sarah Johnson', 'Michael Brown', 'Emily Davis', 'David Miller'][i % 4]
    }))
];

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
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');
    const [loanTypeFilter, setLoanTypeFilter] = useState('all');
    const [priorityFilter, setPriorityFilter] = useState('all');
    const [currentPage, setCurrentPage] = useState(1);
    const [itemsPerPage, setItemsPerPage] = useState(10);
    const [sortField, setSortField] = useState('submittedDate');
    const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc');
    const [showSchedulerFor, setShowSchedulerFor] = useState<string | null>(null);
    const [showCalendar, setShowCalendar] = useState(false);

    // Filter and search logic
    const filteredRequests = useMemo(() => {
        return mockLoanRequests.filter(request => {
            const matchesSearch =
                request.applicantName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                request.applicantEmail.toLowerCase().includes(searchTerm.toLowerCase()) ||
                request.id.toLowerCase().includes(searchTerm.toLowerCase());

            const matchesStatus = statusFilter === 'all' || request.status === statusFilter;
            const matchesLoanType = loanTypeFilter === 'all' || request.loanType === loanTypeFilter;
            const matchesPriority = priorityFilter === 'all' || request.priority === priorityFilter;

            return matchesSearch && matchesStatus && matchesLoanType && matchesPriority;
        });
    }, [searchTerm, statusFilter, loanTypeFilter, priorityFilter]);

    // Sort logic
    const sortedRequests = useMemo(() => {
        return [...filteredRequests].sort((a, b) => {
            let aValue = a[sortField as keyof typeof a];
            let bValue = b[sortField as keyof typeof b];

            if (typeof aValue === 'string') {
                aValue = aValue.toLowerCase();
                bValue = (bValue as string).toLowerCase();
            }

            if (sortDirection === 'asc') {
                return aValue < bValue ? -1 : aValue > bValue ? 1 : 0;
            } else {
                return aValue > bValue ? -1 : aValue < bValue ? 1 : 0;
            }
        });
    }, [filteredRequests, sortField, sortDirection]);

    // Pagination
    const totalPages = Math.ceil(sortedRequests.length / itemsPerPage);
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    const currentRequests = sortedRequests.slice(startIndex, endIndex);

    const handleSort = (field: string) => {
        if (field === sortField) {
            setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
        } else {
            setSortField(field);
            setSortDirection('asc');
        }
    };

    const handleStatusChange = async (requestId: string, newStatus: string) => {
        // Mock API call - in real implementation, this would call the backend
        //console.log(`Changing status of ${requestId} to ${newStatus}`);
        // You would update the local state or refetch data here
    };

    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD'
        }).format(amount);
    };

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
    };

    const activeLoan = mockLoanRequests.find(l => l.id === showSchedulerFor) || null;


    const searchParams = useSearchParams()
    const id = searchParams?.get("channelId")
    const pathName = usePathname()
    const params = useParams<{ channelName: string }>()
    const channelName = decodeURIComponent(params?.channelName ?? "") ?? ''

    return (
        <div className="p-6 space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900 capitalize">{channelName} Facility Requests</h1>
                    <p className="text-gray-600">Manage and review {channelName} facility applications</p>
                </div>
                {/* <div className="flex items-center gap-3">
                    <button className="flex items-center gap-2 px-4 py-2 text-gray-600 bg-white border border-gray-300 rounded-lg hover:bg-gray-50">
                        <Download size={16} />
                        Export
                    </button>
                    <button className="flex items-center gap-2 px-4 py-2 text-white bg-blue-600 rounded-lg hover:bg-blue-700">
                        <RefreshCw size={16} />
                        Refresh
                    </button>
                    <button onClick={() => setShowCalendar(true)} className="flex items-center gap-2 px-4 py-2 text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50">
                        <Clock size={16} />
                        Calendar
                    </button>
                </div> */}
            </div>

            <LoanApplicationTable id={channelName?.trim().replace(/\s+/g, "-") ?? ""} />

            {/* 
            {showSchedulerFor && activeLoan && (
                <RepaymentScheduler loanId={activeLoan.id} amount={activeLoan.amount} tenureMonths={12} onClose={() => setShowSchedulerFor(null)} />
            )}

            {showCalendar && (
                <RepaymentCalendar onClose={() => {
                    setShowCalendar(false)
                }} onView={(r) => alert(`Repayment: ${r.loanId} ${r.date} ${r.amount}`)} />
            )} */}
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