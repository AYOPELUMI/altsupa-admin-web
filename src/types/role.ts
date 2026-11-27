export interface Role {
    id: number | string;
    name: string;
    isActive: boolean
    description: string
    portal: "ADMIN" | "PARTNER" | "USER";
    permissions: Permission[];
    userCount: number;
    createdAt?: Date
    updatedAt?: Date
}

export interface Permission {
    id: number;
    permissionString: string;
    description: string | null;
    whoCanUse: string;
}
