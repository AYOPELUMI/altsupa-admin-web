// app/wallet/page.tsx
"use client";

import { useMemo, useState } from "react";
import {
    Card,
    CardContent,
    CardDescription,
    CardFooter,
    CardHeader,
    CardTitle
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";

import {
    Wallet,
    Plus,
    RefreshCw,
    AlertCircle,
    Eye,
    EyeOff,
    Calendar,
    TrendingUp
} from "lucide-react";
import { formatCurrency, formatCurrencyCompact } from "@/lib/utils";
import { useFundWalletApi } from "./api/fund-wallet";
import { useGetVirtualWalletApi } from "./api/get-virtual-wallet";
import toast from "react-hot-toast";
import { FundWalletForm } from "./component/FundWallet";
import { useGetWalletTransactionsApi, WalletTransactionQuery } from "./api/get-wallet-transactions";
import { columns } from "./component/transaction/column";
import { DataTable } from "@/components/datatable";
import PermissionGuard from "@/components/permissions/permission-protected-components";
import { useDataTable } from "@/components/datatable/useDataTable";
import { useGetAllChannelsApi } from "@/app/(auth)/channels/api/get-all-channels";
import { getTransactionFilterData } from "./component/transaction/constants";
import { useGetApprovedWalletAmountSummaryApi } from "./api/get-approved-wallet-amount-summary";

type SummaryDuration = "today" | "week" | "month" | "90days" | "year";

type SummaryFilters = {
    channel: string;
    duration: SummaryDuration | "";
    startDate: string;
    endDate: string;
};


export default function WalletPage() {
    const [showBalance, setShowBalance] = useState(true);
    const [fundDialogOpen, setFundDialogOpen] = useState(false);
    const [summaryFilters, setSummaryFilters] = useState<SummaryFilters>({
        channel: "",
        duration: "",
        startDate: "",
        endDate: "",
    });
    const [appliedSummaryFilters, setAppliedSummaryFilters] = useState<SummaryFilters>({
        channel: "",
        duration: "",
        startDate: "",
        endDate: "",
    });
    // API Hooks
    const { data: walletData, isLoading: walletLoading, error: walletError, refetch } = useGetVirtualWalletApi({
        refetchOnMount: true,
        refetchOnWindowFocus: true
    });
    const fundWalletMutation = useFundWalletApi();

    const wallet = walletData?.data;
    const {
        page,
        pageSize,
        globalSearch,
        filterBy,
        setGlobalSearch,
        setPage,
        setPageSize,
        setFilterBy,
        setSortBy,
        setSortDescending,
        sortBy,
        sortDescending,
    } = useDataTable();

    const transactionQuery = useMemo<WalletTransactionQuery>(() => {
        const channel = filterBy["filters[channel]"];
        const status = filterBy["filters[status]"] as WalletTransactionQuery["status"] | undefined;
        const type = filterBy["filters[type]"] as WalletTransactionQuery["type"] | undefined;
        const duration = filterBy["filters[duration]"] as WalletTransactionQuery["duration"] | undefined;
        const startDate = filterBy["filters[startDate]"];
        const endDate = filterBy["filters[endDate]"];

        return {
            page,
            pageSize,
            search: globalSearch || undefined,
            sortBy: sortBy || undefined,
            sortDescending,
            channel: channel || undefined,
            status,
            type,
            duration,
            startDate: startDate || undefined,
            endDate: endDate || undefined,
        };
    }, [filterBy, globalSearch, page, pageSize, sortBy, sortDescending]);

    const summaryQuery = useMemo(() => {
        if (!appliedSummaryFilters.channel) {
            return undefined;
        }

        return {
            channel: appliedSummaryFilters.channel,
            duration: appliedSummaryFilters.duration || undefined,
            startDate: appliedSummaryFilters.startDate || undefined,
            endDate: appliedSummaryFilters.endDate || undefined,
        };
    }, [appliedSummaryFilters]);

    const paginate = {
        page,
        pageSize,
        setPage,
        setPageSize,
    };

    const { data, isLoading, refetch: transactionRefetch } = useGetWalletTransactionsApi(transactionQuery, {
        refetchOnMount: true,
        refetchOnWindowFocus: true
    })
    const { data: approvedSummary, isLoading: summaryLoading, refetch: summaryRefetch } = useGetApprovedWalletAmountSummaryApi(summaryQuery, {
        refetchOnMount: true,
        refetchOnWindowFocus: true,
    });
    const { data: channelsData } = useGetAllChannelsApi({ paginate: false });
    const channelOptions = (channelsData?.data ?? []).map((channel) => ({
        value: channel.name,
        label: channel.name,
    }));
    const durationOptions: { label: string; value: SummaryDuration }[] = [
        { label: "Today", value: "today" },
        { label: "This Week", value: "week" },
        { label: "This Month", value: "month" },
        { label: "Last 90 Days", value: "90days" },
        { label: "This Year", value: "year" },
    ];

    // Handle fund wallet
    const handleFundWallet = async (values: { amount: number; currency: string; narration: string }) => {
        try {
            await fundWalletMutation.mutateAsync({
                amount: values.amount,
                currency: values.currency,
                narration: values.narration || "Wallet Funding"
            });

            toast.success("Wallet funded successfully");
            refetch()
            transactionRefetch()
            summaryRefetch()
            setFundDialogOpen(false);
        }
        catch (e) {
            toast.error("Failed to fund wallet");
        }
    };

    const handleSummaryFilterChange = (key: keyof SummaryFilters, value: string) => {
        setSummaryFilters((prev) => ({
            ...prev,
            [key]: value,
        }));
    };

    const applySummaryFilters = () => {
        setAppliedSummaryFilters(summaryFilters);
    };

    const resetSummaryFilters = () => {
        const emptyFilters: SummaryFilters = {
            channel: "",
            duration: "",
            startDate: "",
            endDate: "",
        };
        setSummaryFilters(emptyFilters);
        setAppliedSummaryFilters(emptyFilters);
    };





    if (walletError) {
        return (
            <div className="container mx-auto p-6">
                <Alert variant="destructive">
                    <AlertCircle className="h-4 w-4" />
                    <AlertTitle>Error</AlertTitle>
                    <AlertDescription>
                        Failed to load wallet information. Please try again later.
                    </AlertDescription>
                </Alert>
            </div>
        );
    }

    return (
        <div className="container mx-auto p-4 md:p-6 space-y-6">
            {/* Header */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <h1 className="text-3xl font-bold">Wallet</h1>
                    <p className="text-muted-foreground">
                        Manage your virtual wallet and transactions
                    </p>
                </div>
                <div className="flex gap-2">
                    <Button variant="outline" onClick={() => { refetch(); transactionRefetch(); summaryRefetch(); }}>
                        <RefreshCw className="mr-2 h-4 w-4" />
                        Refresh
                    </Button>
                    <Dialog open={fundDialogOpen} onOpenChange={setFundDialogOpen}>
                        <DialogTrigger asChild>
                            <Button>
                                <Plus className="mr-2 h-4 w-4" />
                                Fund Wallet
                            </Button>
                        </DialogTrigger>
                        <DialogContent className="sm:max-w-[425px]">
                            <DialogHeader>
                                <DialogTitle>Fund Your Wallet</DialogTitle>
                                <DialogDescription>
                                    Add money to your virtual wallet securely
                                </DialogDescription>
                            </DialogHeader>
                            <FundWalletForm
                                onSubmit={handleFundWallet}
                                isLoading={fundWalletMutation.isPending}
                                currency={wallet?.currency || "USD"}
                            />
                        </DialogContent>
                    </Dialog>
                </div>
            </div>
            <div className="grid gap-6 md:grid-cols-3">
                {/* Balance Card */}
                <Card className="md:col-span-2 bg-linear-to-br from-primary/5 via-primary/10 to-primary/5 border-primary/20">
                    <CardHeader className="pb-2">
                        <CardTitle className="flex items-center justify-between">
                            <span className="flex items-center gap-2">
                                <Wallet className="h-5 w-5 text-primary" />
                                Virtual Wallet Balance
                            </span>
                            <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => setShowBalance(!showBalance)}
                                className="h-8 w-8"
                            >
                                {showBalance ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                            </Button>
                        </CardTitle>
                        <CardDescription>Your current wallet status</CardDescription>
                    </CardHeader>
                    <CardContent>
                        {walletLoading ? (
                            <div className="space-y-2">
                                <Skeleton className="h-10 w-48" />
                                <Skeleton className="h-4 w-32" />
                            </div>
                        ) : wallet ? (
                            <div className="space-y-4">
                                <div>
                                    <div className="text-4xl font-bold">
                                        {showBalance ? formatCurrencyCompact(wallet.balance) : "••••••"}
                                    </div>
                                    <div className="flex items-center gap-2 mt-2">
                                        <Badge variant={wallet.isActive ? "active" : "secondary"} className="capitalize">
                                            {wallet.isActive ? "Active" : "Inactive"}
                                        </Badge>
                                        <Badge variant="outline">{wallet.currency}</Badge>
                                    </div>
                                </div>
                                <div className="flex gap-4 text-sm text-muted-foreground">
                                    <div className="flex items-center gap-1">
                                        <Calendar className="h-4 w-4" />
                                        Created: {new Date(wallet.createdAt).toLocaleDateString()}
                                    </div>
                                </div>
                            </div>
                        ) : null}
                    </CardContent>
                    <CardFooter className="border-t border-primary/20 pt-4">
                        <div className="grid grid-cols-2 gap-4 w-full">
                            <Button className="w-full" onClick={() => setFundDialogOpen(true)}>
                                <Plus className="mr-2 h-4 w-4" />
                                Add Money
                            </Button>

                        </div>
                    </CardFooter>
                </Card>

                <Card className="border-primary/10">
                    <CardHeader className="pb-2">
                        <CardTitle className="flex items-center gap-2">
                            <TrendingUp className="h-5 w-5 text-primary" />
                            Approved Amount Summary
                        </CardTitle>
                        <CardDescription>
                            {appliedSummaryFilters.channel
                                ? `Approved transactions for ${appliedSummaryFilters.channel}`
                                : "Select a channel filter to view the approved total"}
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="mb-4 space-y-3">
                            <Select
                                value={summaryFilters.channel || undefined}
                                onValueChange={(value) => handleSummaryFilterChange("channel", value)}
                            >
                                <SelectTrigger>
                                    <SelectValue placeholder="Select channel" />
                                </SelectTrigger>
                                <SelectContent>
                                    {channelOptions.map((option) => (
                                        <SelectItem key={option.value} value={String(option.value)}>
                                            {option.label}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                            <Select
                                value={summaryFilters.duration || undefined}
                                onValueChange={(value) => handleSummaryFilterChange("duration", value)}
                            >
                                <SelectTrigger>
                                    <SelectValue placeholder="Select duration" />
                                </SelectTrigger>
                                <SelectContent>
                                    {durationOptions.map((option) => (
                                        <SelectItem key={option.value} value={option.value}>
                                            {option.label}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                                <Input
                                    type="date"
                                    value={summaryFilters.startDate}
                                    onChange={(event) => handleSummaryFilterChange("startDate", event.target.value)}
                                />
                                <Input
                                    type="date"
                                    value={summaryFilters.endDate}
                                    onChange={(event) => handleSummaryFilterChange("endDate", event.target.value)}
                                />
                            </div>
                            <div className="flex gap-2">
                                <Button
                                    className="flex-1"
                                    onClick={applySummaryFilters}
                                    disabled={!summaryFilters.channel}
                                >
                                    Apply
                                </Button>
                                <Button variant="outline" onClick={resetSummaryFilters}>
                                    Reset
                                </Button>
                            </div>
                        </div>
                        {!appliedSummaryFilters.channel ? (
                            <p className="text-sm text-muted-foreground">
                                Apply a summary filter to load the approved total.
                            </p>
                        ) : summaryLoading ? (
                            <div className="space-y-2">
                                <Skeleton className="h-10 w-40" />
                                <Skeleton className="h-4 w-52" />
                            </div>
                        ) : approvedSummary ? (
                            <div className="space-y-3">
                                <div className="text-3xl font-bold">
                                    {formatCurrency(approvedSummary.totalApprovedAmount)}
                                </div>
                                <div className="flex flex-wrap gap-2">
                                    <Badge variant="outline">{approvedSummary.channel}</Badge>
                                    {approvedSummary.duration ? (
                                        <Badge variant="secondary" className="capitalize">
                                            {approvedSummary.duration}
                                        </Badge>
                                    ) : null}
                                </div>
                                {(approvedSummary.startDate || approvedSummary.endDate) ? (
                                    <p className="text-sm text-muted-foreground">
                                        Range: {approvedSummary.startDate || "Any"} to {approvedSummary.endDate || "Any"}
                                    </p>
                                ) : null}
                            </div>
                        ) : (
                            <p className="text-sm text-muted-foreground">
                                No summary data available for the current filter.
                            </p>
                        )}
                    </CardContent>
                </Card>
            </div>


            <DataTable
                columns={columns(() => {
                    refetch()
                    transactionRefetch()
                    summaryRefetch()
                })}
                data={data?.data || []}
                isLoading={isLoading}
                paginationProps={{
                    total: data?.pagination?.totalCount ?? 0,
                    ...paginate,
                }}
                tableHeader={{
                    isSearchable: true,
                    isExportable: true,
                    isFilter: true,
                    isSortBy: true,
                    search: globalSearch,
                    setSortBy,
                    setSortDescending,
                    sortBy,
                    sortDescending,
                    searchQuery(e) {
                        setGlobalSearch(e);
                    },
                    actionButton: (
                        <PermissionGuard requiredPermissions={[]}>
                            <div className="flex sm:flex-row flex-col justify-end gap-4">

                            </div>
                        </PermissionGuard>
                    ),
                    filterProps: {
                        title: "Wallet Transaction",
                        filterData: getTransactionFilterData(channelOptions),

                        onFilter: (e) =>
                            setFilterBy(e as Record<string, string>),
                    },
                }}
            />

        </div>
    );
}
