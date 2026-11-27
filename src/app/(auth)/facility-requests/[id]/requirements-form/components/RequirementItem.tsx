// app/loans/[id]/acceptance/components/RequirementItem.tsx
'use client';

import { RequirementPayment } from './RequirementPayment';
import { RequirementFileUpload } from './RequirementFileUpload';
import { RequirementFileDownload } from './RequirementFileDownload';
import { Requirement } from '../../../api/get-all-loan-applications';
import { CheckCircle2, Clock, AlertCircle } from 'lucide-react';
import { LocalFile } from '../page';

interface RequirementItemProps {
  requirement: Requirement;
  localFile?: LocalFile;
  uploadProgress?: number;
  onFileSelect: (file: File) => void;
  onFileRemove: () => void;
  onStatusChange: () => void
}

export function RequirementItem({
  requirement,
  localFile,
  uploadProgress,
  onFileSelect,
  onFileRemove,
  onStatusChange
}: RequirementItemProps) {

  const getStatusBadge = () => {
    // If currently uploading
    if (uploadProgress !== undefined && uploadProgress < 100) {
      return (
        <span className="inline-flex items-center px-2 py-1 text-xs font-medium bg-blue-100 text-blue-800 rounded">
          <Clock className="w-3 h-3 mr-1" />
          Uploading {uploadProgress}%
        </span>
      );
    }

    // If file is ready to upload (local but not yet submitted)
    if (localFile) {
      return (
        <span className="inline-flex items-center px-2 py-1 text-xs font-medium bg-amber-100 text-amber-800 rounded">
          <Clock className="w-3 h-3 mr-1" />
          Ready to upload
        </span>
      );
    }

    // If already satisfied on backend
    if (requirement.status === 'SATISFIED') {
      return (
        <span className="inline-flex items-center px-2 py-1 text-xs font-medium bg-green-100 text-green-800 rounded">
          <CheckCircle2 className="w-3 h-3 mr-1" />
          Completed
        </span>
      );
    }

    // Default status
    return (
      <span className="inline-flex items-center px-2 py-1 text-xs font-medium bg-neutral-100 text-neutral-800 rounded">
        <AlertCircle className="w-3 h-3 mr-1" />
        Pending
      </span>
    );
  };

  const mandatoryBadge = requirement.mandatory ? (
    <span className="inline-block px-2 py-1 text-xs font-medium bg-red-100 text-red-800 rounded">
      Required
    </span>
  ) : (
    <span className="inline-block px-2 py-1 text-xs font-medium bg-blue-100 text-blue-800 rounded">
      Optional
    </span>
  );

  return (
    <div className="space-y-3 p-4 border border-neutral-200 rounded-lg">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          {mandatoryBadge}
          {getStatusBadge()}
        </div>
      </div>

      {requirement.satisfactionType === 'PAYMENT' && (
        <RequirementPayment requirement={requirement} onStatusChange={onStatusChange} />
      )}

      {requirement.satisfactionType === 'DOCUMENT_UPLOAD' && (
        <RequirementFileUpload
          requirement={requirement}
          localFile={localFile}
          uploadProgress={uploadProgress}
          onFileSelect={onFileSelect}
          onFileRemove={onFileRemove}
        />
      )}

      {requirement.satisfactionType === 'FILE_DOWNLOAD' && (
        <RequirementFileDownload requirement={requirement} onStatusChange={onStatusChange} />
      )}
    </div>
  );
}