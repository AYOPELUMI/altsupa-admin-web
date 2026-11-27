import React from 'react'
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card'
import { UserProfile } from '@/store/auth'
import { Badge } from '@/components/ui/badge'
import { dateFormatter } from '@/lib/utils'
import { AlertCircle, CalendarDays, Home } from 'lucide-react'


interface AccommodationsTabProps {
    user: UserProfile
    hasAccommodations: boolean
}

const AccommodationsTab: React.FC<AccommodationsTabProps> = ({
    user,
    hasAccommodations
}) => {
    // Safely get accommodations array
    const accommodations = user?.kycDetails?.accommodations || []

    return (
        <Card>
            <CardHeader>
                <CardTitle>Accommodation History</CardTitle>
                <CardDescription>
                    Current and past accommodations
                </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
                {/* KYC Verification Check */}
                {!user.isKycCompleted ? (
                    <div className="text-center py-8">
                        <AlertCircle className="h-12 w-12 mx-auto text-amber-500 mb-4" />
                        <p className="text-muted-foreground">
                            Accommodation information will be available after KYC verification
                        </p>
                    </div>
                ) :
                    /* No Accommodations Check */
                    !hasAccommodations || accommodations.length === 0 ? (
                        <div className="text-center py-8">
                            <Home className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                            <p className="text-muted-foreground">No accommodation information provided</p>
                        </div>
                    ) :
                        /* Accommodations List */
                        accommodations.map((accommodation) => {
                            const locationParts = [
                                accommodation.city,
                                accommodation.state,
                                accommodation.postalCode
                            ].filter(Boolean)

                            const locationText = locationParts.length > 0
                                ? locationParts.join(', ')
                                : 'Location not specified'

                            return (
                                <Card
                                    key={accommodation.id}
                                    className={accommodation.isCurrentAccommodation ? 'border-primary border-2' : ''}
                                >
                                    <CardContent className="pt-6">
                                        <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                                            <div className="space-y-2 flex-1">
                                                {/* Header with address and badges */}
                                                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                                                    <h4 className="font-semibold flex items-center gap-2">
                                                        {accommodation.address || 'No address provided'}
                                                        {accommodation.isCurrentAccommodation && (
                                                            <Badge
                                                                variant="secondary"
                                                                className="bg-blue-100 text-blue-800 hover:bg-blue-100"
                                                            >
                                                                Current
                                                            </Badge>
                                                        )}
                                                    </h4>
                                                    <Badge variant="outline">
                                                        {accommodation.accommodationType}
                                                    </Badge>
                                                </div>

                                                {/* Location */}
                                                <p className="text-sm text-muted-foreground">
                                                    {locationText}
                                                </p>

                                                {/* Dates */}
                                                <div className="flex flex-wrap items-center gap-4 text-sm">
                                                    <span className="flex items-center gap-1">
                                                        <CalendarDays className="h-4 w-4 shrink-0" />
                                                        From: {dateFormatter(accommodation.startDate)}
                                                    </span>
                                                    {accommodation.endDate && (
                                                        <span className="flex items-center gap-1">
                                                            <CalendarDays className="h-4 w-4 shrink-0" />
                                                            To: {dateFormatter(accommodation.endDate)}
                                                        </span>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    </CardContent>
                                </Card>
                            )
                        })}
            </CardContent>
        </Card>
    )
}

export default AccommodationsTab