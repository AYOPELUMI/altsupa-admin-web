'use client';

import { Button } from '@/components/ui/button';
import { Requirement } from '../../../api/get-all-loan-applications';
import { CheckCircle, Clock, Eye, Pencil } from 'lucide-react';
import { LocalFile } from '../page';
import { FileUpload } from '@/app/(auth)/user-management/profile/[id]/self-request/components/file-upload';
import { useGetLoanApprovalDoc } from '../../../api/get-loan-approval-doc';
import { ApprovalDocModal } from './ApprovalDocModal';
import { useForm, UseFormReturn } from 'react-hook-form';
import FormFieldInput from '@/components/form fields/formFieldInput';
import FormFieldCountryCode from '@/components/form fields/FormFieldCountryCode';
import { useState } from 'react';
import { Form } from '@/components/ui/form';
import { useParams } from 'next/navigation';

interface RequirementFileUploadProps {
  requirement: Requirement;
  localFile?: LocalFile;
  uploadProgress?: number;
  onFileSelect: (file: File) => void;
  onFileRemove: () => void;
}

interface RequirementFormData {
  witnessName: string;
  witnessEmail: string;
  witnessPhone: string;
  witnessNumber: string
}

export function RequirementFileUpload({
  requirement,
  localFile,
  uploadProgress,
  onFileSelect,
  onFileRemove,
}: RequirementFileUploadProps) {
  const id = useParams().id as string
  const [isApprovalDocModalOpen, setIsApprovalDocModalOpen] = useState(false);
  const [uploadedFile, setUploadedFile] = useState<File | undefined | null>(localFile?.file ?? null)
  const isCompleted = requirement.status === 'SATISFIED';
  const isUploading = uploadProgress !== undefined && uploadProgress < 100;
  const metadataType = requirement.metadata?.type;
  const APPROVAL_DOC_TYPE_BY_METADATA_TYPE: Record<string, string> = {
    global_standing_instruction: 'gsi-mandate',
    signed_offer_letter: 'offer-letter',
    qard_facility_agreement: 'qard-agreement',
  };
  const type =
    (typeof metadataType === 'string' && APPROVAL_DOC_TYPE_BY_METADATA_TYPE[metadataType]) ||
    'offer-letter';
  const { isLoading: isFetchingDoc, getApprovalDoc } = useGetLoanApprovalDoc({ id: id, type: type })
  const form = useForm<RequirementFormData>({
    defaultValues: {
      witnessName: '',
      witnessEmail: '',
      witnessPhone: '',
      witnessNumber: ''
    }
  });
  const [data, setData] = useState<any>()

  const openInNewTab = () => {
    if (!localFile) return;
    const url = URL.createObjectURL(localFile.file);
    window.open(url, '_blank');
    // Revoke after a short delay to allow the tab to load the blob
    setTimeout(() => URL.revokeObjectURL(url), 10000);
  };

  const handleFormSubmit = form.handleSubmit(async (data) => {
    try {

      const newData = {
        ...data,
        witnessPhone: `${data.witnessPhone}${data.witnessNumber}`
      }
      // const response = await getApprovalDoc(newData);
      setData(newData);
      setIsApprovalDocModalOpen(true)
    } catch (error) {

    }
  });

  // ── Completed (already on backend) ──────────────────────
  if (isCompleted) {
    return (
      <div className="flex items-center justify-between p-4 bg-green-50 border border-green-200 rounded-lg">
        <div className="flex-1">
          <h4 className="font-semibold text-neutral-900 mb-1">{requirement.name}</h4>
          <p className="text-sm text-neutral-600">{requirement.description}</p>
          <div className="flex items-center gap-2 mt-2 text-green-600">
            <CheckCircle className="w-4 h-4" />
            <span className="text-sm">File already uploaded</span>
          </div>
        </div>
      </div>
    );
  }

  // ── Pending / local file selected ───────────────────────
  return (
    <div className="space-y-3">
      <div>
        <h4 className="font-semibold text-neutral-900 mb-1">{requirement.name}</h4>
        <p className="text-sm text-neutral-600">{requirement.description}</p>
      </div>
      <Form {...form}>
        <form onSubmit={handleFormSubmit} className="space-y-4">
          <FormFieldInput
            control={form.control}
            name="witnessName"
            label="Witness Full Name"
            placeholder="Enter witness name"
          />

          <FormFieldInput
            control={form.control}
            name="witnessEmail"
            label="Witness Email" type="email" placeholder="Enter witness email"
          />

          <div className="grid grid-cols-3 gap-4">
            <FormFieldCountryCode
              control={form.control}
              name="witnessPhone"
              label="Country Code"
            />
            <div className="col-span-2">
              <FormFieldInput
                control={form.control}
                name={`witnessNumber`}
                label="Phone Number"
                placeholder="Enter phone number"
                type="tel"
              />
            </div>
          </div>

          <div className="flex gap-3">
            <Button
              type="submit"
              disabled={isFetchingDoc}
              className="flex-1"
            >
              {isFetchingDoc ? 'Generating Document...' :
                localFile ? 'Regenerate Document' : 'Generate Document'}
            </Button>

            {localFile && (
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsApprovalDocModalOpen(true)}
                disabled={isFetchingDoc}
              >
                <Pencil className="h-4 w-4 mr-2" />
                Edit Form
              </Button>
            )}
          </div>
        </form>
      </Form >
      <FileUpload
        onChange={(file) => {
          if (file) {
            onFileSelect(file);
          } else {
            onFileRemove();
          }
        }}
        value={localFile?.file}
        maxSize={1025 * 1024 * 5}
      />

      {
        isUploading && (
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span>Uploading...</span>
              <span>{uploadProgress}%</span>
            </div>
            <div className="w-full bg-neutral-200 rounded-full h-2">
              <div
                className="bg-blue-600 h-full rounded-full transition-all duration-300"
                style={{ width: `${uploadProgress}%` }}
              />
            </div>
          </div>
        )
      }

      {
        localFile && !isUploading && (
          <div className="flex items-center justify-between">
            <p className="text-xs text-amber-600 flex items-center gap-1">
              <Clock className="w-3 h-3" />
              File ready. Will be uploaded when you submit.
            </p>
            <Button variant="outline" size="sm" onClick={openInNewTab}>
              <Eye className="h-3.5 w-3.5 mr-1" />
              View File
            </Button>
          </div>
        )
      }
      {/* Approval Doc Modal */}
      <ApprovalDocModal
        open={isApprovalDocModalOpen}
        onOpenChange={setIsApprovalDocModalOpen}
        gsiRequirement={requirement}
        onSave={async (id, file) => { onFileSelect(file); setIsApprovalDocModalOpen(false) }}
        getApprovalDoc={() => getApprovalDoc(data)}
        isFetchingDoc={isFetchingDoc}
      />
    </div >
  );
}
