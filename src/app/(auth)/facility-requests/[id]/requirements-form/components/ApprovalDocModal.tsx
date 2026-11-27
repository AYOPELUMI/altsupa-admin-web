'use client';

import { useState, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';
import { FileText, Download, Pencil } from 'lucide-react';
import { PDFAnnotator } from './PDFAnnotator';
import { Requirement } from '../../../api/get-all-loan-applications';

interface ApprovalDocModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** The global_standing_instruction requirement this form targets */
  gsiRequirement: Requirement | undefined;
  /** Called with the annotated PDF file + the target requirement id */
  onSave: (requirementId: number, file: File) => Promise<void>;
  getApprovalDoc?: () => Promise<File | null>;
  isFetchingDoc: boolean;
  localFile?: File | null
}

type Step = 'options' | 'annotate';

export function ApprovalDocModal({
  open,
  onOpenChange,
  gsiRequirement,
  onSave,
  getApprovalDoc,
  localFile,
  isFetchingDoc,
}: ApprovalDocModalProps) {
  const [step, setStep] = useState<Step>('options');
  const [docFile, setDocFile] = useState<File | null>(null);
  const [isLoadingDoc, setIsLoadingDoc] = useState(false);

  // Reset on close
  useEffect(() => {
    if (!open) {
      setStep('options');
      setDocFile(null);
      setIsLoadingDoc(false);
    }
  }, [open]);
  console.log({ localFile })
  const fetchDoc = async () => {
    setIsLoadingDoc(true);
    const file = await getApprovalDoc?.();
    console.log({ file })
    setIsLoadingDoc(false);
    return file;
  };

  const handleView = async () => {
    const file = localFile ? localFile : await fetchDoc();
    console.log({ file })
    if (file) {
      setDocFile(file);
      setStep('annotate');
    }
  };

  const handleDownload = async () => {
    const file = localFile ? localFile : await fetchDoc();
    if (!file) return;
    const url = URL.createObjectURL(file);
    const a = document.createElement('a');
    a.href = url;
    a.download = file.name;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleAnnotatorSave = async (annotatedFile: File) => {
    if (!gsiRequirement) return;
    await onSave(gsiRequirement.id, annotatedFile);
  };

  const busy = isLoadingDoc || isFetchingDoc;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className={
          step === 'annotate'
            ? 'max-w-4xl max-h-[95vh] overflow-hidden flex flex-col'
            : 'max-w-md'
        }
      >
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5" />
            Requirements Form
          </DialogTitle>
          {step === 'options' && (
            <DialogDescription>
              Download the blank form or open it here to fill and submit directly.
            </DialogDescription>
          )}
        </DialogHeader>

        {/* ── Step 1: Options ─────────────────────────────── */}
        {step === 'options' && (
          <div className="flex flex-col gap-5 pt-2">
            {!gsiRequirement ? (
              <p className="text-sm text-amber-600 text-center py-4">
                No pending GSI requirement found.
              </p>
            ) : (
              <div className="flex gap-3 justify-center pb-2">
                <Button variant="outline" onClick={handleDownload} disabled={busy}>
                  {busy ? (
                    <Spinner className="mr-2 h-4 w-4" />
                  ) : (
                    <Download className="mr-2 h-4 w-4" />
                  )}
                  Download Blank Form
                </Button>

                <Button onClick={handleView} disabled={busy}>
                  {busy ? (
                    <Spinner className="mr-2 h-4 w-4" />
                  ) : (
                    <Pencil className="mr-2 h-4 w-4" />
                  )}
                  Open & Fill Form
                </Button>
              </div>
            )}
          </div>
        )}

        {/* ── Step 2: Annotate ─────────────────────────────── */}
        {step === 'annotate' && docFile && (
          <div className="flex-1 overflow-auto min-h-0">
            <PDFAnnotator
              pdfFile={docFile}
              onSave={handleAnnotatorSave}
              onCancel={() => setStep('options')}
              isSaving={false}
            />
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
