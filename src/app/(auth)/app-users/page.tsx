'use client';

import { useState, useMemo } from 'react';
import {
  Search,
  Filter,
  MoreHorizontal,
  Eye,
  UserCheck,
  UserX,
  Smartphone,
  ChevronLeft,
  ChevronRight,
  Download,
  RefreshCw,
  User,
  Mail,
  Phone,
  MapPin,
  Calendar,
  Shield,
  CreditCard,
  Clock
} from 'lucide-react';
import Link from 'next/link';
import AppUsers from './AppUser';
import { UserProvider } from '../user-management/users/context/userContextProvider';

// Mock data for app users
const mockAppUsers = [
  {
    id: 'USR-001',
    name: 'Alice Johnson',
    email: 'alice.johnson@email.com',
    phone: '+1 (555) 123-4567',
    address: '123 Main St, New York, NY 10001',
    status: 'verified',
    registrationDate: '2024-01-10',
    lastLogin: '2024-01-20',
    kycStatus: 'completed',
    creditScore: 750,
    totalLoans: 2,
    activeLoans: 1,
    deviceInfo: 'iPhone 14 Pro',
    appVersion: '2.1.0',
    location: 'New York, NY'
  },
  {
    id: 'USR-002',
    name: 'Bob Smith',
    email: 'bob.smith@email.com',
    phone: '+1 (555) 987-6543',
    address: '456 Oak Ave, Los Angeles, CA 90210',
    status: 'pending',
    registrationDate: '2024-01-15',
    lastLogin: '2024-01-19',
    kycStatus: 'pending',
    creditScore: 680,
    totalLoans: 0,
    activeLoans: 0,
    deviceInfo: 'Samsung Galaxy S23',
    appVersion: '2.1.0',
    location: 'Los Angeles, CA'
  },
  {
    id: 'USR-003',
    name: 'Carol Davis',
    email: 'carol.davis@email.com',
    phone: '+1 (555) 456-7890',
    address: '789 Pine Rd, Chicago, IL 60601',
    status: 'suspended',
    registrationDate: '2023-12-20',
    lastLogin: '2024-01-18',
    kycStatus: 'completed',
    creditScore: 620,
    totalLoans: 3,
    activeLoans: 0,
    deviceInfo: 'iPhone 13',
    appVersion: '2.0.5',
    location: 'Chicago, IL'
  },
  {
    id: 'USR-004',
    name: 'David Wilson',
    email: 'david.wilson@email.com',
    phone: '+1 (555) 321-0987',
    address: '321 Elm St, Miami, FL 33101',
    status: 'verified',
    registrationDate: '2024-01-05',
    lastLogin: '2024-01-21',
    kycStatus: 'completed',
    creditScore: 720,
    totalLoans: 1,
    activeLoans: 1,
    deviceInfo: 'Google Pixel 8',
    appVersion: '2.1.0',
    location: 'Miami, FL'
  },
  {
    id: 'USR-005',
    name: 'Eva Brown',
    email: 'eva.brown@email.com',
    phone: '+1 (555) 654-3210',
    address: '654 Maple Dr, Boston, MA 02101',
    status: 'pending',
    registrationDate: '2024-01-18',
    lastLogin: '2024-01-20',
    kycStatus: 'documents_required',
    creditScore: 0,
    totalLoans: 0,
    activeLoans: 0,
    deviceInfo: 'iPhone 15',
    appVersion: '2.1.0',
    location: 'Boston, MA'
  },
  // Add more mock data...
  ...Array.from({ length: 45 }, (_, i) => ({
    id: `USR-${String(i + 6).padStart(3, '0')}`,
    name: `User ${i + 6}`,
    email: `user${i + 6}@email.com`,
    phone: `+1 (555) ${Math.floor(Math.random() * 900) + 100}-${Math.floor(Math.random() * 9000) + 1000}`,
    address: `${Math.floor(Math.random() * 999) + 1} Street ${i + 6}, City, ST ${Math.floor(Math.random() * 90000) + 10000}`,
    status: ['verified', 'pending', 'suspended'][i % 3],
    registrationDate: new Date(2024, 0, Math.floor(Math.random() * 21) + 1).toISOString().split('T')[0],
    lastLogin: new Date(2024, 0, Math.floor(Math.random() * 21) + 1).toISOString().split('T')[0],
    kycStatus: ['completed', 'pending', 'documents_required'][i % 3],
    creditScore: Math.floor(Math.random() * 300) + 500,
    totalLoans: Math.floor(Math.random() * 5),
    activeLoans: Math.floor(Math.random() * 3),
    deviceInfo: ['iPhone 14 Pro', 'Samsung Galaxy S23', 'Google Pixel 8', 'iPhone 13'][i % 4],
    appVersion: ['2.1.0', '2.0.5', '1.9.8'][i % 3],
    location: ['New York, NY', 'Los Angeles, CA', 'Chicago, IL', 'Miami, FL', 'Boston, MA'][i % 5]
  }))
];

