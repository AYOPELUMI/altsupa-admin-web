"use client";

import React, { useState } from "react";
import { WalletTransactionDto } from "../../api/get-wallet-transactions";
import toast from "react-hot-toast";
import { useApproveWalletTransactionApi } from "../../api/approve-pending-transaction";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { Button } from "@/components/ui/button";
import { AlertTriangle, CheckCircle } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { formatCurrency } from "@/lib/utils";



export const TableAction = ({
    data,
    onRefresh
}: {
    data: WalletTransactionDto;
    onRefresh: () => void
}) => {
    const [showApproveDialog, setShowApproveDialog] = useState(false);
    const [isProcessing, setIsProcessing] = useState(false);
    const approveTransaction = useApproveWalletTransactionApi()

    // Check if transaction is pending approval
    const isPending = data.status === "PENDING";

    // Handle approve action
    const handleApprove = async () => {
        setIsProcessing(true);
        try {
            await approveTransaction.mutateAsync(data.id);
            toast.success(`Transaction ${data.reference} has been approved successfully.`);
            setShowApproveDialog(false)
            onRefresh()

        } catch (error: any) {

        } finally {

        }
    };




    return (
        <TooltipProvider>
            <div className="flex items-center justify-end gap-2">

                {/* Action Buttons for Pending Transactions */}
                {isPending && (
                    <div className="flex items-center gap-1">
                        <Tooltip>
                            <TooltipTrigger asChild>
                                <Button
                                    variant="ghost"
                                    onClick={() => setShowApproveDialog(true)}
                                    disabled={approveTransaction.isPending || isProcessing}
                                >
                                    Approve
                                    <CheckCircle className="h-4 w-4" />
                                </Button>
                            </TooltipTrigger>
                            <TooltipContent>
                                <p>Approve Transaction</p>
                            </TooltipContent>
                        </Tooltip>

                    </div>
                )}



                {/* Approve Confirmation Dialog */}
                <Dialog open={showApproveDialog} onOpenChange={setShowApproveDialog}>
                    <DialogContent>
                        <DialogHeader>
                            <DialogTitle className="flex items-center gap-2">
                                <CheckCircle className="h-5 w-5 text-green-600" />
                                Approve Transaction
                            </DialogTitle>
                            <DialogDescription className="space-y-2">
                                <p>Are you sure you want to approve this transaction?</p>
                                <div className="mt-4 p-4 bg-gray-50 rounded-lg space-y-2">
                                    <div className="flex justify-between text-sm">
                                        <span className="text-muted-foreground">Reference:</span>
                                        <span className="font-medium">{data.reference}</span>
                                    </div>
                                    <div className="flex justify-between text-sm">
                                        <span className="text-muted-foreground">Amount:</span>
                                        <span className="font-medium">
                                            {formatCurrency(data.amount)}
                                        </span>
                                    </div>
                                    <div className="flex justify-between text-sm">
                                        <span className="text-muted-foreground">Type:</span>
                                        <span className="font-medium capitalize">{data.type}</span>
                                    </div>
                                </div>
                                <p className="text-sm text-yellow-600 flex items-center gap-1 mt-2">
                                    <AlertTriangle className="h-4 w-4" />
                                    This action cannot be undone.
                                </p>
                            </DialogDescription>
                        </DialogHeader>
                        <DialogFooter>
                            <Button variant={"destructive"} disabled={isProcessing} onClick={() => setShowApproveDialog(false)}>Cancel</Button>
                            <Button
                                onClick={handleApprove}
                                disabled={isProcessing}
                                className="bg-green-600 hover:bg-green-700"
                            >
                                {isProcessing ? "Approving..." : "Approve Transaction"}
                            </Button>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>



            </div>
        </TooltipProvider>
    );
};

// Helper component for detail items
const DetailItem = ({ label, value }: { label: string; value: React.ReactNode }) => (
    <div>
        <h4 className="text-sm font-medium text-muted-foreground mb-1">{label}</h4>
        <div className="text-sm">{value}</div>
    </div>
);
