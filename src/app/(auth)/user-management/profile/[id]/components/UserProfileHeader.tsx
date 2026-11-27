"use client"
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { UserProfile } from '@/store/auth';
import { Mail, Phone, Key, CheckCircle } from 'lucide-react';


interface UserProfileHeaderProps {
    user: UserProfile;
    profilePicture: string | null;
    fullName: string;
    initials: string;
    phoneNumber: string;
}

export const UserProfileHeader = ({
    user,
    profilePicture,
    fullName,
    initials,
    phoneNumber
}: UserProfileHeaderProps) => {
    return (
        <Card>
            <CardContent className="pt-6">
                <div className="flex flex-col items-center text-center space-y-4">
                    <Avatar className="h-32 w-32">
                        <AvatarImage src={profilePicture ?? ""} alt={fullName} />
                        <AvatarFallback className="text-2xl">{initials}</AvatarFallback>
                    </Avatar>

                    <div className="space-y-2">
                        <h2 className="text-2xl font-bold">{fullName}</h2>
                        <p className="text-muted-foreground flex items-center justify-center gap-2">
                            <Mail className="h-4 w-4" />
                            {user.email}
                        </p>
                        {user.phone && (
                            <p className="text-muted-foreground flex items-center justify-center gap-2">
                                <Phone className="h-4 w-4" />
                                {phoneNumber}
                            </p>
                        )}
                    </div>

                    <div className="flex flex-wrap gap-2 justify-center">
                        {user.isKycCompleted ? (
                            <Badge variant="default" className="bg-green-100 text-green-800 hover:bg-green-100">
                                <CheckCircle className="h-3 w-3 mr-1" />
                                KYC Verified
                            </Badge>
                        ) : (
                            <Badge variant="outline" className="text-amber-600 border-amber-200">
                                KYC Pending
                            </Badge>
                        )}

                        {user.emailVerified ? (
                            <Badge variant="secondary">Email Verified</Badge>
                        ) : (
                            <Badge variant="destructive_outline">Email Not Verified</Badge>
                        )}

                        {user.shouldChangePassword && (
                            <Badge variant="destructive">
                                <Key className="h-3 w-3 mr-1" />
                                Password Change Required
                            </Badge>
                        )}
                    </div>
                </div>
            </CardContent>
        </Card>
    );
};