const statusColors = {
  verified: 'bg-green-100 text-green-800',
  pending: 'bg-yellow-100 text-yellow-800',
  suspended: 'bg-red-100 text-red-800'
};

const kycStatusColors = {
  completed: 'bg-green-100 text-green-800',
  pending: 'bg-yellow-100 text-yellow-800',
  documents_required: 'bg-orange-100 text-orange-800'
};

export default function AppUsersPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [kycFilter, setKycFilter] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [sortField, setSortField] = useState('registrationDate');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc');

  // Filter and search logic
  const filteredUsers = useMemo(() => {
    return mockAppUsers.filter(user => {
      const matchesSearch =
        user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.phone.includes(searchTerm);

      const matchesStatus = statusFilter === 'all' || user.status === statusFilter;
      const matchesKyc = kycFilter === 'all' || user.kycStatus === kycFilter;

      return matchesSearch && matchesStatus && matchesKyc;
    });
  }, [searchTerm, statusFilter, kycFilter]);

  // Sort logic
  const sortedUsers = useMemo(() => {
    return [...filteredUsers].sort((a, b) => {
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
  }, [filteredUsers, sortField, sortDirection]);

  // Pagination
  const totalPages = Math.ceil(sortedUsers.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentUsers = sortedUsers.slice(startIndex, endIndex);

  const handleSort = (field: string) => {
    if (field === sortField) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };

  const handleStatusChange = async (userId: string, newStatus: string) => {
    // Mock API call
    //console.log(`Changing status of ${userId} to ${newStatus}`);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  return (
    <UserProvider>

      <div className="p-6 space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">App Users</h1>
            <p className="text-gray-600">Manage mobile application users</p>
          </div>
          {/* <div className="flex items-center gap-3">
            <button className="flex items-center gap-2 px-4 py-2 text-gray-600 bg-white border border-gray-300 rounded-lg hover:bg-gray-50">
              <Download size={16} />
              Export
            </button>
            <button className="flex items-center gap-2 px-4 py-2 text-gray-600 bg-white border border-gray-300 rounded-lg hover:bg-gray-50">
              <RefreshCw size={16} />
              Refresh
            </button>
          </div> */}
        </div>

        {/* Stats Cards */}
        {/* <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="bg-white p-4 rounded-lg border border-gray-200">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-green-100 rounded-lg">
                <UserCheck size={20} className="text-green-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Verified Users</p>
                <p className="text-xl font-bold text-gray-900">
                  {mockAppUsers.filter(u => u.status === 'verified').length}
                </p>
              </div>
            </div>
          </div>
          <div className="bg-white p-4 rounded-lg border border-gray-200">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-yellow-100 rounded-lg">
                <Clock size={20} className="text-yellow-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Pending Verification</p>
                <p className="text-xl font-bold text-gray-900">
                  {mockAppUsers.filter(u => u.status === 'pending').length}
                </p>
              </div>
            </div>
          </div>
          <div className="bg-white p-4 rounded-lg border border-gray-200">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-red-100 rounded-lg">
                <UserX size={20} className="text-red-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Suspended Users</p>
                <p className="text-xl font-bold text-gray-900">
                  {mockAppUsers.filter(u => u.status === 'suspended').length}
                </p>
              </div>
            </div>
          </div>
          <div className="bg-white p-4 rounded-lg border border-gray-200">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-100 rounded-lg">
                <CreditCard size={20} className="text-blue-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Active Loans</p>
                <p className="text-xl font-bold text-gray-900">
                  {mockAppUsers.reduce((sum, u) => sum + u.activeLoans, 0)}
                </p>
              </div>
            </div>
          </div>
        </div> */}

        <AppUsers />

      </div>
    </UserProvider>
  );
}
