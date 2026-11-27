"use client"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

import { Shield, Home, Briefcase, CheckCircle, XCircle, BarChart, FileCheck, CreditCard, ShoppingCart } from 'lucide-react';

import { useGetAUserApi } from '../../users/api/gat-a-user';
import { useParams } from 'next/navigation';
import { useProfilePicture } from '../../users/api/get-profile-picture';
import { useEffect, useState } from 'react';
import { useGetUserCreditChecksApi } from '@/app/(auth)/credit-checks/api/gett-user-credit-checks';
import { useGetUserLoanApplicationsApi } from '@/app/(auth)/facility-requests/api/get-user-loan-applications';
import { RolesTab } from './components/tabs/RoleTab';
import { CreditChecksTab } from './components/tabs/CreditChecksTab';
import LoanApplicationsTab from './components/tabs/LoanApplicationsTab';
import { FinancialSummary } from './components/FinancialSummary';
import { UserProfileHeader } from './components/UserProfileHeader';
import { AccountInfoCard } from './components/AccountingCard';
import EmploymentsTab from './components/tabs/EmploymentsTab';
import AccommodationsTab from './components/tabs/AccommodationsTab';
import KycTab from './components/tabs/KycTab';
import UserDetailsSkeleton from './components/UserDetailsSkeleton';
import { Dropdown } from 'react-day-picker';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Button } from '@/components/ui/button';
import { FinancialAccountTab } from './components/tabs/FinancialAccountTab';
import CartTab from './components/tabs/CartTab';
import { useGetUserCartApi } from './self-request/api/get-user-cart';

