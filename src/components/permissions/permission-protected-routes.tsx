"use client";

import { useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";
import useAuthStore from "@/store/auth";
import toast from "react-hot-toast";

// Higher-Order Component
const withPermissions = (
  WrappedComponent: React.ComponentType,
  requiredPermissions: string[]
) => {
  return function PermissionWrapper(props: any) {
    const router = useRouter();
    const pathName = usePathname();

    const { permissions: userPermissions } = useAuthStore(); // Move the hook here

    // Helper function to check for permission matches
    const hasPermissionForRoute = (permissions: string[]) => {
      return permissions?.some((permission) =>
        userPermissions?.some((userPermission) =>
          userPermission?.includes(permission)
        )
      );
    };

    useEffect(() => {
      if (!hasPermissionForRoute(requiredPermissions)) {
        // router.back();
        toast.error("You do not have permission to access this page.");
        router.back();
      }
    }, [router, pathName, userPermissions, requiredPermissions]);

    if (!hasPermissionForRoute(requiredPermissions)) {
      return null; // Optionally show loading spinner or fallback content here
    }

    return <WrappedComponent {...props} />;
  };
};

export default withPermissions;
