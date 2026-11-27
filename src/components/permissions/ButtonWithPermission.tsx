import React from "react";
import { Button, ButtonProps } from "@/components/ui/button";
import PermissionGuard from "./permission-protected-components";


interface ExtendedButtonProps extends ButtonProps {
    requiredPermissions?: string[];
    fallback?: React.ReactNode;
}

const ButtonWithPermission = React.forwardRef<HTMLButtonElement, ExtendedButtonProps>(
    ({ requiredPermissions, fallback, children, ...props }, ref) => {
        return (
            <PermissionGuard
                requiredPermissions={requiredPermissions}
                fallback={fallback}
            >
                <Button ref={ref} {...props}>
                    {children}
                </Button>
            </PermissionGuard>
        );
    }
);

ButtonWithPermission.displayName = "ButtonWithPermission";

// Export both the original Button and the new one
export { Button, ButtonWithPermission };