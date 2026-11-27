'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
    Building2,
    CheckCircle2,
    Eye,
    EyeOff,
    Landmark,
    LockKeyhole,
    ShieldCheck,
    Star,
    UserRound,
    XCircle,
} from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { formatDate } from '@/lib/utils';
import type {
    UserBankAccount,
    UserBvnAndBankAccounts,
} from '../api/get-bvn-and-bank-accounts';

interface ApplicantVerificationCardProps {
    userId: number;
    data?: UserBvnAndBankAccounts;
    isLoading: boolean;
    error: Error | null;
    onRetry: () => void;
}

const maskValue = (value: string | null | undefined) => {
    if (!value) return 'Not available';
    if (value.length <= 4) return '••••';
    return `${'•'.repeat(Math.max(value.length - 4, 4))}${value.slice(-4)}`;
};

function VerificationStatus({ account }: { account: UserBankAccount }) {
    if (account.isVerified) {
        return (
            <Badge variant="outline" className="gap-1 border-emerald-200 bg-emerald-50 text-emerald-700">
                <CheckCircle2 className="h-3.5 w-3.5" />
                Verified
            </Badge>
        );
    }

    if (account.isAltBankCustomer) {
        return (
            <Badge variant="outline" className="gap-1 border-amber-200 bg-amber-50 text-amber-700">
                <ShieldCheck className="h-3.5 w-3.5" />
                Pending verification
            </Badge>
        );
    }

    return (
        <Badge variant="outline" className="gap-1 border-slate-200 bg-slate-50 text-slate-600">
            <XCircle className="h-3.5 w-3.5" />
            Not verified
        </Badge>
    );
}

function AccountRow({ account, showSensitiveData }: { account: UserBankAccount; showSensitiveData: boolean }) {
    return (
        <div className="rounded-lg border bg-background p-4">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                <div className="flex min-w-0 items-start gap-3">
                    <div className="rounded-lg bg-muted p-2.5">
                        {account.isAltBankCustomer ? (
                            <Landmark className="h-5 w-5 text-primary" />
                        ) : (
                            <Building2 className="h-5 w-5 text-muted-foreground" />
                        )}
                    </div>
                    <div className="min-w-0 space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                            <p className="font-semibold">{account.bankName || 'Bank not provided'}</p>
                            {account.isPrimaryAccount && (
                                <Badge variant="secondary" className="gap-1 bg-primary/10 text-primary">
                                    <Star className="h-3 w-3 fill-current" />
                                    Primary
                                </Badge>
                            )}
                        </div>
                        <p className="truncate text-sm text-muted-foreground">
                            {account.accountName || 'Account name not provided'}
                        </p>
                        <p className="font-mono text-sm tracking-wide text-muted-foreground">
                            {showSensitiveData ? account.accountNumber : maskValue(account.accountNumber)}
                        </p>
                    </div>
                </div>

                <div className="flex flex-wrap items-center gap-x-4 gap-y-2 lg:justify-end">
                    <VerificationStatus account={account} />
                    <span className="text-xs text-muted-foreground">
                        Added {formatDate(account.createdAt)}
                    </span>
                </div>
            </div>
        </div>
    );
}

