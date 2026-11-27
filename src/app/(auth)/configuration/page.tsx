'use client';

import { useState, useMemo } from 'react';
import {
  Search,
  Plus,
  Settings,
  Eye,
  Edit,
  Trash2,
  Filter,
  ChevronLeft,
  ChevronRight,
  MoreHorizontal,
  Tag,
  Folder,
  Radio,
  CheckCircle,
  XCircle,
  Clock
} from 'lucide-react';
import Link from 'next/link';
import { CategoryProvider } from './categories/context/CategoryContextProvider';

// Mock data for configuration items
const mockConfigItems = [
  // Channels
  {
    id: 'CH-001',
    name: 'Mobile App',
    type: 'channel',
    description: 'iOS and Android mobile applications',
    status: 'active',
    properties: {
      supportedPlatforms: ['iOS', 'Android'],
      maxTransactionLimit: 500000,
      features: ['Push Notifications', 'Biometric Auth', 'Offline Mode']
    },
    createdAt: '2024-01-15T10:00:00Z',
    updatedAt: '2024-01-20T14:30:00Z',
    createdBy: 'Sarah Johnson'
  },
  {
    id: 'CH-002',
    name: 'Web Portal',
    type: 'channel',
    description: 'Online web-based platform',
    status: 'active',
    properties: {
      supportedBrowsers: ['Chrome', 'Firefox', 'Safari', 'Edge'],
      maxTransactionLimit: 1000000,
      features: ['Document Upload', 'Advanced Analytics', 'Multi-language']
    },
    createdAt: '2024-01-10T08:00:00Z',
    updatedAt: '2024-01-18T16:45:00Z',
    createdBy: 'Michael Chen'
  },
  {
    id: 'CH-003',
    name: 'USSD',
    type: 'channel',
    description: 'Mobile USSD service',
    status: 'inactive',
    properties: {
      shortCode: '*555#',
      maxTransactionLimit: 50000,
      features: ['Basic Operations', 'No Internet Required']
    },
    createdAt: '2024-01-12T12:00:00Z',
    updatedAt: '2024-01-19T10:20:00Z',
    createdBy: 'David Wilson'
  },
  // Product Categories
  {
    id: 'CAT-001',
    name: 'Personal Loans',
    type: 'category',
    description: 'Individual consumer loans',
    status: 'active',
    properties: {
      maxLoanAmount: 200000,
      requiredDocuments: ['ID', 'Income Proof', 'Bank Statement'],
      riskCategory: 'Medium'
    },
    createdAt: '2024-01-08T09:00:00Z',
    updatedAt: '2024-01-16T13:15:00Z',
    createdBy: 'Lisa Anderson'
  },
  {
    id: 'CAT-002',
    name: 'Business Loans',
    type: 'category',
    description: 'Commercial and business financing',
    status: 'active',
    properties: {
      maxLoanAmount: 2000000,
      requiredDocuments: ['Business Registration', 'Financial Statements', 'Tax Returns'],
      riskCategory: 'High'
    },
    createdAt: '2024-01-05T14:00:00Z',
    updatedAt: '2024-01-17T11:30:00Z',
    createdBy: 'Michael Chen'
  },
  {
    id: 'CAT-003',
    name: 'Emergency Loans',
    type: 'category',
    description: 'Quick cash for urgent needs',
    status: 'draft',
    properties: {
      maxLoanAmount: 25000,
      requiredDocuments: ['ID', 'Phone Verification'],
      riskCategory: 'Low'
    },
    createdAt: '2024-01-20T16:00:00Z',
    updatedAt: '2024-01-21T09:45:00Z',
    createdBy: 'Sarah Johnson'
  },
  // Tags
  {
    id: 'TAG-001',
    name: 'Quick Approval',
    type: 'tag',
    description: 'Products with fast approval process',
    status: 'active',
    properties: {
      color: '#10B981',
      usage: 'Product Feature',
      associatedProducts: 12
    },
    createdAt: '2024-01-18T10:00:00Z',
    updatedAt: '2024-01-20T15:30:00Z',
    createdBy: 'Sarah Johnson'
  },
  {
    id: 'TAG-002',
    name: 'No Collateral',
    type: 'tag',
    description: 'Unsecured loan products',
    status: 'active',
    properties: {
      color: '#3B82F6',
      usage: 'Product Feature',
      associatedProducts: 8
    },
    createdAt: '2024-01-15T11:00:00Z',
    updatedAt: '2024-01-19T14:20:00Z',
    createdBy: 'David Wilson'
  },
  {
    id: 'TAG-003',
    name: 'High Risk',
    type: 'tag',
    description: 'High risk loan products',
    status: 'active',
    properties: {
      color: '#EF4444',
      usage: 'Risk Category',
      associatedProducts: 3
    },
    createdAt: '2024-01-12T09:30:00Z',
    updatedAt: '2024-01-18T16:45:00Z',
    createdBy: 'Lisa Anderson'
  },
  // Add more mock data...
  ...Array.from({ length: 15 }, (_, i) => ({
    id: `ITM-${String(i + 4).padStart(3, '0')}`,
    name: `Config Item ${i + 4}`,
    type: ['channel', 'category', 'tag'][i % 3],
    description: `Description for configuration item ${i + 4}`,
    status: ['active', 'inactive', 'draft'][i % 3],
    properties: {
      setting1: `Value ${i + 4}`,
      setting2: Math.floor(Math.random() * 1000),
      features: [`Feature ${i + 4}-1`, `Feature ${i + 4}-2`]
    },
    createdAt: new Date(2024, 0, Math.floor(Math.random() * 21) + 1).toISOString(),
    updatedAt: new Date(2024, 0, Math.floor(Math.random() * 21) + 1).toISOString(),
    createdBy: ['Sarah Johnson', 'Michael Chen', 'David Wilson', 'Lisa Anderson'][i % 4]
  }))
];

