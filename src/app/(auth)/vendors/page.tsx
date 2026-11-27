"use client";

import { useState, useMemo } from "react";
import {
  Plus,
} from "lucide-react";
import Link from "next/link";
import VendorTable from "./vendorTable";
import { Button } from "@/components/ui/button";

export default function VendorsPage() {
  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Vendor Management
          </h1>
          <p className="text-gray-600">Manage Vendors</p>
        </div>
        <div className="flex items-center gap-3">

          <Button asChild>
            <Link href="/vendors/create">
              <Plus size={16} />
              Add Vendor
            </Link>
          </Button>
          <Button variant={"secondary"}>
            <Link href={"/vendors/bulk-create"}>
              Bulk Upload
            </Link>

          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      {/* <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-lg border border-gray-200">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-green-100 rounded-lg">
              <Building2 size={20} className="text-green-600" />
            </div>
            <div>
              <p className="text-sm text-gray-600">Active Vendors</p>
              <p className="text-xl font-bold text-gray-900">6</p>
            </div>
          </div>
        </div>
        <div className="bg-white p-4 rounded-lg border border-gray-200">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-yellow-100 rounded-lg">
              <Clock size={20} className="text-yellow-600" />
            </div>
            <div>
              <p className="text-sm text-gray-600">Pending Approval</p>
              <p className="text-xl font-bold text-gray-900">4</p>
            </div>
          </div>
        </div>
        <div className="bg-white p-4 rounded-lg border border-gray-200">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-red-100 rounded-lg">
              <PowerOff size={20} className="text-red-600" />
            </div>
            <div>
              <p className="text-sm text-gray-600">Inactive Vendors</p>
              <p className="text-xl font-bold text-gray-900">8</p>
            </div>
          </div>
        </div>
        <div className="bg-white p-4 rounded-lg border border-gray-200">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-100 rounded-lg">
              <Star size={20} className="text-blue-600" />
            </div>
            <div>
              <p className="text-sm text-gray-600">Avg Rating</p>
              <p className="text-xl font-bold text-gray-900">54</p>
            </div>
          </div>
        </div>
      </div> */}

      <VendorTable />
    </div>
  );
}
