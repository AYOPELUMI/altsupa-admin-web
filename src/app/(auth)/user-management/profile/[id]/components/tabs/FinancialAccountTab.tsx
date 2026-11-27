// components/FinancialAccounts.tsx
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Building2, CheckCircle, XCircle, AlertCircle, Star, Landmark, CreditCard, Eye, EyeOff } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { Separator } from '@/components/ui/separator';
import { useState } from 'react';
import { cn } from '@/lib/utils';
import { AccountItem } from '@/store/auth';

interface FinancialAccountsProps {
    accounts?: AccountItem[];
    isLoading?: boolean;
}

export const FinancialAccountTab = ({ accounts = [], isLoading = false }: FinancialAccountsProps) => {
    const [showAccountNumbers, setShowAccountNumbers] = useState(false);
    const [selectedAccount, setSelectedAccount] = useState<number | null>(null);

    const primaryAccount = accounts.find(acc => acc.isPrimaryAccount);
    const otherAccounts = accounts.filter(acc => !acc.isPrimaryAccount);

    const getVerificationStatus = (isVerified: boolean, isAltBankCustomer: boolean) => {
        if (isVerified && isAltBankCustomer) return 'verified';
        if (isAltBankCustomer) return 'pending';
        return 'external';
    };

    const getStatusConfig = (status: string) => {
        switch (status) {
            case 'verified':
                return {
                    icon: CheckCircle,
                    color: 'text-emerald-600',
                    bg: 'bg-emerald-50',
                    border: 'border-emerald-200',
                    label: 'Verified AltBank Account'
                };
            case 'pending':
                return {
                    icon: AlertCircle,
                    color: 'text-amber-600',
                    bg: 'bg-amber-50',
                    border: 'border-amber-200',
                    label: 'Pending Verification'
                };
            default:
                return {
                    icon: Building2,
                    color: 'text-slate-600',
                    bg: 'bg-slate-50',
                    border: 'border-slate-200',
                    label: 'External Bank Account'
                };
        }
    };

    const formatAccountNumber = (accountNumber: string) => {
        if (showAccountNumbers) return accountNumber;
        return `••••${accountNumber.slice(-4)}`;
    };

    const AccountCard = ({ account, isPrimary = false }: { account: AccountItem; isPrimary?: boolean }) => {
        const status = getVerificationStatus(account.isVerified, account.isAltBankCustomer);
        const config = getStatusConfig(status);
        const StatusIcon = config.icon;
        const isExpanded = selectedAccount === account.id;

        return (
            <Card
                className={cn(
                    "transition-all duration-200 hover:shadow-md",
                    isPrimary && "ring-2 ring-primary/20",
                    config.border,
                    "border-l-4 border-l-transparent",
                    status === 'verified' && "border-l-emerald-500",
                    status === 'pending' && "border-l-amber-500",
                )}
            >
                <CardContent className="p-0">
                    {/* Account Header */}
                    <div className="p-6">
                        <div className="flex items-start justify-between">
                            <div className="flex items-start gap-4">
                                {/* Bank Icon */}
                                <div className={cn(
                                    "p-3 rounded-xl",
                                    config.bg
                                )}>
                                    {account.isAltBankCustomer ? (
                                        <Landmark className={cn("h-6 w-6", config.color)} />
                                    ) : (
                                        <Building2 className={cn("h-6 w-6", config.color)} />
                                    )}
                                </div>

                                {/* Account Details */}
                                <div className="space-y-1">
                                    <div className="flex items-center gap-2">
                                        <h4 className="font-semibold text-lg">{account.bankName}</h4>
                                        {isPrimary && (
                                            <Badge variant="secondary" className="bg-primary/10 text-primary border-primary/20">
                                                <Star className="h-3 w-3 mr-1 fill-primary" />
                                                Primary
                                            </Badge>
                                        )}
                                    </div>

                                    <div className="flex items-center gap-3 text-sm">
                                        <span className="font-mono text-muted-foreground">
                                            {formatAccountNumber(account.accountNumber)}
                                        </span>
                                        <Button
                                            variant="ghost"
                                            size="icon"
                                            className="h-6 w-6"
                                            onClick={() => setShowAccountNumbers(!showAccountNumbers)}
                                        >
                                            {showAccountNumbers ?
                                                <EyeOff className="h-3 w-3" /> :
                                                <Eye className="h-3 w-3" />
                                            }
                                        </Button>
                                        <Separator orientation="vertical" className="h-4" />
                                        <span className="text-muted-foreground">{account.accountName}</span>
                                    </div>
                                </div>
                            </div>

                            {/* Status Badge */}
                            <TooltipProvider>
                                <Tooltip>
                                    <TooltipTrigger>
                                        <Badge
                                            variant="outline"
                                            className={cn(
                                                "gap-1.5 py-1.5",
                                                config.bg,
                                                config.color,
                                                config.border
                                            )}
                                        >
                                            <StatusIcon className="h-3.5 w-3.5" />
                                            {config.label}
                                        </Badge>
                                    </TooltipTrigger>
                                    <TooltipContent>
                                        <p className="text-xs">
                                            {status === 'verified' ? 'This account is verified with AltBank' :
                                                status === 'pending' ? 'Verification in progress' :
                                                    'External bank account - limited features'}
                                        </p>
                                    </TooltipContent>
                                </Tooltip>
                            </TooltipProvider>
                        </div>

                        {/* Expand/Collapse Button */}
                        <Button
                            variant="ghost"
                            size="sm"
                            className="mt-4 w-full"
                            onClick={() => setSelectedAccount(isExpanded ? null : account.id)}
                        >
                            {isExpanded ? 'Show less' : 'View details'}
                        </Button>

                        {/* Expanded Details */}
                        {isExpanded && (
                            <div className="mt-4 pt-4 border-t space-y-4">
                                <div className="grid grid-cols-2 gap-4 text-sm">
                                    <div>
                                        <p className="text-muted-foreground">Account Type</p>
                                        <p className="font-medium">
                                            {account.isAltBankCustomer ? 'AltBank Customer' : 'External Bank'}
                                        </p>
                                    </div>
                                    <div>
                                        <p className="text-muted-foreground">Verification Status</p>
                                        <p className="font-medium flex items-center gap-1">
                                            {account.isVerified ? (
                                                <>
                                                    <CheckCircle className="h-4 w-4 text-emerald-500" />
                                                    Verified
                                                </>
                                            ) : (
                                                <>
                                                    <XCircle className="h-4 w-4 text-slate-400" />
                                                    Not Verified
                                                </>
                                            )}
                                        </p>
                                    </div>
                                    <div>
                                        <p className="text-muted-foreground">Account ID</p>
                                        <p className="font-mono text-xs">#{account.id}</p>
                                    </div>
                                </div>

                                {/* Quick Actions */}
                                {/* <div className="flex gap-2 pt-2">
                                    <Button size="sm" variant="outline" className="flex-1">
                                        <Eye className="h-4 w-4 mr-2" />
                                        View Transactions
                                    </Button>
                                    {!account.isPrimaryAccount && (
                                        <Button size="sm" variant="outline" className="flex-1">
                                            <Star className="h-4 w-4 mr-2" />
                                            Set as Primary
                                        </Button>
                                    )}
                                </div> */}
                            </div>
                        )}
                    </div>
                </CardContent>
            </Card>
        );
    };

    if (isLoading) {
        return (
            <Card>
                <CardHeader>
                    <CardTitle>Bank Accounts</CardTitle>
                    <CardDescription>Loading account information...</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    {[1, 2].map((i) => (
                        <div key={i} className="h-24 bg-slate-100 animate-pulse rounded-lg" />
                    ))}
                </CardContent>
            </Card>
        );
    }

    if (!accounts?.length) {
        return (
            <Card>
                <CardHeader>
                    <CardTitle>Bank Accounts</CardTitle>
                    <CardDescription>No bank accounts linked</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="text-center py-8">
                        <div className="inline-flex p-4 bg-slate-100 rounded-full mb-4">
                            <CreditCard className="h-8 w-8 text-slate-400" />
                        </div>
                        <h3 className="font-medium mb-2">No accounts linked</h3>
                        <p className="text-sm text-muted-foreground">
                            This user hasn't linked any bank accounts yet.
                        </p>
                    </div>
                </CardContent>
            </Card>
        );
    }

    return (
        <Card>
            <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                    <div>
                        <CardTitle className="text-xl flex items-center gap-2">
                            <CreditCard className="h-5 w-5" />
                            Bank Accounts
                        </CardTitle>
                        <CardDescription>
                            {accounts.length} account{accounts.length !== 1 ? 's' : ''} linked
                            {primaryAccount && ` • ${primaryAccount.bankName} is primary`}
                        </CardDescription>
                    </div>

                    {/* Summary Stats */}
                    <div className="flex gap-2">
                        <Badge variant="outline" className="bg-emerald-50 text-emerald-700 border-emerald-200">
                            {accounts.filter(a => a.isVerified).length} Verified
                        </Badge>
                        <Badge variant="outline" className="bg-amber-50 text-amber-700 border-amber-200">
                            {accounts.filter(a => a.isAltBankCustomer && !a.isVerified).length} Pending
                        </Badge>
                    </div>
                </div>
            </CardHeader>

            <CardContent className="space-y-4">
                {/* Primary Account */}
                {primaryAccount && (
                    <div className="space-y-2">
                        <h4 className="text-sm font-medium text-muted-foreground px-1">PRIMARY ACCOUNT</h4>
                        <AccountCard account={primaryAccount} isPrimary />
                    </div>
                )}

                {/* Other Accounts */}
                {otherAccounts.length > 0 && (
                    <div className="space-y-2">
                        <h4 className="text-sm font-medium text-muted-foreground px-1">
                            OTHER ACCOUNTS ({otherAccounts.length})
                        </h4>
                        <div className="space-y-3">
                            {otherAccounts.map((account) => (
                                <AccountCard key={account.id} account={account} />
                            ))}
                        </div>
                    </div>
                )}
            </CardContent>
        </Card>
    );
};