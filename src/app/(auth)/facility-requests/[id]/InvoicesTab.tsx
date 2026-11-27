'use client';

import { useState, useRef, useEffect } from 'react';
import { Eye, Download, FileText } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { formatCurrency, dateFormatter } from '@/lib/utils';
import { useGetProformaInvoice } from '../api/get-preforma-invoice-file';
import { getFileIcon, getStatusConfig } from './status-config';
import { FaFileImage, FaFilePdf, FaFileInvoice } from 'react-icons/fa';
import InvoicePreviewModal from './InvoicePreviewModal';
import { LoanApplication } from '../api/get-all-loan-applications';

interface InvoicesTabProps {
    loanRequest: LoanApplication;
}

export default function InvoicesTab({ loanRequest }: InvoicesTabProps) {
    const [selectedInvoice, setSelectedInvoice] = useState<any | null>(null);
    const [previewOpen, setPreviewOpen] = useState(false);
    const [downloadingInvoice, setDownloadingInvoice] = useState<string | null>(null);

    // Store created object URLs for cleanup
    const objectUrlsRef = useRef<string[]>([]);
    const printWindowRef = useRef<Window | null>(null);

    const { getProformaInvoice } = useGetProformaInvoice();

    // Cleanup function for object URLs
    const cleanupObjectUrls = () => {
        objectUrlsRef.current.forEach(url => {
            URL.revokeObjectURL(url);
        });
        objectUrlsRef.current = [];
    };

    // Cleanup on unmount
    useEffect(() => {
        return () => {
            cleanupObjectUrls();
            // Close print window if it's still open
            if (printWindowRef.current && !printWindowRef.current.closed) {
                printWindowRef.current.close();
            }
        };
    }, []);

    const handleDownloadInvoice = async (invoice: any) => {
        if (!invoice?.invoiceFileUrl) {
            console.error('No file URL available');
            return;
        }

        setDownloadingInvoice(String(invoice.id));
        try {
            const file = await getProformaInvoice(invoice.invoiceFileUrl);

            if (file) {
                // Create a URL for the file
                const url = URL.createObjectURL(file);
                objectUrlsRef.current.push(url);

                // Create a temporary anchor element
                const a = document.createElement('a');
                a.href = url;
                a.download = `invoice_${invoice.productName.replace(/[^a-z0-9]/gi, '_')}_${new Date().toISOString().split('T')[0]}.${file.name.split('.').pop()}`;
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

        setSelectedInvoice(invoice);
        setPreviewOpen(true);
    };

    const handlePrintInvoice = async (invoice: any) => {
        if (!invoice?.invoiceFileUrl) return;

        try {
            const file = await getProformaInvoice(invoice.invoiceFileUrl);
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
        <>
            <Card>
                <CardHeader>
                    <CardTitle>Proforma Invoices</CardTitle>
                    <CardDescription>
                        {loanRequest.proformaInvoices?.length || 0} invoice(s) attached
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    {loanRequest.proformaInvoices && loanRequest.proformaInvoices.length > 0 ? (
                        <div className="space-y-4">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {loanRequest.proformaInvoices.map((invoice) => (
                                    <Card key={invoice.id} className="overflow-hidden hover:shadow-md transition-shadow">
                                        <CardContent className="pt-6">
                                            <div className="flex items-start justify-between mb-3">
                                                <div className="flex items-center gap-3">
                                                    {getFileIcon(invoice.invoiceFileUrl || '') === 'pdf' ? (
                                                        <FaFilePdf className="h-5 w-5 text-red-600" />
                                                    ) : getFileIcon(invoice.invoiceFileUrl || '') === 'image' ? (
                                                        <FaFileImage className="h-5 w-5 text-blue-600" />
                                                    ) : (
                                                        <FaFileInvoice className="h-5 w-5 text-gray-600" />
                                                    )}
                                                    <div>
                                                        <h4 className="font-medium text-gray-900">{invoice.productName}</h4>
                                                        <p className="text-sm text-gray-600">{invoice.vendorName}</p>
                                                    </div>
                                                </div>
                                                <Badge variant="outline" className={getStatusConfig(invoice.status).color}>
                                                    {invoice.status}
                                                </Badge>
                                            </div>

                                            <div className="space-y-2 mb-3">
                                                <div className="flex justify-between text-sm">
                                                    <span className="text-gray-600">Amount:</span>
                                                    <span className="font-medium">{formatCurrency(invoice.totalAmount)}</span>
                                                </div>
                                                <div className="flex justify-between text-sm">
                                                    <span className="text-gray-600">Vendor Contact:</span>
                                                    <span className="font-medium">{invoice.vendorContact || 'N/A'}</span>
                                                </div>
                                                {invoice.reviewedBy && (
                                                    <div className="flex justify-between text-sm">
                                                        <span className="text-gray-600">Reviewed By:</span>
                                                        <span className="font-medium">User ID: {invoice.reviewedBy}</span>
                                                    </div>
                                                )}
                                                {invoice.reviewNotes && (
                                                    <div className="text-sm mt-2 p-2 bg-gray-50 rounded">
                                                        <span className="font-medium text-gray-600">Notes: </span>
                                                        <span className="text-gray-700">{invoice.reviewNotes}</span>
                                                    </div>
                                                )}
                                            </div>

                                            <Separator className="my-3" />

                                            <div className="flex items-center justify-between">
                                                <div className="text-sm text-gray-500">
                                                    <div>Created: {dateFormatter(invoice.createdAt)}</div>
                                                    {invoice.reviewedAt && (
                                                        <div>Reviewed: {dateFormatter(invoice.reviewedAt)}</div>
                                                    )}
                                                </div>

                                                <div className="flex items-center gap-2">
                                                    <Button
                                                        variant="ghost"
                                                        size="sm"
                                                        onClick={() => handleViewInvoice(invoice)}
                                                        className="h-8 px-2"
                                                    >
                                                        <Eye className="h-4 w-4" />
                                                        <span className="sr-only">View</span>
                                                    </Button>
                                                    <Button
                                                        variant="ghost"
                                                        size="sm"
                                                        onClick={() => handleDownloadInvoice(invoice)}
                                                        disabled={downloadingInvoice === String(invoice.id)}
                                                        className="h-8 px-2"
                                                    >
                                                        {downloadingInvoice === String(invoice.id) ? (
                                                            <div className="h-4 w-4 animate-spin rounded-full border-2 border-gray-300 border-t-gray-900" />
                                                        ) : (
                                                            <Download className="h-4 w-4" />
                                                        )}
                                                        <span className="sr-only">Download</span>
                                                    </Button>
                                                </div>
                                            </div>
                                        </CardContent>
                                    </Card>
                                ))}
                            </div>

                            <Alert className="bg-blue-50 border-blue-200">
                                <AlertDescription className="text-blue-800">
                                    Click the eye icon to preview invoices or the download icon to save them locally.
                                </AlertDescription>
                            </Alert>
                        </div>
                    ) : (
                        <div className="text-center py-8 text-gray-500">
                            <FileText className="h-12 w-12 mx-auto mb-4 text-gray-400" />
                            <p className="text-lg font-medium">No proforma invoices attached</p>
                            <p className="text-sm mt-2">Upload invoices to complete the facility application process</p>
                        </div>
                    )}
                </CardContent>
            </Card>

            <InvoicePreviewModal
                selectedInvoice={selectedInvoice}
                previewOpen={previewOpen}
                setPreviewOpen={setPreviewOpen}
                onDownload={handleDownloadInvoice}
                onPrint={handlePrintInvoice}
                downloadingInvoice={downloadingInvoice}
            />
        </>
    );
}