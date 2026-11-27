"use client"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Shield } from 'lucide-react';
import { UserProfile } from '@/store/auth';

interface RolesTabProps {
    user: UserProfile;
}

export const RolesTab = ({ user }: RolesTabProps) => {
    return (
        <Card>
            <CardHeader>
                <CardTitle>User Roles</CardTitle>
                <CardDescription>
                    Assigned roles and permissions
                </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
                {user.roles && user.roles.length > 0 ? (
                    user.roles.map((role) => (
                        <div key={role.id} className="space-y-3">
                            <div className="flex items-center justify-between">
                                <div>
                                    <h4 className="font-semibold">{role.name}</h4>
                                    <p className="text-sm text-muted-foreground">{role.description}</p>
                                </div>
                                <Badge variant="outline">{role.permissions?.length || 0} Permissions</Badge>
                            </div>

                            {role.permissions && role.permissions.length > 0 ? (
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2">
                                    {role.permissions.map((permission) => (
                                        <Badge key={permission.id} variant="secondary" className="justify-start">
                                            <div className="text-left">
                                                <p className="font-medium">{permission.permissionString}</p>
                                                <p className="text-xs text-muted-foreground">{permission.description}</p>
                                            </div>
                                        </Badge>
                                    ))}
                                </div>
                            ) : (
                                <p className="text-sm text-muted-foreground italic">No permissions assigned</p>
                            )}
                            <Separator />
                        </div>
                    ))
                ) : (
                    <div className="text-center py-6">
                        <Shield className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                        <p className="text-muted-foreground">No roles assigned to this user</p>
                    </div>
                )}
            </CardContent>
        </Card>
    );
};