const UserDetailsPage = () => {
    const params = useParams<{ id: string }>();
    const id = params?.id || '';
    const { data, isLoading, error } = useGetAUserApi(id);
    const { data: userCreditChecks, isLoading: isLoadingCreditChecks, refetch: reftchCreditChecks } = useGetUserCreditChecksApi({ userId: id, pageSize: 200, SortDescending: true, sortBy: "assessmentDate" })
    const { data: userLoanApplications, isLoading: isLoadingLoanApplications } = useGetUserLoanApplicationsApi({ userId: id, pageSize: 200, sortDescending: true });
    const { data: userCart, isLoading: isLoadingCart } = useGetUserCartApi(id);
    const { getProfilePicture } = useProfilePicture()
    const [userProfilePicture, setUserProfilePicture] = useState<string | null>(null)
    useEffect(() => {
        const loadProfilePicture = async () => {
            if (data?.data?.profilePicture == null) {
                return;
            }
            const profilePicture = data?.data?.profilePicture;

            const url = await getProfilePicture(profilePicture);

            // Guard against null/undefined and ensure we only pass a Blob/File to createObjectURL.
            if (!url) {
                return;
            }

            // If the returned value is a Blob/File, use it directly.
            if (url instanceof Blob) {
                setUserProfilePicture(URL.createObjectURL(url));
                return;
            }

            // Unexpected type - log and skip.
            console.warn('Unsupported profile picture type returned from getProfilePicture', url);
        };

        loadProfilePicture();
    }, [data?.data]);

    // Clean up object URLs when component unmounts
    useEffect(() => {
        return () => {
            if (userProfilePicture) {
                URL.revokeObjectURL(userProfilePicture);
            }

        };
    }, [userProfilePicture]);

    if (isLoading) {
        return <UserDetailsSkeleton />;
    }

    if (error || !data) {
        return (
            <div className="container mx-auto py-6">
                <Card>
                    <CardContent className="pt-6">
                        <div className="text-center py-12">
                            <XCircle className="h-12 w-12 mx-auto text-destructive mb-4" />
                            <h3 className="text-lg font-semibold">Error loading user details</h3>
                            <p className="text-muted-foreground mt-2">
                                {error?.message || 'Unable to load user information'}
                            </p>
                        </div>
                    </CardContent>
                </Card>
            </div>
        );
    }

    const user = data.data;
    const fullName = `${user.firstName} ${user.lastName}`;
    const initials = `${user?.firstName?.charAt(0)}${user.lastName?.charAt(0)}`.toUpperCase();
    const phoneNumber = `${user.phone?.countryCode || ''} ${user.phone?.number || ''}`;

    // Safe checks for KYC data
    const hasKycDetails = !!user.kycDetails;
    const hasDependants = hasKycDetails && (user.kycDetails?.dependants ?? []).length > 0;
    const hasAccommodations = hasKycDetails && (user.kycDetails?.accommodations ?? []).length > 0;
    const hasEmployments = hasKycDetails && (user.kycDetails?.employments ?? []).length > 0;

    // Credit checks data
    const creditChecks = userCreditChecks?.data || [];
    const hasCreditChecks = creditChecks.length > 0;
    const latestCreditCheck = hasCreditChecks ? creditChecks[0] : null;
    const totalCreditChecks = creditChecks.length;

    // Loan applications data
    const loanApplications = userLoanApplications?.data || [];
    const hasLoanApplications = loanApplications.length > 0;
    const totalLoanApplications = loanApplications.length;
    const pendingApplications = loanApplications.filter(app => app.status === 'SUBMITTED').length;
    const approvedApplications = loanApplications.filter(app => app.status === 'APPROVED').length;
    const totalRequestedAmount = loanApplications.reduce((sum, app) => sum + app.requestedAmount, 0);
    const totalApprovedAmount = loanApplications.reduce((sum, app) => sum + (app.approvedAmount || 0), 0);

    // Cart data
    const cartData = userCart;
    const hasActiveCart = (cartData?.totalQuantity ?? 0) > 0;

    return (
        <div className=" py-6 space-y-6 ">
            {/* Header Section */}
            <div className="flex flex-col md:flex-row justify-between items-start lg:items-center gap-4">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">User Details</h1>
                    <p className="text-muted-foreground">
                        View and manage user information
                    </p>
                </div>

                {/* <DropdownMenu>
                    <DropdownMenuTrigger>
                        <Button variant={"secondary"}>

                            Actions
                        </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent>
                        <DropdownMenuItem>
                            Update User Details
                        </DropdownMenuItem>
                        <DropdownMenuItem>
                            Update BVN details
                        </DropdownMenuItem>
                        <DropdownMenuItem>
                            Update Kyc Details
                        </DropdownMenuItem>
                        <DropdownMenuItem>
                            Perform Credit Check
                        </DropdownMenuItem>
                        <DropdownMenuItem>
                            Perform Self Request
                        </DropdownMenuItem>
                        <DropdownMenuItem>
                            Re-invite User
                        </DropdownMenuItem>
                        <DropdownMenuItem>
                            De-activate User
                        </DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu> */}

            </div>
            {/* Financial Summary Banner */}
            <FinancialSummary
                latestCreditCheck={latestCreditCheck}
                totalLoanApplications={totalLoanApplications}
                approvedApplications={approvedApplications}
                pendingApplications={pendingApplications}
                totalRequestedAmount={totalRequestedAmount}
                totalApprovedAmount={totalApprovedAmount}
                eligibleAmount={user?.eligibilityAmount ?? 0}
                creditScore={user?.creditScore ?? 0}

            />


            <div className="relative flex flex-col md:flex-row items-start gap-6">
                {/* Left Column - User Profile (Sticky) */}
                <div className="w-full lg:w-1/3 md:sticky top-0 self-start">
                    <UserProfileHeader
                        user={user}
                        profilePicture={userProfilePicture}
                        fullName={fullName}
                        initials={initials}
                        phoneNumber={phoneNumber}
                    />

                    <AccountInfoCard user={user} />
                </div>

                {/* Right Column - Details */}
                <div className="w-full lg:w-2/3 h-full">
                    <Tabs defaultValue="loan-applications" className="space-y-4">
                        <TabsList className="flex flex-wrap gap-3">
                            <TabsTrigger value="financial">
                                <CreditCard className="h-4 w-4 mr-2" />
                                Financial Accounts
                            </TabsTrigger>
                            <TabsTrigger value="loan-applications">
                                <FileCheck className="h-4 w-4 mr-2" />
                                Requests
                            </TabsTrigger>
                            <TabsTrigger value="credit-checks">
                                <BarChart className="h-4 w-4 mr-2" />
                                Credit Checks
                            </TabsTrigger>
                            <TabsTrigger value="roles">
                                <Shield className="h-4 w-4 mr-2" />
                                Roles & Permissions
                            </TabsTrigger>
                            <TabsTrigger value="kyc">
                                <CheckCircle className="h-4 w-4 mr-2" />
                                KYC Details
                            </TabsTrigger>
                            <TabsTrigger value="accommodations">
                                <Home className="h-4 w-4 mr-2" />
                                Accommodations
                            </TabsTrigger>
                            <TabsTrigger value="employment">
                                <Briefcase className="h-4 w-4 mr-2" />
                                Employment
                            </TabsTrigger>

                            {hasActiveCart && (
                                <TabsTrigger value="cart">
                                    <ShoppingCart className="h-4 w-4 mr-2" />
                                    Cart
                                    {cartData && (
                                        <span className="ml-1.5 inline-flex items-center justify-center h-4 min-w-4 px-1 rounded-full bg-primary text-primary-foreground text-[10px] font-bold">
                                            {cartData.totalQuantity}
                                        </span>
                                    )}
                                </TabsTrigger>
                            )}

                        </TabsList>

                        {/* Roles & Permissions Tab */}
                        <TabsContent value="roles" className="space-y-4">

                            <RolesTab user={user} />

                        </TabsContent>

                        {/* KYC Details Tab */}
                        <TabsContent value="kyc" className="space-y-4">
                            <KycTab user={user} hasDependants={hasDependants} hasKycDetails={hasKycDetails} />
                        </TabsContent>

                        {/* Accommodations Tab */}
                        <TabsContent value="accommodations">
                            <AccommodationsTab user={user} hasAccommodations={hasAccommodations} />
                        </TabsContent>

                        {/* Employment Tab */}
                        <TabsContent value="employment">
                            <EmploymentsTab user={user} hasEmployments={hasEmployments} />
                        </TabsContent>


                        {/* Credit Checks Tab */}
                        <TabsContent value="credit-checks" className="space-y-4">

                            <CreditChecksTab
                                creditChecks={creditChecks}
                                isLoading={isLoadingCreditChecks}
                                hasCreditChecks={hasCreditChecks}
                                latestCreditCheck={latestCreditCheck}
                                eligibleAmount={user?.eligibilityAmount ?? latestCreditCheck?.eligibleAmount ?? 0}
                                totalCreditChecks={totalCreditChecks}
                                onRefresh={async () => { await reftchCreditChecks() }}
                                userId={id}
                                creditScore={user?.creditScore ?? 0}
                                email={user?.email ?? ""}

                            />

                        </TabsContent>


                        {/* Loan Applications Tab */}
                        <TabsContent value="loan-applications" className="space-y-4">
                            <LoanApplicationsTab
                                loanApplications={loanApplications}
                                hasLoanApplications={hasLoanApplications}
                                isLoadingLoanApplications={isLoadingLoanApplications}
                                totalLoanApplications={totalLoanApplications}
                                approvedApplications={approvedApplications}
                                pendingApplications={pendingApplications}
                                totalRequestedAmount={totalRequestedAmount}
                                totalApprovedAmount={totalApprovedAmount}
                                userId={id}
                                onRefresh={async () => { await reftchCreditChecks() }}
                                eligibilityAmount={user?.eligibilityAmount ?? latestCreditCheck?.eligibleAmount ?? 0}



                            />
                        </TabsContent>

                        {/* Add this new tab after the employment tab */}
                        <TabsContent value="financial" className="space-y-4">
                            <FinancialAccountTab
                                accounts={user.bankCredentials}
                                isLoading={false} // Add loading state if needed
                            />

                            {/* You can also add additional financial information here */}
                            {user.bankCredentials && user.bankCredentials.length > 0 && (
                                <Card>
                                    <CardHeader>
                                        <CardTitle>Financial Summary</CardTitle>
                                        <CardDescription>Account aggregation and insights</CardDescription>
                                    </CardHeader>
                                    <CardContent>
                                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                            <div className="p-4 bg-slate-50 rounded-lg">
                                                <p className="text-sm text-muted-foreground">Total Accounts</p>
                                                <p className="text-2xl font-bold">{user.bankCredentials.length}</p>
                                            </div>
                                            <div className="p-4 bg-slate-50 rounded-lg">
                                                <p className="text-sm text-muted-foreground">Verified Accounts</p>
                                                <p className="text-2xl font-bold text-emerald-600">
                                                    {user.bankCredentials.filter(a => a.isVerified).length}
                                                </p>
                                            </div>
                                            <div className="p-4 bg-slate-50 rounded-lg">
                                                <p className="text-sm text-muted-foreground">AltBank Customers</p>
                                                <p className="text-2xl font-bold text-blue-600">
                                                    {user.bankCredentials.filter(a => a.isAltBankCustomer).length}
                                                </p>
                                            </div>
                                            <div className="p-4 bg-slate-50 rounded-lg">
                                                <p className="text-sm text-muted-foreground">Primary Account</p>
                                                <p className="text-2xl font-bold text-purple-600">
                                                    {user.bankCredentials.some(a => a.isPrimaryAccount) ? 'Yes' : 'No'}
                                                </p>
                                            </div>
                                        </div>
                                    </CardContent>
                                </Card>
                            )}
                        </TabsContent>

                        {/* Cart Tab */}
                        {hasActiveCart && cartData && (
                            <TabsContent value="cart" className="space-y-4">
                                <CartTab
                                    cartData={cartData}
                                    isLoading={isLoadingCart}
                                />
                            </TabsContent>
                        )}

                    </Tabs>
                </div>
            </div>
        </div>
    );
};

export default UserDetailsPage;