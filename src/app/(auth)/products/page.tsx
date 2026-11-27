'use client';

import { useState, useMemo } from 'react';
import {
  Search,
  Plus,
  Package,
  Eye,
  Edit,
  Settings,
  Filter,
  ChevronLeft,
  ChevronRight,
  MoreHorizontal,
  ShoppingCart,
  CreditCard,
  Building,
  CheckCircle,
  XCircle,
  AlertCircle,
  ThumbsDown
} from 'lucide-react';
import { useParams } from 'next/navigation';
import { useProductContext } from './context/productContext';
import ProductTable from './ProductTable';
import { useGetProductStatsApi } from './api/get-product-stats';



export default function ProductsPage() {

  const params = useParams()
  const id = params?.["channelId"] as string
  // Filter and search logic
  const productStats = useGetProductStatsApi(id ?? "")
  const data = productStats?.data;

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">All Products</h1>
          <p className="text-gray-600">View all Products</p>
        </div>

      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-6">
        <div className="bg-white p-6 rounded-lg border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Products</p>
              <p className="text-2xl font-bold text-gray-900">{data?.totalProduct}</p>
            </div>
            <Package className="h-8 w-8 text-blue-600" />
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Active</p>
              <p className="text-2xl font-bold text-green-600">{data?.activeProduct}</p>
            </div>
            <CheckCircle className="h-8 w-8 text-green-600" />
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Inactive</p>
              <p className="text-2xl font-bold text-red-600">{data?.inactiveProduct}</p>
            </div>
            <XCircle className="h-8 w-8 text-red-600" />
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Draft</p>
              <p className="text-2xl font-bold text-yellow-600">{data?.draftProduct}</p>
            </div>
            <AlertCircle className="h-8 w-8 text-yellow-600" />
          </div>
        </div>
        <div className="bg-white p-6 rounded-lg border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Rejected</p>
              <p className="text-2xl font-bold text-rose-600">{data?.rejectedProduct || 0}</p>
            </div>
            <ThumbsDown className="h-8 w-8 text-rose-600" />
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Approved</p>
              <p className="text-2xl font-bold text-purple-600">{data?.apporvedProduct}</p>
            </div>
            <ShoppingCart className="h-8 w-8 text-purple-600" />
          </div>
        </div>
      </div>

      {/* Products Table */}
      <ProductTable id={id ?? "all"} />
    </div>
  );
}
