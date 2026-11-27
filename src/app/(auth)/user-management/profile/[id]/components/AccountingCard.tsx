"use client"
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { dateFormatter } from '@/lib/utils';
import { UserProfile } from '@/store/auth';
import { CalendarDays, Clock } from 'lucide-react';


interface AccountInfoCardProps {
    user: UserProfile;
}

export const AccountInfoCard = ({ user }: AccountInfoCardProps) => {
    return (
        <Card>
            <CardHeader>
                <CardTitle className="text-lg">Account Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                        <p className="text-sm text-muted-foreground">User ID</p>
                        <p className="font-medium">{user.id}</p>
                    </div>
                    <div className="space-y-1">
                        <p className="text-sm text-muted-foreground">Referral Code</p>
                        <p className="font-mono">{user.referralCode || 'Not provided'}</p>
                    </div>
                    <div className="space-y-1">
                        <p className="text-sm text-muted-foreground">Date of Birth</p>
                        <p className="font-medium flex items-center gap-2">
                            <CalendarDays className="h-4 w-4" />
                            {user.dateOfBirth ? dateFormatter(user.dateOfBirth) : 'Not provided'}
                        </p>
                    </div>
                    <div className="space-y-1">
                        <p className="text-sm text-muted-foreground">Last Login</p>
                        <p className="font-medium flex items-center gap-2">
                            <Clock className="h-4 w-4" />
                            {user.lastLoginAt ? dateFormatter(user.lastLoginAt) : 'Never'}
                        </p>
                    </div>
                </div>

                <Separator />

                <div className="space-y-2">
                    <p className="text-sm text-muted-foreground">Account Created</p>
                    <p className="font-medium">
                        {user.createdAt ? dateFormatter(user.createdAt) : 'N/A'}
                    </p>
                </div>

                <div className="space-y-2">
                    <p className="text-sm text-muted-foreground">Last Updated</p>
                    <p className="font-medium">
                        {user.updatedAt ? dateFormatter(user.updatedAt) : 'N/A'}
                    </p>
                </div>
            </CardContent>
        </Card>
    );
};