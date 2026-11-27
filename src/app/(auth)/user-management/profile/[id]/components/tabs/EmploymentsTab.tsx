import React from 'react'
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card'
import { AlertCircle, Briefcase, CalendarDays } from 'lucide-react'
import { UserProfile } from '@/store/auth'
import { Badge } from '@/components/ui/badge'
import { dateFormatter } from '@/lib/utils'



const EmploymentsTab = ({ user, hasEmployments }: { user: UserProfile, hasEmployments: boolean }) => {
    return (
        <Card>
            <CardHeader>
                <CardTitle>Employment History</CardTitle>
                <CardDescription>
                    Current and past employment records
                </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
                {!user.isKycCompleted ? (
                    <div className="text-center py-8">
                        <AlertCircle className="h-12 w-12 mx-auto text-amber-500 mb-4" />
                        <p className="text-muted-foreground">
                            Employment information will be available after KYC verification
                        </p>
                    </div>
                ) : !hasEmployments ? (
                    <div className="text-center py-8">
                        <Briefcase className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                        <p className="text-muted-foreground">No employment information provided</p>
                    </div>
                ) : (
                    (user?.kycDetails?.employments ?? []).map((employment) => (
                        <Card key={employment.id} className={employment.isCurrentEmployment ? 'border-primary' : ''}>
                            <CardContent className="pt-6">
                                <div className="space-y-3">
                                    <div className="flex items-start justify-between">
                                        <div>
                                            <h4 className="font-semibold">{employment.role || 'Not specified'}</h4>
                                            <p className="text-sm text-muted-foreground">{employment.companyName || 'No company name'}</p>
                                        </div>
                                        {employment.isCurrentEmployment && (
                                            <Badge variant="default" className="bg-green-100 text-green-800">
                                                Current
                                            </Badge>
                                        )}
                                    </div>
                                    {employment.companyAddress && (
                                        <p className="text-sm">{employment.companyAddress}</p>
                                    )}
                                    <div className="flex items-center gap-4 text-sm">
                                        <span className="flex items-center gap-1">
                                            <CalendarDays className="h-4 w-4" />
                                            {dateFormatter(employment.startDate)}
                                        </span>
                                        {employment.endDate && (<span className="flex items-center gap-1">
                                            <CalendarDays className="h-4 w-4" />
                                            {dateFormatter(employment.endDate)}
                                        </span>)}
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    ))
                )}
            </CardContent>
        </Card>
    )
}

export default EmploymentsTab