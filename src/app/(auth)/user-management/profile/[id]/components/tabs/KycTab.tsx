import React from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { UserProfile } from '@/store/auth';
import { Badge } from '@/components/ui/badge';
import { dateFormatter } from '@/lib/utils';
import { AlertCircle, Users } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Link from 'next/link';


const KycTab = ({ user, hasKycDetails, hasDependants }: { user: UserProfile, hasKycDetails: boolean, hasDependants: boolean }) => {
    return (
        <Card>
            <CardHeader>
                <CardTitle>KYC Verification</CardTitle>
                <CardDescription>
                    Know Your Customer information
                </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
                {!user.isKycCompleted ? (
                    <div className="text-center py-8 space-y-4">
                        <AlertCircle className="h-12 w-12 mx-auto text-amber-500" />
                        <div>
                            <h4 className="font-semibold text-lg mb-2">KYC Not Completed</h4>
                            <p className="text-muted-foreground">
                                This user has not completed their KYC verification process.
                            </p>
                        </div>

                        <Button>
                            <Link href={`/user-management/profile/${user?.id}/kyc`}>
                                Create KYC
                            </Link>
                        </Button>
                    </div>
                ) : !hasKycDetails ? (
                    <div className="text-center py-8">
                        <AlertCircle className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                        <p className="text-muted-foreground">
                            KYC is verified but no additional details are available.
                        </p>
                    </div>
                ) : (
                    <>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <p className="text-sm font-medium">Verification Status</p>
                                <div className="flex items-center gap-2">
                                    <Badge variant="default" className="bg-green-100 text-green-800">
                                        Verified
                                    </Badge>
                                </div>
                            </div>

                            {user.kycVerifiedAt && (
                                <div className="space-y-2">
                                    <p className="text-sm font-medium">Verified At</p>
                                    <p className="text-sm">
                                        {dateFormatter(user.kycVerifiedAt)}
                                    </p>
                                </div>
                            )}
                        </div>

                        {/* Dependants Section */}
                        {hasDependants ? (
                            <div className="space-y-4">
                                <h4 className="font-semibold flex items-center gap-2">
                                    <Users className="h-4 w-4" />
                                    Dependants
                                </h4>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    {(user.kycDetails?.dependants ?? []).map((dependant) => (
                                        <Card key={dependant.id} className="relative">
                                            {dependant.isPrimary && (
                                                <Badge className="absolute -top-2 -right-2">Next of Kin</Badge>
                                            )}
                                            <CardContent className="pt-6">
                                                <div className="space-y-3">
                                                    <div className="flex items-center justify-between">
                                                        <h5 className="font-medium">{dependant.fullName}</h5>
                                                        <Badge variant="outline">{dependant.relationShip}</Badge>
                                                    </div>
                                                    <p className="text-sm text-muted-foreground">
                                                        {dependant.phone?.countryCode || ''} {dependant.phone?.number || 'No phone'}
                                                    </p>
                                                </div>
                                            </CardContent>
                                        </Card>
                                    ))}
                                </div>
                            </div>
                        ) : (
                            <div className="text-center py-4 border rounded-lg bg-muted/20">
                                <p className="text-muted-foreground">No dependants information provided</p>
                            </div>
                        )}
                    </>
                )}
            </CardContent>
        </Card>
    )
}

export default KycTab