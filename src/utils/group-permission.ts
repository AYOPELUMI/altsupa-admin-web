import { Permission } from "@/types/role";

// Group permissions by category
export const groupPermissions = (permissions: Permission[]) => {
    return permissions?.reduce((groups, permission) => {
        const category = permission?.permissionString
            ?.split(":")[0]
            ?.split("_")[1];
        if (!groups[category]) {
            groups[category] = [];
        }
        groups[category].push(permission);
        return groups;
    }, {} as Record<string, Permission[]>);
};