'use client';

import { useEffect, useState } from 'react';
import { X, Printer, Download, FileText } from 'lucide-react';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { formatCurrency, dateFormatter } from '@/lib/utils';
import { useGetProformaInvoice } from '../api/get-preforma-invoice-file';
import { API_KEYS } from '@/constant/apis';
import { ProformaInvoice } from '../api/get-all-loan-applications';



interface InvoicePreviewModalProps {
    title?: string;
    selectedInvoice: ProformaInvoice | null | any;
    previewOpen: boolean;
    setPreviewOpen: (open: boolean) => void;
    onDownload: (invoice: ProformaInvoice) => void;
    onPrint: (invoice: ProformaInvoice) => void;
    downloadingInvoice: string | null;
}

export default function InvoicePreviewModal({
    title,
    selectedInvoice,
    previewOpen,
    setPreviewOpen,
    onDownload,
    onPrint,
    downloadingInvoice
}: InvoicePreviewModalProps) {
    const [objectUrl, setObjectUrl] = useState<string | null>(null);
    const [loading, setLoading] = useState(true);
    const { getProformaInvoice } = useGetProformaInvoice();

    console.log({ previewOpen })
    // Load invoice for preview only once when modal opens
    // Change the useEffect dependencies:
    useEffect(() => {
        let mounted = true;
        let url: string | null = null;

        const loadInvoice = async () => {
            if (!selectedInvoice) return;

            setLoading(true);
            try {
                const file = await getProformaInvoice(selectedInvoice.invoiceFileUrl || selectedInvoice);
                if (file) {
                    const newUrl = URL.createObjectURL(file);
                    url = newUrl;
                    setObjectUrl(newUrl);
                }
            } catch (error) {
                console.error('Error loading invoice for preview:', error);
            } finally {
                if (mounted) {
                    setLoading(false);
                }
            }
        };

        if (previewOpen && (selectedInvoice?.invoiceFileUrl || selectedInvoice)) {
            console.log({ 'Loading invoice for preview': selectedInvoice });
            loadInvoice();
        }

        return () => {
            mounted = false;
            if (url) {
                URL.revokeObjectURL(url);
            }
        };
        // Only depend on specific properties that actually need to trigger reload
    }, [previewOpen, selectedInvoice?.invoiceFileUrl]); // Remove getProformaInvoice if it's stable

    if (!selectedInvoice) return null;

    const fileExtension = (selectedInvoice.invoiceFileUrl || selectedInvoice)?.split('.').pop()?.toLowerCase();
    const isPDF = fileExtension === 'pdf';
    console.log({ fileExtension });
    const isImage = ['jpg', 'jpeg', 'png', 'gif', 'webp', 'bmp'].includes(fileExtension || '');

    return (
        <Dialog open={previewOpen} onOpenChange={setPreviewOpen}>
            <DialogContent className="max-w-4xl max-h-[90vh] overflow-hidden flex flex-col">
                <DialogHeader>
                    <DialogTitle className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                            <FileText className="h-5 w-5" />
                            {title ?? `${selectedInvoice.productName} - Proforma Invoice`}
                        </div>
                    </DialogTitle>
                    {!title && (<DialogDescription>
                        Vendor: {selectedInvoice.vendorName} • Amount: {formatCurrency(selectedInvoice.totalAmount)}
                    </DialogDescription>)}
                </DialogHeader>

                <div className="flex-1 overflow-auto">
                    {!title && (<div className="mb-4 p-4 bg-gray-50 rounded-lg">
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <p className="text-sm text-gray-600">Product:</p>
                                <p className="font-medium">{selectedInvoice.productName}</p>
                            </div>
                            <div>
                                <p className="text-sm text-gray-600">Vendor:</p>
                                <p className="font-medium">{selectedInvoice.vendorName}</p>
                            </div>
                            <div>
                                <p className="text-sm text-gray-600">Contact:</p>
                                <p className="font-medium">{selectedInvoice.vendorContact || 'N/A'}</p>
                            </div>
                            <div>
                                <p className="text-sm text-gray-600">Invoice Status:</p>
                                <Badge variant="outline" className="bg-gray-100 text-gray-800">
                                    {selectedInvoice.status}
                                </Badge>
                            </div>
                            <div>
                                <p className="text-sm text-gray-600">Total Amount:</p>
                                <p className="font-medium text-lg">{formatCurrency(selectedInvoice.totalAmount)}</p>
                            </div>
                            <div>
                                <p className="text-sm text-gray-600">Created:</p>
                                <p className="font-medium">{dateFormatter(selectedInvoice.createdAt)}</p>
                            </div>
                        </div>
                    </div>)}

                    <div className="border rounded-lg overflow-hidden">
                        {loading ? (
                            <div className="flex items-center justify-center h-[500px] bg-gray-100">
                                <div className="text-center">
                                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-900 mx-auto mb-4"></div>
                                    <p className="text-gray-600">Loading invoice preview...</p>
                                </div>
                            </div>
                        ) : objectUrl ? (
                            isPDF ? (
                                <iframe
                                    src={objectUrl}
                                    className="w-full h-[500px]"
                                    title="PDF Preview"
                                    onLoad={() => setLoading(false)}
                                />
                            ) : isImage ? (
                                <div className="flex items-center justify-center bg-gray-100 p-4">
                                    <img
                                        src={objectUrl}
                                        alt="Invoice Preview"
                                        className="max-w-full max-h-[500px] object-contain"
                                        onLoad={() => setLoading(false)}
                                        onError={(e) => {
                                            console.error('Failed to load image preview');
                                            setLoading(false);
                                        }}
                                    />
                                </div>
                            ) : (
                                <div className="flex items-center justify-center h-[500px] bg-gray-100">
                                    <div className="text-center">
                                        <FileText className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                                        <p className="text-gray-600">File format not supported for preview</p>
                                        <p className="text-sm text-gray-500 mt-2">Please download to view</p>
                                    </div>
                                </div>
                            )
                        ) : (
                            <div className="flex items-center justify-center h-[500px] bg-gray-100">
                                <div className="text-center">
                                    <FileText className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                                    <p className="text-gray-600">Failed to load preview</p>
                                    <p className="text-sm text-gray-500 mt-2">Please try downloading the file</p>
                                </div>
                            </div>
                        )}
                    </div>

                    {selectedInvoice.reviewNotes && (
                        <div className="mt-4 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                            <p className="text-sm font-medium text-yellow-800">Review Notes:</p>
                            <p className="text-sm text-yellow-700 mt-1">{selectedInvoice.reviewNotes}</p>
                        </div>
                    )}
                </div>

                <div className="flex justify-end gap-2 pt-4 border-t">
                    <Button
                        variant="outline"
                        onClick={() => onPrint(selectedInvoice)}
                        disabled={loading || Number(downloadingInvoice) === selectedInvoice.id}
                    >
                        <Printer className="mr-2 h-4 w-4" />
                        Print
                    </Button>
                    <Button
                        variant="outline"
                        onClick={() => onDownload(selectedInvoice)}
                        disabled={loading || Number(downloadingInvoice) === selectedInvoice.id}
                    >
                        {Number(downloadingInvoice) === selectedInvoice.id ? (
                            <>
                                <div className="mr-2 h-4 w-4 animate-spin rounded-full border-2 border-gray-300 border-t-gray-900" />
                                Downloading...
                            </>
                        ) : (
                            <>
                                <Download className="mr-2 h-4 w-4" />
                                Download
                            </>
                        )}
                    </Button>
                </div>
            </DialogContent>
        </Dialog>
    );
}