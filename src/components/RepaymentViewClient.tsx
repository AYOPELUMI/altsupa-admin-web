"use client"

import React, { useRef, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Progress } from '@/components/ui/progress';
import { ScrollArea } from '@/components/ui/scroll-area';
import { AlertCircleIcon, ArrowLeftIcon, Download, Eye, FileTextIcon, TrendingUpIcon } from 'lucide-react';
import { RepaymnetSchedule } from '@/app/(auth)/repayments/api/get-all-repayment-schedules';
import { useGetArepaymentScheduleApi } from '@/app/(auth)/repayments/api/get-a-repayment-schedule';
import { useGetLoanApplicationAllRepaymentSchedulesApi } from '@/app/(auth)/repayments/api/get-loan-application-repayment-schedules';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { dateFormatter, formatCurrency, formatDate } from '@/lib/utils';
import { DataTable } from './datatable';
import { useDataTable } from './datatable/useDataTable';
import { useMarkRepaymentAsPaidApi } from '@/app/(auth)/repayments/api/mark-repayment-as-paid';
import toast from 'react-hot-toast';

// Sub-components
import { ScheduleDetailsTab } from './repayment-schedule-detail/schedule-details-tab';
import { PaymentInfoTab } from './repayment-schedule-detail/payment-info-tab';
import { LoanDetailsTab } from './repayment-schedule-detail/loan-details-tab';
import { Input } from './ui/input';
import PermissionGuard from './permissions/permission-protected-components';
import useModal from '@/hooks/useModal';
import ApprovalModal from '@/app/(auth)/repayments/components/ApprovalModal';
import RejectModal from '@/app/(auth)/repayments/components/RejectModal';
import { useGetProformaInvoice } from '@/app/(auth)/facility-requests/api/get-preforma-invoice-file';
import InvoicePreviewModal from '@/app/(auth)/facility-requests/[id]/InvoicePreviewModal';
import ScheduleTab from '@/app/(auth)/facility-requests/[id]/ScheduleTab';

const RepaymentScheduleDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [activeTab, setActiveTab] = useState('details');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const markAsPaidApi = useMarkRepaymentAsPaidApi();

  const { isOpen: approveOpen, toggle: approveToggle } = useModal()
  const { isOpen: rejectOpen, toggle: rejectToggle } = useModal()

  const [selectedInvoice, setSelectedInvoice] = useState<any | null>(null);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [downloadingInvoice, setDownloadingInvoice] = useState<string | null>(null);

  const { getProformaInvoice } = useGetProformaInvoice();

  // Store created object URLs for cleanup
  const objectUrlsRef = useRef<string[]>([]);
  const printWindowRef = useRef<Window | null>(null);

  // Fetch single repayment schedule
  const {
    data: scheduleData,
    isLoading: isScheduleLoading,
    error: scheduleError,
    refetch: refetch
  } = useGetArepaymentScheduleApi(id || '');

  const pagination = useDataTable();

  const {
    page,
    pageSize,
    globalSearch,
    setGlobalSearch,
  } = pagination;

  const currentSchedule = scheduleData?.data;

  // Calculate statistics for all schedules
  const calculateStatistics = () => {

    const totalAmount = currentSchedule?.amount ?? 0;

    // const paidAmount = schedules.reduce((sum, schedule) => {
    //   if (schedule.payment?.status?.toLowerCase() === 'paid' ||
    //     schedule.payment?.status?.toLowerCase() === 'completed') {
    //     return sum + (schedule.payment.amount || 0);
    //   }
    //   return sum;
    // }, 0);

    const paidAmount = currentSchedule?.payment?.amount ?? (currentSchedule?.isPaid ? currentSchedule?.amount : 0) ?? 0;


    return {
      totalAmount,
      paidAmount,
      pendingAmount: totalAmount - paidAmount,
      completionPercentage: totalAmount > 0 ? (paidAmount / totalAmount) * 100 : 0,
    };
  };



  const statistics = calculateStatistics();
  const loanApplication = currentSchedule?.loanApplication;


  if (scheduleError) {
    return (
      <div className="container mx-auto py-8">
        <Card className="p-8 text-center">
          <AlertCircleIcon className="h-16 w-16 text-red-500 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-red-600 mb-4">Error Loading Schedule</h2>
          <p className="text-muted-foreground mb-6">{scheduleError.message}</p>
          <Button asChild>
            <Link href="..">
              <ArrowLeftIcon className="mr-2 h-4 w-4" />
              Back to Schedules
            </Link>
          </Button>
        </Card>
      </div>
    );
  }

  const handleDownloadInvoice = async (invoice: any) => {
    if (!invoice) {
      console.error('No file URL available');
      return;
    }

    setDownloadingInvoice(String(invoice.id));
    try {
      const file = await getProformaInvoice(invoice.invoiceFileUrl || invoice);

      if (file) {
        // Create a URL for the file
        const url = URL.createObjectURL(file);
        objectUrlsRef.current.push(url);

        // Create a temporary anchor element
        const a = document.createElement('a');
        a.href = url;
        a.download = `proof_of_payment_${currentSchedule?.loanApplication?.applicationNumber.replace(/[^a-z0-9]/gi, '_')}_${new Date().toISOString().split('T')[0]}_${currentSchedule?.id}.${file.name.split('.').pop()}`;
        document.body.appendChild(a);
        a.click();

        // Cleanup - remove anchor immediately
        document.body.removeChild(a);

        // Revoke the URL after download starts (with a delay to ensure download completes)
        setTimeout(() => {
          URL.revokeObjectURL(url);
          // Remove from our tracking array
          objectUrlsRef.current = objectUrlsRef.current.filter(u => u !== url);
        }, 5000);
      }
    } catch (error) {
      console.error('Error downloading invoice:', error);
    } finally {
      setDownloadingInvoice(null);
    }
  };

  const handleViewInvoice = async (invoice: any) => {
    // Prevent opening if already viewing this invoice
    if (selectedInvoice?.id === invoice.id && previewOpen) {
      return;
    }

    setSelectedInvoice((invoice as string).toString().slice(1));
    setPreviewOpen(true);
  };

  const handlePrintInvoice = async (invoice: any) => {
    if (!invoice) return;

    try {
      const file = await getProformaInvoice(invoice);
      if (file) {
        const url = URL.createObjectURL(file);
        objectUrlsRef.current.push(url);

        printWindowRef.current = window.open(url);

        if (printWindowRef.current) {
          printWindowRef.current.onload = () => {
            printWindowRef.current?.print();
          };

          // Cleanup after printing (check periodically)
          const checkPrintWindow = setInterval(() => {
            if (printWindowRef.current?.closed) {
              clearInterval(checkPrintWindow);
              URL.revokeObjectURL(url);
              objectUrlsRef.current = objectUrlsRef.current.filter(u => u !== url);
              printWindowRef.current = null;
            }
          }, 1000);
        }
      }
    } catch (error) {
      console.error('Error printing invoice:', error);
    }
  };

  return (
    <div className="container mx-auto py-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
        <div className="flex items-center gap-4">
          <Button variant="outline" size="icon" asChild>
            <Link href="../">
              <ArrowLeftIcon className="h-4 w-4" />
            </Link>
          </Button>
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-3xl font-bold tracking-tight">Repayment Schedule</h1>
              {currentSchedule && (
                <Badge variant="outline" className="text-sm">
                  ID: {currentSchedule.id}
                </Badge>
              )}
            </div>
            <p className="text-muted-foreground">
              {loanApplication?.applicationNumber ?
                `Application: ${loanApplication.applicationNumber}` :
                'Loading details...'
              }
            </p>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column - Current Schedule Details */}
        <div className="lg:col-span-2 space-y-6">
          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="details">Schedule Details</TabsTrigger>
              <TabsTrigger value="payment">Payment Info</TabsTrigger>
              <TabsTrigger value="loan">Request Details</TabsTrigger>
              <TabsTrigger value="all">All Schedules</TabsTrigger>
            </TabsList>

            {/* Schedule Details Tab */}
            <TabsContent value="details" className="space-y-6">
              <ScheduleDetailsTab isLoading={isScheduleLoading} currentSchedule={currentSchedule} />

              {/* Payment Progress */}
              {statistics && (
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <TrendingUpIcon className="h-5 w-5" />
                      Payment Progress
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div>
                        <div className="flex justify-between text-sm mb-1">
                          <span>Payment Progress</span>
                          <span>{statistics.completionPercentage.toFixed(1)}%</span>
                        </div>
                        <Progress value={statistics.completionPercentage} className="h-2" />
                      </div>
                      <div className="grid grid-cols-3 gap-4">
                        <div className="text-center">
                          <p className="text-2xl font-bold text-green-600">
                            {formatCurrency(statistics.paidAmount)}
                          </p>
                          <p className="text-sm text-muted-foreground">Paid</p>
                        </div>
                        <div className="text-center">
                          <p className="text-2xl font-bold text-amber-600">
                            {formatCurrency(statistics.pendingAmount)}
                          </p>
                          <p className="text-sm text-muted-foreground">Pending</p>
                        </div>
                        <div className="text-center">
                          <p className="text-2xl font-bold">
                            {formatCurrency(statistics.totalAmount)}
                          </p>
                          <p className="text-sm text-muted-foreground">Total</p>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}
            </TabsContent>

            {/* Payment Information Tab */}
            <TabsContent value="payment" className="space-y-6">
              <PaymentInfoTab isLoading={isScheduleLoading} currentSchedule={currentSchedule} />
            </TabsContent>

            {/* Loan Details Tab */}
            <TabsContent value="loan" className="space-y-6">
              <LoanDetailsTab isLoading={isScheduleLoading} loanApplication={loanApplication} />
            </TabsContent>

            {/* All Schedules Tab */}
            <TabsContent value="all" className="space-y-6">
              <ScheduleTab id={currentSchedule?.loanApplicationId ?? ""} />
            </TabsContent>
          </Tabs>
        </div>

        {/* Right Column - Statistics & Actions */}
        <div className="space-y-6">



          {/* Quick Actions Card */}
          <Card>
            <CardHeader>
              <CardTitle>Quick Actions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">

              {currentSchedule?.isPaid ? (
                <>
                  <Button variant="outline" className="w-full">
                    <FileTextIcon className="mr-2 h-4 w-4" />
                    Generate Receipt
                  </Button>
                </>
              ) : (
                <>
                  {approveOpen && (
                    <ApprovalModal refetch={refetch} applicationId={currentSchedule?.id ?? 0} isOpen={approveOpen} toggle={approveToggle} />
                  )}
                  {rejectOpen && (
                    <RejectModal refetch={refetch} applicationId={currentSchedule?.id ?? 0} isOpen={rejectOpen} toggle={rejectToggle} />
                  )}
                  <PermissionGuard requiredPermissions={["create_repaymentschedule:id:int/mark-paid"]}>

                    <div className="space-y-3">
                      <div className="space-y-2">
                        <label htmlFor="proofOfPayment" className="text-sm font-medium">
                          Proof of Payment
                        </label>
                        <Input
                          id="proofOfPayment"
                          type="file"
                          accept=".jpg,.jpeg,.png,.pdf,.doc,.docx"
                          onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
                        />
                        <p className="text-xs text-gray-500">
                          Upload proof of payment (JPG, PNG, PDF, DOC)
                        </p>
                      </div>

                      <Button

                        disabled={markAsPaidApi.isPending || currentSchedule?.isPaid || !selectedFile}
                        onClick={async () => {
                          try {
                            const formData = new FormData();
                            if (selectedFile) {
                              formData.append('proofOfPayment', selectedFile);
                            }

                            const payload = {
                              id: currentSchedule?.id || 0,
                              formData: formData
                            };

                            await markAsPaidApi.mutateAsync(payload);
                            refetch()
                            toast.success('Repayment paid successfully');
                            setSelectedFile(null); // Reset file input
                          } catch (error) {
                            toast.error('Failed to mark as paid');
                          }
                        }}
                        className="w-fit"
                      >
                        {markAsPaidApi.isPending ? "Processing..." : "Mark as Paid"}
                      </Button>
                    </div>
                  </PermissionGuard>
                  {currentSchedule?.proofOfPaymentUrl && (<div className="space-y-2 mt-2">
                    <PermissionGuard requiredPermissions={[
                      "create_repaymentschedule:id:int/approve",
                      "create_repaymentschedule:id:int/decline"]}>
                      {currentSchedule?.proofOfPaymentUrl && (
                        <div className="flex items-center justify-between mb-4">

                          <InvoicePreviewModal
                            title='Proof of Payment'
                            selectedInvoice={selectedInvoice}
                            previewOpen={previewOpen}
                            setPreviewOpen={setPreviewOpen}
                            onDownload={handleDownloadInvoice}
                            onPrint={handlePrintInvoice}
                            downloadingInvoice={downloadingInvoice}
                          />


                          <p className='text-sm text-foreground'>View & Download Proof of Payment</p>
                          <div className="flex items-center gap-2">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleViewInvoice(currentSchedule?.proofOfPaymentUrl)}
                              className="h-8 px-2"
                            >
                              <Eye className="h-4 w-4" />
                              <span className="sr-only">View</span>
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleDownloadInvoice(currentSchedule?.proofOfPaymentUrl)}
                              disabled={downloadingInvoice != null}
                              className="h-8 px-2"
                            >
                              {downloadingInvoice ? (
                                <div className="h-4 w-4 animate-spin rounded-full border-2 border-gray-300 border-t-gray-900" />
                              ) : (
                                <Download className="h-4 w-4" />
                              )}
                              <span className="sr-only">Download</span>
                            </Button>
                          </div>
                        </div>)}
                      <p className='text-lg font-semibold '>Pending Approval Action</p>

                      <div className='flex gap-2 items-center'>
                        <Button variant={"outline"} onClick={() => approveToggle()}>
                          Approve
                        </Button>
                        <Button variant={"destructiveOutline"} className='text-destructive' onClick={() => rejectToggle()}>
                          Reject
                        </Button>
                      </div>
                    </PermissionGuard>
                  </div>)}
                </>
              )}
            </CardContent>
          </Card>

          {/* Timeline Card */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUpIcon className="h-5 w-5" />
                Timeline
              </CardTitle>
            </CardHeader>
            <CardContent>
              {currentSchedule ? (
                <div className="space-y-4">
                  <div className="space-y-2">
                    <p className="text-sm font-medium">Schedule Created</p>
                    <p className="text-xs text-muted-foreground">
                      {formatDate(currentSchedule.createdAt)}
                    </p>
                  </div>
                  {currentSchedule.updatedAt && (
                    <div className="space-y-2">
                      <p className="text-sm font-medium">Last Updated</p>
                      <p className="text-xs text-muted-foreground">
                        {formatDate(currentSchedule.updatedAt)}
                      </p>
                    </div>
                  )}
                  {(currentSchedule.payment?.createdAt || currentSchedule.manualPaidAt) && (
                    <div className="space-y-2">
                      <p className="text-sm font-medium">Payment Initiated</p>
                      <p className="text-xs text-muted-foreground">
                        {formatDate(currentSchedule.payment?.createdAt || currentSchedule.manualPaidAt)}
                      </p>
                    </div>
                  )}
                  {currentSchedule.archivedAt && (
                    <div className="space-y-2">
                      <p className="text-sm font-medium">Archived</p>
                      <p className="text-xs text-muted-foreground">
                        {formatDate(currentSchedule.archivedAt)}
                      </p>
                    </div>
                  )}
                </div>
              ) : null}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default RepaymentScheduleDetailPage;
