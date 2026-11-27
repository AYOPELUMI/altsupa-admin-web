"use client"

import PermissionList from '@/components/permissions/ViewPermissionList'
import { useAxios } from '@/hooks/useAxios';
import { Permission } from '@/types/role';
import { groupPermissions } from '@/utils/group-permission';
import { SearchIcon } from 'lucide-react'
import React, { useEffect, useState } from 'react'

const PermissionTab = () => {
    const [permissions, setPermissions] = useState<Permission[]>([]);
    const [searchQuery, setSearchQuery] = useState("")
    const axiosInstance = useAxios();
    const getPermissions = async () => {
        const response = await axiosInstance.get("/permissions");
        setPermissions(response.data.data);
    };

    useEffect(() => {

        getPermissions();

    }, [

    ]);

    const groupedPermissions = groupPermissions(permissions);

    const filteredPermissions = Object.entries(groupedPermissions).reduce(
        (acc, [category, permissions]) => {
            const permissionSearchQuery = searchQuery;
            const filtered = permissions.filter(({ permissionString }) =>
                permissionString
                    .toLowerCase()
                    .includes(permissionSearchQuery.toLowerCase())
            );

            if (filtered.length > 0) {
                acc[category] = filtered;
            }

            return acc;
        },
        {} as typeof groupedPermissions
    );

    return (
        <>
            <div className="flex sm:flex-row flex-col items-center md:space-x-2 space-x-0 space-y-2 md:space-y-0  font-semibold text-md mb-4">
                <div
                    className={`flex items-center border rounded-md focus-within:ring-2 focus-within:ring-blue-500 w-full`}
                >
                    {/* Search Icon */}
                    <span className="pl-3 text-gray-400 mt-2">
                        <SearchIcon />
                    </span>
                    <input
                        id="searchInput"
                        type="text"
                        placeholder="Search for permission..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="px-1 py-4 w-full focus:outline-none"
                    />
                </div>
            </div>
            <PermissionList groupedPermissions={filteredPermissions} />
        </>
    )
}

export default PermissionTab