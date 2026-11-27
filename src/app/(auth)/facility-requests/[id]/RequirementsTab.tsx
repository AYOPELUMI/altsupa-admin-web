'use client';

import { useState } from 'react';
import { Eye, Download, CheckCircle2, AlertCircle, FileText, CreditCard } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { LoanApplication, Requirement } from '../api/get-all-loan-applications';
import { useGetProformaInvoice } from '../api/get-preforma-invoice-file';
import InvoicePreviewModal from './InvoicePreviewModal';

interface RequirementsTabProps {
    loanRequest: LoanApplication;
}

export default function RequirementsTab({ loanRequest }: RequirementsTabProps) {
    const [previewDocUrl, setPreviewDocUrl] = useState<string | null>(null);
    const [previewOpen, setPreviewOpen] = useState(false);
    const [downloadingId, setDownloadingId] = useState<number | null>(null);

    const { getProformaInvoice } = useGetProformaInvoice();

    const handleView = (documentUrl: string) => {
        setPreviewDocUrl(documentUrl);
        setPreviewOpen(true);
    };

    const handleDownload = async (req: Requirement) => {
        if (!req.documentUrl) return;
        setDownloadingId(req.id);
        try {
            const file = await getProformaInvoice(req.documentUrl);
            if (file) {
                const url = URL.createObjectURL(file);
                const a = document.createElement('a');
                a.href = url;
                a.download = `${req.name.replace(/[^a-z0-9]/gi, '_')}.${file.name.split('.').pop()}`;
                document.body.appendChild(a);
                a.click();
                document.body.removeChild(a);
                setTimeout(() => URL.revokeObjectURL(url), 5000);
            }
        } finally {
            setDownloadingId(null);
        }
    };

    const requirements = loanRequest.requirements ?? [];

    return (
        <>
            <Card>
                <CardHeader>
                    <CardTitle>Requirements</CardTitle>
                    <CardDescription>
                        {requirements.filter(r => r.status === 'SATISFIED').length} of {requirements.length} requirement(s) satisfied
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    {requirements.length > 0 ? (
                        <div className="space-y-3">
                            {requirements.map((req, index) => (
                                <div key={req.id}>
                                    <div className="flex items-start justify-between gap-4 py-3">
                                        <div className="flex-1 space-y-1">
                                            <div className="flex items-center gap-2 flex-wrap">
                                                <span className="font-medium text-sm">{req.name}</span>
                                                <Badge variant="outline" className={req.mandatory ? 'border-red-300 text-red-700 bg-red-50' : 'border-gray-300 text-gray-600 bg-gray-50'}>
                                                    {req.mandatory ? 'Required' : 'Optional'}
                                                </Badge>
                                                {req.status === 'SATISFIED' ? (
                                                    <Badge variant="outline" className="border-green-300 text-green-700 bg-green-50 flex items-center gap-1">
                                                        <CheckCircle2 className="h-3 w-3" />
                                                        Satisfied
                                                    </Badge>
                                                ) : (
                                                    <Badge variant="outline" className="border-amber-300 text-amber-700 bg-amber-50 flex items-center gap-1">
                                                        <AlertCircle className="h-3 w-3" />
                                                        Pending
                                                    </Badge>
                                                )}
                                            </div>
                                            {req.description && (
                                                <p className="text-sm text-muted-foreground">{req.description}</p>
                                            )}
                                            <div className="flex items-center gap-4 text-xs text-muted-foreground pt-1">
                                                <span className="flex items-center gap-1">
                                                    {req.satisfactionType === 'DOCUMENT_UPLOAD' ? (
                                                        <FileText className="h-3 w-3" />
                                                    ) : (
                                                        <CreditCard className="h-3 w-3" />
                                                    )}
                                                    {req.satisfactionType}
                                                </span>
                                                <span className="capitalize">{req.requirementCategory}</span>
                                            </div>
                                        </div>

                                        {req.satisfactionType === 'DOCUMENT_UPLOAD' && req.documentUrl && (
                                            <div className="flex items-center gap-2 shrink-0">
                                                <Button
                                                    variant="ghost"
                                                    size="sm"
                                                    className="h-8 px-2"
                                                    onClick={() => handleView(req.documentUrl!)}
                                                >
                                                    <Eye className="h-4 w-4" />
                                                    <span className="sr-only">View</span>
                                                </Button>
                                                <Button
                                                    variant="ghost"
                                                    size="sm"
                                                    className="h-8 px-2"
                                                    disabled={downloadingId === req.id}
                                                    onClick={() => handleDownload(req)}
                                                >
                                                    {downloadingId === req.id ? (
                                                        <div className="h-4 w-4 animate-spin rounded-full border-2 border-gray-300 border-t-gray-900" />
                                                    ) : (
                                                        <Download className="h-4 w-4" />
                                                    )}
                                                    <span className="sr-only">Download</span>
                                                </Button>
                                            </div>
                                        )}
                                    </div>
                                    {index < requirements.length - 1 && <Separator />}
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="text-center py-8 text-muted-foreground">
                            <FileText className="h-12 w-12 mx-auto mb-4 text-gray-400" />
                            <p className="text-lg font-medium">No requirements found</p>
                        </div>
                    )}
                </CardContent>
            </Card>

            <InvoicePreviewModal
                title="Requirement Document"
                selectedInvoice={previewDocUrl}
                previewOpen={previewOpen}
                setPreviewOpen={setPreviewOpen}
                onDownload={() => {}}
                onPrint={() => {}}
                downloadingInvoice={null}
            />
        </>
    );
}
