'use client';

import { useState, useRef } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { fileUploadSchema, FileUploadFormData } from '../../schema';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Spinner } from '@/components/ui/spinner';
import { AlertCircle, Upload, CheckCircle, FileText } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { FileUpload } from '../../../self-request/components/file-upload';

interface Step3UploadProps {
  onSubmit: (file: File) => Promise<void>;
  onSuccess: (submissionId: string) => void;
  onBack: () => void;
  initialFileName?: string;
}

export function Step3Upload({
  onSubmit,
  onSuccess,
  onBack,
  initialFileName,
}: Step3UploadProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [success, setSuccess] = useState(false);
  const [fileName, setFileName] = useState<string>(initialFileName || '');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [dragActive, setDragActive] = useState(false);

  const form = useForm<FileUploadFormData>({
    resolver: zodResolver(fileUploadSchema),
  });

  const handleFileChange = (file: File | undefined) => {
    if (!file) return;

    try {
      fileUploadSchema.parse({ file });
      setFile(file)
      setFileName(file.name);
      setError(null);
      form.setValue('file', file);
    } catch (err) {
      if (err instanceof Error) {
        setError(err.message);
      }
      setFileName('');
      setFile(null)
    }
  };


  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!fileName) {
      setError('Please select a file to upload');
      return;
    }

    const file = form.getValues('file');
    if (!file) {
      setError('File is required');
      return;
    }

    setError(null);
    setIsLoading(true);

    try {
      await onSubmit(file);
      setSuccess(true);
      setTimeout(() => {
        onSuccess("");
      }, 1000);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to upload file';
      setError(message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card className="w-full">
      <CardHeader>
        <div className="flex items-center gap-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-white text-sm font-bold">
            3
          </div>
          <div>
            <CardTitle>Upload Bank Statement</CardTitle>
            <CardDescription>
              Upload a recent bank statement for verification
            </CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {success ? (
          <div className="space-y-4">
              <Alert className="border-green-500 bg-green-50">
              <CheckCircle className="h-4 w-4 text-green-600" />
              <AlertDescription className="text-green-800">
                File uploaded successfully! Waiting for admin review.
              </AlertDescription>
            </Alert>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-6">
            {error && (
              <Alert className="border-red-500 bg-red-50">
                <AlertCircle className="h-4 w-4 text-red-600" />
                <AlertDescription className="text-red-800">
                  {error}
                </AlertDescription>
              </Alert>
            )}
            <FileUpload
              value={file}
              accept=".pdf,application/pdf"
              onChange={handleFileChange}
              maxSize={1024 * 1025 * 5}
            />

            <div className="flex gap-3">
              <Button
                type="button"
                variant="outline"
                onClick={onBack}
                disabled={isLoading}
                className="flex-1"
              >
                Back
              </Button>
              <Button
                type="submit"
                disabled={isLoading || !fileName}
                className="flex-1"
              >
                {isLoading ? (
                  <>
                    <Spinner className="mr-2 h-4 w-4" />
                    Uploading...
                  </>
                ) : (
                  'Upload Statement'
                )}
              </Button>
            </div>
          </form>
        )}
      </CardContent>
    </Card>
  );
}
