// app/loans/[id]/acceptance/page.tsx
'use client';
import { Button } from '@/components/ui/button';
import { useCallback, useState } from 'react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { useRouter } from 'next/navigation';
import { RequirementItem } from './components/RequirementItem';
import { useParams } from 'next/navigation';
import { useGetALoanApplicationApi } from '../../api/get-a-loan-application';
import { Spinner } from '@/components/ui/spinner';
import toast from 'react-hot-toast';
import { useAcceptUserLoanAcceptanceApi } from '../../api/user-loan-acceptance-accept';
import { useUploadLoanApplicationRequirementApi } from '../../api/uplaod-loan-application-requirement';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import { useRejectUserLoanAcceptanceApi } from '../../api/user-loan-acceptance-reject';

// Local file storage type
export interface LocalFile {
  id: number;
  file: File;
  requirementId: number;
  uploadedAt: Date;
}

export default function LoanAcceptancePage() {
  const router = useRouter();
  const params = useParams();
  const id = params?.id as string ?? "";
  const { data: loanRequest, isLoading, error, refetch } = useGetALoanApplicationApi(id);
  const uploadFile = useUploadLoanApplicationRequirementApi()
  const { mutateAsync: submitApplication, isPending: isSubmitting } = useAcceptUserLoanAcceptanceApi();
  const rejectAcceptance = useRejectUserLoanAcceptanceApi()

  // Local state for files not yet uploaded to backend
  const [localFiles, setLocalFiles] = useState<LocalFile[]>([]);
  const [uploadProgress, setUploadProgress] = useState<Record<string, number>>({});

  // UI state
  const [isConfirmModalOpen, setIsConfirmModalOpen] = useState(false);
  const [isRejectModalOpen, setIsRejectModalOpen] = useState(false);
  const [rejectReason, setRejectReason] = useState('');
  const [isConfirmChecked, setIsConfirmChecked] = useState(false);

  const requirements = loanRequest?.requirements ?? [];

  const isRequirementDone = useCallback((req: (typeof requirements)[number]) => {
    // Backend already marked it done (both statuses used depending on type)
    if (req.status === 'SATISFIED' || req.status === 'COMPLETED') return true;
    // Document upload: a local file is staged and ready to submit
    if (req.satisfactionType === 'DOCUMENT_UPLOAD') {
      return localFiles.some(f => f.requirementId === req.id);
    }
    return false;
  }, [localFiles]);

  const areAllMandatoryCompleted = useCallback(() => {
    if (requirements.length === 0) return false;
    return requirements.filter((req) => req.mandatory).every(isRequirementDone);
  }, [requirements, isRequirementDone]);

  const getCompletionPercentage = useCallback(() => {
    if (requirements.length === 0) return 0;
    const mandatory = requirements.filter((req) => req.mandatory);
    const done = mandatory.filter(isRequirementDone).length;
    return Math.round((done / mandatory.length) * 100);
  }, [requirements, isRequirementDone]);

  const handleFileSelect = (requirementId: number, file: File) => {
    // Remove any existing file for this requirement
    setLocalFiles(prev => prev.filter(f => f.requirementId !== requirementId));

    // Add new file
    setLocalFiles(prev => [...prev, {
      id: requirementId,
      file,
      requirementId,
      uploadedAt: new Date()
    }]);

    toast.success(`File added, ${file.name} will be uploaded when you submit.`);
  };

  const handleRemoveFile = (requirementId: number) => {
    setLocalFiles(prev => prev.filter(f => f.requirementId !== requirementId));
    toast.success("File has been removed from your submission.");
  };

  // Upload all local files to backend
  const uploadLocalFiles = async (): Promise<boolean> => {
    if (localFiles.length === 0) return true;

    try {
      // Upload files one by one to track progress
      for (const localFile of localFiles) {
        const fileFormData = new FormData();
        fileFormData.append('File', localFile.file);

        await uploadFile.mutateAsync({
          id: localFile.requirementId.toString(),
          formData: fileFormData,
        });
      }

      // Clear local files after successful uploads
      setLocalFiles([]);
      setUploadProgress({});

      // Refresh the loan application data to get updated requirement statuses
      await refetch();

      return true;
    } catch (error) {
      console.error('File upload failed:', error);
      toast.error('Failed to upload some files. Please try again.');
      return false;
    }
  };

  const handleSubmitClick = () => {
    // First check if all mandatory requirements are completed
    if (!isMandatoryCompleted) {
      toast.error('Please complete all required items before submitting.');
      return;
    }

    // Open confirmation modal
    setIsConfirmModalOpen(true);
  };

  const handleConfirmSubmit = async () => {
    if (!isConfirmChecked) {
      toast.error('Please confirm that you have verified all information.');
      return;
    }
    setIsConfirmModalOpen(false);

    try {
      // Step 1: Upload all local files first
      if (localFiles.length > 0) {
        toast.loading('Uploading files...', { id: 'upload-files' });

        const uploadSuccess = await uploadLocalFiles();

        if (!uploadSuccess) {
          toast.error('File upload failed. Please try again.', { id: 'upload-files' });
          return;
        }

        toast.success('Files uploaded successfully!', { id: 'upload-files' });
      }

      // Step 2: Submit the acceptance (now with all files already on backend)
      toast.loading('Submitting your acceptance...', { id: 'submit-acceptance' });

      await submitApplication({
        id,
      });

      toast.success('Loan application submitted successfully!', { id: 'submit-acceptance' });

      // Redirect to success page or loan details
      router.push(`/facility-requests/${id}/`);

    } catch (error) {
      console.error('Submission failed:', error);
      toast.error('Failed to submit application. Please try again.', { id: 'submit-acceptance' });
    }
  };

  const handleRejectClick = () => {
    setIsRejectModalOpen(true);
  };

  const handleConfirmReject = async () => {
    if (!rejectReason.trim()) {
      toast.error('Please provide a reason for rejection.');
      return;
    }

    setIsRejectModalOpen(false);

    try {
      toast.loading('Submitting rejection...', { id: 'reject-application' });

      await rejectAcceptance.mutateAsync({
        id,
        reason: rejectReason
      });

      toast.success('Application rejected successfully.', { id: 'reject-application' });

      // Redirect to loan list or appropriate page
      router.push(`/facility-requests/${id}`);

    } catch (error) {
      console.error('Rejection failed:', error);
      toast.error('Failed to reject application. Please try again.', { id: 'reject-application' });
    }
  };

  const completionPercentage = getCompletionPercentage();
  const isMandatoryCompleted = areAllMandatoryCompleted();
  const pendingUploads = localFiles.length;

  if (isLoading) {
    return (
      <div className="p-6 space-y-6">
        <div className="flex items-center gap-4">
          <Skeleton className="h-10 w-32" />
          <Skeleton className="h-8 w-64" />
        </div>
        <Skeleton className="h-48 w-full" />
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-96 w-full" />
      </div>
    );
  }

  // Handle error state - return early but after all hooks
  if (error || !loanRequest) {
    return (
      <Card className="p-6">
        <CardHeader>
          <CardTitle className="text-red-600">Error Loading Request Application</CardTitle>
          <CardDescription>
            Unable to load request application details. Please try again.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-x-4">
          <Button variant="secondary" onClick={() => router.back()}>
            Go Back
          </Button>
          <Button onClick={() => refetch()}>
            Try Again
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <main className="min-h-screen bg-neutral-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto">
        {/* Header Section */}
        <div className="mb-8">
          <h1 className="text-3xl md:text-4xl font-bold text-neutral-900 mb-2">
            Request Acceptance
          </h1>
          <p className="text-lg text-neutral-600">
            Complete all required items to finalize your request application
          </p>
        </div>

        {/* Progress Section */}
        <div className="bg-white rounded-lg border border-neutral-200 p-6 mb-8 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-lg font-semibold text-neutral-900">Completion Progress</h2>
            <span className="text-sm font-medium text-neutral-600">{completionPercentage}%</span>
          </div>
          <div className="w-full bg-neutral-200 rounded-full h-2 overflow-hidden">
            <div
              className="bg-green-500 h-full rounded-full transition-all duration-500"
              style={{ width: `${completionPercentage}%` }}
            />
          </div>
          {pendingUploads > 0 && (
            <p className="text-sm text-amber-600 mt-2">
              ⚡ {pendingUploads} file{pendingUploads > 1 ? 's' : ''} ready to upload
            </p>
          )}
        </div>

        {/* Requirements Section */}
        <div className="bg-white rounded-lg border border-neutral-200 p-6 mb-8 shadow-sm">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-semibold text-neutral-900">Requirements</h2>
          </div>
          <div className="space-y-6">
            {requirements.map((requirement) => (
              <RequirementItem
                key={requirement.id}
                requirement={requirement}
                localFile={localFiles.find(f => f.requirementId === requirement.id)}
                uploadProgress={uploadProgress[requirement.id]}
                onFileSelect={(file) => handleFileSelect(requirement.id, file)}
                onFileRemove={() => handleRemoveFile(requirement.id)}
                onStatusChange={() => {
                  refetch()
                }}
              />
            ))}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="bg-white rounded-lg border border-neutral-200 p-6 shadow-sm">
          <div className="mb-4">
            <p className="text-sm text-neutral-600 mb-2">
              {isMandatoryCompleted
                ? pendingUploads > 0
                  ? `✓ All items completed. ${pendingUploads} file${pendingUploads > 1 ? 's' : ''} ready to upload.`
                  : '✓ All required items have been completed.'
                : `${requirements.filter((r) => r.mandatory && !isRequirementDone(r)).length} required items remaining.`}
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 justify-between">
            <div className="flex gap-3">
              <Button
                variant="destructive"
                onClick={handleRejectClick}
                disabled={isSubmitting}
              >
                Reject Application
              </Button>


            </div>

            <Button
              onClick={handleSubmitClick}
              disabled={!isMandatoryCompleted || isSubmitting}
              className="w-full sm:w-auto"
            >
              {(isSubmitting || uploadFile.isPending) ? (
                <>
                  <Spinner className="mr-2 h-4 w-4" />
                  Processing...
                </>
              ) : pendingUploads > 0 ? (
                `Upload ${pendingUploads} file${pendingUploads > 1 ? 's' : ''} & Submit`
              ) : (
                'Submit Request Acceptance'
              )}
            </Button>
          </div>

          <p className="text-xs text-neutral-500 mt-3 text-center">
            By submitting, you agree to the Request terms and conditions
          </p>
        </div>
      </div>

      {/* Confirmation Modal */}
      <Dialog open={isConfirmModalOpen} onOpenChange={setIsConfirmModalOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Confirm Submission</DialogTitle>
            <DialogDescription>
              Please verify that all information provided is accurate and complete.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="flex items-start space-x-3">
              <Checkbox
                id="confirm-check"
                checked={isConfirmChecked}
                onCheckedChange={(checked) => setIsConfirmChecked(checked as boolean)}
              />
              <Label
                htmlFor="confirm-check"
                className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
              >
                I confirm that all the information and documents I have provided are accurate, complete, and truthful. I understand that providing false information may result in rejection or legal consequences.
              </Label>
            </div>
          </div>

          <DialogFooter className="sm:justify-between">
            <Button
              variant="outline"
              onClick={() => {
                setIsConfirmModalOpen(false);
                setIsConfirmChecked(false);
              }}
            >
              Cancel
            </Button>
            <Button
              onClick={handleConfirmSubmit}
              disabled={!isConfirmChecked || isSubmitting}
            >
              {isSubmitting ? (
                <>
                  <Spinner className="mr-2 h-4 w-4" />
                  Processing...
                </>
              ) : (
                'Confirm & Submit'
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Rejection Modal */}
      <Dialog open={isRejectModalOpen} onOpenChange={setIsRejectModalOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-destructive">Reject Application</DialogTitle>
            <DialogDescription>
              Please provide a reason for rejecting this loan application.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="reject-reason">Reason for rejection</Label>
              <Textarea
                id="reject-reason"
                placeholder="Please explain why you're rejecting this application..."
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
                rows={4}
              />
            </div>
          </div>

          <DialogFooter className="sm:justify-between">
            <Button
              variant="outline"
              onClick={() => {
                setIsRejectModalOpen(false);
                setRejectReason('');
              }}
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={handleConfirmReject}
              disabled={!rejectReason.trim() || rejectAcceptance.isPending}
            >
              {rejectAcceptance.isPending ? (
                <>
                  <Spinner className="mr-2 h-4 w-4" />
                  Rejecting...
                </>
              ) : (
                'Confirm Rejection'
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </main>
  );
}