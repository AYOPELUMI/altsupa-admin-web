'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';
import { CheckCircle, Download } from 'lucide-react';
import { Requirement } from '../../../api/get-all-loan-applications';
import { useGetLoanApprovalDoc } from '../../../api/get-loan-approval-doc';
import { useParams } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { Form } from '@/components/ui/form';
import FormFieldInput from '@/components/form fields/formFieldInput';
import FormFieldCountryCode from '@/components/form fields/FormFieldCountryCode';

interface RequirementFileDownloadProps {
  requirement: Requirement;
  onStatusChange: () => void;
}

interface WitnessFormData {
  witnessName: string;
  witnessEmail: string;
  witnessPhone: string;
  witnessNumber: string;
}

export function RequirementFileDownload({
  requirement,
  onStatusChange,
}: RequirementFileDownloadProps) {
  const id = useParams().id as string;
  const isCompleted = requirement.status === 'SATISFIED' || requirement.status === 'COMPLETED';

  const metadataType = requirement.metadata?.type?.toLocaleLowerCase();
  const type = metadataType?.includes('global') ? 'gsi-mandate' : 'offer-letter';
  const { getApprovalDoc, isLoading: isFetchingDoc } = useGetLoanApprovalDoc({ id, type });

  const form = useForm<WitnessFormData>({
    defaultValues: {
      witnessName: '',
      witnessEmail: '',
      witnessPhone: '',
      witnessNumber: '',
    },
  });

  const handleDownload = form.handleSubmit(async (values) => {
    const payload = {
      witnessName: values.witnessName,
      witnessEmail: values.witnessEmail,
      witnessPhone: `${values.witnessPhone}${values.witnessNumber}`,
    };

    const file = await getApprovalDoc(payload);
    if (!file) return;

    const url = URL.createObjectURL(file);
    const a = document.createElement('a');
    a.href = url;
    a.download = file.name;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    onStatusChange();
  });

  if (isCompleted) {
    return (
      <div className="flex items-center justify-between p-4 bg-green-50 border border-green-200 rounded-lg">
        <div className="flex-1">
          <h4 className="font-semibold text-neutral-900 mb-1">{requirement.name}</h4>
          <p className="text-sm text-neutral-600">{requirement.description}</p>
          <div className="flex items-center gap-2 mt-2 text-green-600">
            <CheckCircle className="w-4 h-4" />
            <span className="text-sm">Document downloaded</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div>
        <h4 className="font-semibold text-neutral-900 mb-1">{requirement.name}</h4>
        <p className="text-sm text-neutral-600">{requirement.description}</p>
      </div>

      <Form {...form}>
        <form onSubmit={handleDownload} className="space-y-4">
          <FormFieldInput
            control={form.control}
            name="witnessName"
            label="Witness Full Name"
            placeholder="Enter witness name"
          />

          <FormFieldInput
            control={form.control}
            name="witnessEmail"
            label="Witness Email"
            type="email"
            placeholder="Enter witness email"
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
                name="witnessNumber"
                label="Phone Number"
                placeholder="Enter phone number"
                type="tel"
              />
            </div>
          </div>

          <Button type="submit" disabled={isFetchingDoc} className="w-full">
            {isFetchingDoc ? (
              <>
                <Spinner className="mr-2 h-4 w-4" />
                Generating...
              </>
            ) : (
              <>
                <Download className="mr-2 h-4 w-4" />
                Download Document
              </>
            )}
          </Button>
        </form>
      </Form>
    </div>
  );
}
