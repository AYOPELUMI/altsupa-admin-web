"use client";

import { useEffect, useMemo, useState, useRef, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";

// tanstack
import { useAxios } from '@/hooks/useAxios';
import User from "./users/User";
import RoleTable from "./roles/RoleTable";
import PermissionTab from "./PermissionTab/PermissionTab";
import { UserProvider } from "./users/context/userContextProvider";
import { Button } from "@/components/ui/button";

type User = {
  id: string | number;
  firstName?: string;
  lastName?: string;
  email?: string;
  status?: string;
  createdAt?: string;
};



type Permission = {
  id: string | number;
  permissionString: string; // e.g., "READ_USER"
  description?: string | null;
};

const TABS = ["Users", "Roles", "Permissions"] as const;
type Tab = (typeof TABS)[number];



function UserManagement() {
  const axios = useAxios();

  const router = useRouter();
  const searchParams = useSearchParams();

  // ---------- tab state (synced to URL) ----------
  const initialTab = (decodeURIComponent((searchParams?.get("tab") ?? "") || "") ||
    "Users") as Tab;
  const [tab, setTab] = useState<Tab>(
    TABS.includes(initialTab) ? initialTab : "Users"
  );

  useEffect(() => {
    // keep URL in sync
    router.replace(`?tab=${encodeURIComponent(tab)}`);
  }, [tab, router]);



  const renderTab = () => {

    if (tab == "Users") {
      return <User />
    }
    if (tab == "Roles") {
      return <RoleTable />
    }
    if (tab == "Permissions") {
      return <PermissionTab />
    }
    return (
      <>
      </>
    );
  };
  // when roleModal opens, fetch permissions






  return (
    <div className="bg-white rounded-2xl p-4">


      {/* Tabs */}
      <div className="flex space-x-4 border-b mb-4">
        {TABS.map((t) => (
          <Button
            key={t}
            variant={tab == t ? "default" : "secondary"}
            className={`relative px-4 py-2 text-xs font-medium `}
            onClick={() => setTab(t)}
          >
            {t}

          </Button>
        ))}
      </div>

      {/* Table + Pagination */}
      {renderTab()}
    </div>
  );
}

export default function UserManagementPage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <UserProvider>

        <UserManagement />
      </UserProvider>
    </Suspense>
  );
}