const typeColors = {
  channel: 'bg-blue-100 text-blue-800',
  category: 'bg-green-100 text-green-800',
  tag: 'bg-purple-100 text-purple-800'
};

const typeIcons = {
  channel: Radio,
  category: Folder,
  tag: Tag
};

const statusColors = {
  active: 'bg-green-100 text-green-800',
  inactive: 'bg-red-100 text-red-800',
  draft: 'bg-yellow-100 text-yellow-800'
};

const statusIcons = {
  active: CheckCircle,
  inactive: XCircle,
  draft: Clock
};

export default function ConfigurationPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(20);
  const [sortField, setSortField] = useState('name');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc');

  // Filter and search logic
  const filteredItems = useMemo(() => {
    return mockConfigItems.filter(item => {
      const matchesSearch =
        item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.description.toLowerCase().includes(searchTerm.toLowerCase());

      const matchesType = typeFilter === 'all' || item.type === typeFilter;
      const matchesStatus = statusFilter === 'all' || item.status === statusFilter;

      return matchesSearch && matchesType && matchesStatus;
    });
  }, [searchTerm, typeFilter, statusFilter]);

  // Sort logic
  const sortedItems = useMemo(() => {
    return [...filteredItems].sort((a, b) => {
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
  }, [filteredItems, sortField, sortDirection]);

  // Pagination
  const totalPages = Math.ceil(sortedItems.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentItems = sortedItems.slice(startIndex, endIndex);

  const handleSort = (field: string) => {
    if (field === sortField) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };

  const handleStatusChange = (itemId: string, newStatus: string) => {
    // Mock API call
    //console.log(`Changing item ${itemId} status to ${newStatus}`);
  };

  const handleDelete = (itemId: string) => {
    // Mock API call
    //console.log(`Deleting item ${itemId}`);
  };

  // Statistics
  const stats = {
    total: mockConfigItems.length,
    channels: mockConfigItems.filter(item => item.type === 'channel').length,
    categories: mockConfigItems.filter(item => item.type === 'category').length,
    tags: mockConfigItems.filter(item => item.type === 'tag').length,
    active: mockConfigItems.filter(item => item.status === 'active').length
  };

  return (
    <CategoryProvider>

      <div className="p-6 space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Configuration</h1>
            <p className="text-gray-600">Manage channels, categories, tags and system settings</p>
          </div>
          <div className="flex items-center gap-3">
            <Link
              href="/configuration/channels/create"
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            >
              <Plus size={16} />
              Add Channel
            </Link>
            <Link
              href="/configuration/categories/create"
              className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
            >
              <Plus size={16} />
              Add Category
            </Link>
            <Link
              href="/configuration/tags/create"
              className="flex items-center gap-2 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700"
            >
              <Plus size={16} />
              Add Tag
            </Link>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
          <div className="bg-white p-6 rounded-lg border border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Items</p>
                <p className="text-2xl font-bold text-gray-900">{stats.total}</p>
              </div>
              <Settings className="h-8 w-8 text-gray-600" />
            </div>
          </div>

          <div className="bg-white p-6 rounded-lg border border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Channels</p>
                <p className="text-2xl font-bold text-blue-600">{stats.channels}</p>
              </div>
              <Radio className="h-8 w-8 text-blue-600" />
            </div>
          </div>

          <div className="bg-white p-6 rounded-lg border border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Categories</p>
                <p className="text-2xl font-bold text-green-600">{stats.categories}</p>
              </div>
              <Folder className="h-8 w-8 text-green-600" />
            </div>
          </div>

          <div className="bg-white p-6 rounded-lg border border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Tags</p>
                <p className="text-2xl font-bold text-purple-600">{stats.tags}</p>
              </div>
              <Tag className="h-8 w-8 text-purple-600" />
            </div>
          </div>

          <div className="bg-white p-6 rounded-lg border border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Active</p>
                <p className="text-2xl font-bold text-green-600">{stats.active}</p>
              </div>
              <CheckCircle className="h-8 w-8 text-green-600" />
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white p-4 rounded-lg border border-gray-200 space-y-4">
          <div className="flex items-center gap-4 flex-wrap">
            {/* Search */}
            <div className="relative flex-1 min-w-64">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={16} />
              <input
                type="text"
                placeholder="Search configuration items..."
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>

            {/* Type Filter */}
            <select
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
            >
              <option value="all">All Types</option>
              <option value="channel">Channels</option>
              <option value="category">Categories</option>
              <option value="tag">Tags</option>
            </select>

            {/* Status Filter */}
            <select
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="all">All Status</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
              <option value="draft">Draft</option>
            </select>
          </div>

          {/* Results Summary */}
          <div className="flex items-center justify-between text-sm text-gray-600">
            <span>Showing {startIndex + 1}-{Math.min(endIndex, sortedItems.length)} of {sortedItems.length} items</span>
            <select
              className="px-2 py-1 border border-gray-300 rounded"
              value={itemsPerPage}
              onChange={(e) => {
                setItemsPerPage(Number(e.target.value));
                setCurrentPage(1);
              }}
            >
              <option value={20}>20 per page</option>
              <option value={50}>50 per page</option>
              <option value={100}>100 per page</option>
            </select>
          </div>
        </div>

        {/* Configuration Items Table */}
        <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th
                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
                    onClick={() => handleSort('name')}
                  >
                    Name
                    {sortField === 'name' && (
                      <span className="ml-1">{sortDirection === 'asc' ? '↑' : '↓'}</span>
                    )}
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Type
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Description
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Created By
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Updated
                  </th>
                  <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {currentItems.map((item) => {
                  const TypeIcon = typeIcons[item.type as keyof typeof typeIcons];
                  const StatusIcon = statusIcons[item.status as keyof typeof statusIcons];
                  return (
                    <tr key={item.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <div className="flex-shrink-0 h-10 w-10">
                            <div className={`h-10 w-10 rounded-lg ${typeColors[item.type as keyof typeof typeColors]} flex items-center justify-center`}>
                              <TypeIcon className="h-5 w-5" />
                            </div>
                          </div>
                          <div className="ml-4">
                            <div className="text-sm font-medium text-gray-900">{item.name}</div>
                            <div className="text-sm text-gray-500">{item.id}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium ${typeColors[item.type as keyof typeof typeColors]}`}>
                          <TypeIcon size={12} />
                          {item.type}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm text-gray-900 max-w-xs truncate">{item.description}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium ${statusColors[item.status as keyof typeof statusColors]}`}>
                          <StatusIcon size={12} />
                          {item.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">{item.createdBy}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">
                          {new Date(item.updatedAt).toLocaleDateString()}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-center">
                        <div className="flex items-center justify-center space-x-2">
                          <Link
                            href={`/configuration/${item.type}s/${item.id}`}
                            className="text-blue-600 hover:text-blue-900"
                            title="View Details"
                          >
                            <Eye size={16} />
                          </Link>
                          <Link
                            href={`/configuration/${item.type}s/${item.id}/edit`}
                            className="text-green-600 hover:text-green-900"
                            title="Edit"
                          >
                            <Edit size={16} />
                          </Link>
                          <div className="relative group">
                            <button className="text-gray-400 hover:text-gray-600">
                              <MoreHorizontal size={16} />
                            </button>
                            <div className="absolute right-0 top-full mt-1 w-40 bg-white border border-gray-200 rounded-md shadow-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-10">
                              <div className="py-1">
                                {item.status !== 'active' && (
                                  <button
                                    onClick={() => handleStatusChange(item.id, 'active')}
                                    className="flex items-center gap-2 w-full text-left px-3 py-2 text-sm text-green-700 hover:bg-green-50"
                                  >
                                    <CheckCircle size={14} />
                                    Activate
                                  </button>
                                )}
                                {item.status === 'active' && (
                                  <button
                                    onClick={() => handleStatusChange(item.id, 'inactive')}
                                    className="flex items-center gap-2 w-full text-left px-3 py-2 text-sm text-red-700 hover:bg-red-50"
                                  >
                                    <XCircle size={14} />
                                    Deactivate
                                  </button>
                                )}
                                <button
                                  onClick={() => handleDelete(item.id)}
                                  className="flex items-center gap-2 w-full text-left px-3 py-2 text-sm text-red-700 hover:bg-red-50"
                                >
                                  <Trash2 size={14} />
                                  Delete
                                </button>
                              </div>
                            </div>
                          </div>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Pagination */}
        <div className="flex items-center justify-between bg-white px-4 py-3 border border-gray-200 rounded-lg">
          <div className="flex items-center text-sm text-gray-700">
            <span>
              Showing <span className="font-medium">{startIndex + 1}</span> to{' '}
              <span className="font-medium">{Math.min(endIndex, sortedItems.length)}</span> of{' '}
              <span className="font-medium">{sortedItems.length}</span> results
            </span>
          </div>
          <div className="flex items-center space-x-2">
            <button
              onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
              disabled={currentPage === 1}
              className="flex items-center px-3 py-2 text-sm font-medium text-gray-500 bg-white border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <ChevronLeft size={16} />
              Previous
            </button>

            <div className="flex items-center space-x-1">
              {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                const page = i + 1;
                return (
                  <button
                    key={page}
                    onClick={() => setCurrentPage(page)}
                    className={`px-3 py-2 text-sm font-medium rounded-md ${page === currentPage
                      ? 'bg-blue-600 text-white'
                      : 'text-gray-700 bg-white border border-gray-300 hover:bg-gray-50'
                      }`}
                  >
                    {page}
                  </button>
                );
              })}
              {totalPages > 5 && <span className="px-2 text-gray-500">...</span>}
            </div>

            <button
              onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
              disabled={currentPage === totalPages}
              className="flex items-center px-3 py-2 text-sm font-medium text-gray-500 bg-white border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Next
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
      </div>
    </CategoryProvider>
  );
}