export default function ApplicantVerificationCard({
    userId,
    data,
    isLoading,
    error,
    onRetry,
}: ApplicantVerificationCardProps) {
    const [showSensitiveData, setShowSensitiveData] = useState(false);
    const accounts = data?.bankAccounts ?? [];
    const verifiedAccounts = accounts.filter((account) => account.isVerified).length;
    const primaryAccount = accounts.find((account) => account.isPrimaryAccount);

    if (isLoading) {
        return (
            <Card>
                <CardHeader>
                    <Skeleton className="h-6 w-56" />
                    <Skeleton className="h-4 w-80 max-w-full" />
                </CardHeader>
                <CardContent className="space-y-4">
                    <Skeleton className="h-20 w-full" />
                    <Skeleton className="h-24 w-full" />
                </CardContent>
            </Card>
        );
    }

    if (error) {
        return (
            <Alert variant="destructive">
                <XCircle className="h-4 w-4" />
                <AlertTitle>Applicant verification details unavailable</AlertTitle>
                <AlertDescription className="flex flex-wrap items-center justify-between gap-3">
                    <span>We could not load the BVN and bank accounts for this applicant.</span>
                    <Button variant="outline" size="sm" onClick={onRetry}>
                        Try again
                    </Button>
                </AlertDescription>
            </Alert>
        );
    }

    return (
        <Card>
            <CardHeader className="gap-4 pb-4">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <div className="space-y-1">
                        <CardTitle className="flex items-center gap-2">
                            <ShieldCheck className="h-5 w-5 text-primary" />
                            Applicant verification
                        </CardTitle>
                        <CardDescription>
                            BVN and bank accounts linked to the applicant for this facility request.
                        </CardDescription>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => setShowSensitiveData((visible) => !visible)}
                            aria-pressed={showSensitiveData}
                        >
                            {showSensitiveData ? (
                                <EyeOff className="mr-2 h-4 w-4" />
                            ) : (
                                <Eye className="mr-2 h-4 w-4" />
                            )}
                            {showSensitiveData ? 'Hide sensitive data' : 'Show sensitive data'}
                        </Button>
                        <Button asChild variant="ghost" size="sm">
                            <Link href={`/user-management/profile/${userId}`}>
                                <UserRound className="mr-2 h-4 w-4" />
                                View profile
                            </Link>
                        </Button>
                    </div>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                    <div className="rounded-lg border bg-muted/30 p-4">
                        <div className="mb-2 flex items-center gap-2 text-sm text-muted-foreground">
                            <LockKeyhole className="h-4 w-4" />
                            Bank Verification Number (BVN)
                        </div>
                        <p className="font-mono text-lg tracking-[0.18em]">
                            {showSensitiveData ? data?.bvn || 'Not available' : maskValue(data?.bvn)}
                        </p>
                        <p className="mt-1 text-xs text-muted-foreground">
                            {data?.bvn ? 'Stored on the applicant record' : 'No BVN is available for this applicant'}
                        </p>
                    </div>
                    <div className="rounded-lg border bg-muted/30 p-4">
                        <div className="mb-2 flex items-center gap-2 text-sm text-muted-foreground">
                            <Building2 className="h-4 w-4" />
                            Linked bank accounts
                        </div>
                        <p className="text-lg font-semibold">
                            {accounts.length} account{accounts.length === 1 ? '' : 's'}
                        </p>
                        <p className="mt-1 text-xs text-muted-foreground">
                            {verifiedAccounts} verified{primaryAccount ? ` • ${primaryAccount.bankName} is primary` : ''}
                        </p>
                    </div>
                </div>
            </CardHeader>

            <CardContent className="space-y-3">
                <div className="flex items-center justify-between gap-3">
                    <h3 className="text-sm font-semibold">Bank accounts</h3>
                    {accounts.length > 0 && (
                        <span className="text-xs text-muted-foreground">
                            Account numbers are hidden by default
                        </span>
                    )}
                </div>

                {accounts.length > 0 ? (
                    <div className="space-y-3">
                        {accounts.map((account) => (
                            <AccountRow
                                key={account.id}
                                account={account}
                                showSensitiveData={showSensitiveData}
                            />
                        ))}
                    </div>
                ) : (
                    <div className="rounded-lg border border-dashed bg-muted/20 px-4 py-8 text-center">
                        <Building2 className="mx-auto h-8 w-8 text-muted-foreground/60" />
                        <p className="mt-3 font-medium">No bank accounts linked</p>
                        <p className="mt-1 text-sm text-muted-foreground">
                            This applicant has not linked a bank account yet.
                        </p>
                    </div>
                )}
            </CardContent>
        </Card>
    );
}
