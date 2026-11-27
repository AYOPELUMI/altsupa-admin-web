'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Progress } from '@/components/ui/progress';
import { AlertCircle, CheckCircle } from 'lucide-react';
import { usePolling } from '../../hooks/use-polling';

interface Step4ValidationProps {
  submissionId: string;
  onValidationComplete: (result?: Record<string, unknown>) => void;
}

export function Step4Validation({
  submissionId,
  onValidationComplete,
}: Step4ValidationProps) {
  const [status, setStatus] = useState<
    'pending' | 'validating' | 'completed' | 'failed'
  >('pending');
  const [progress, setProgress] = useState(0);
  const [message, setMessage] = useState('Starting validation...');
  const [result, setResult] = useState<Record<string, unknown> | undefined>();
  const [error, setError] = useState<string | null>(null);

  const { isPolling } = usePolling({
    submissionId,
    onStatusUpdate: (data) => {
      setStatus(data.status);
      setProgress(data.progress);
      setMessage(data.message);
      setResult(data.result);

      if (data.status === 'completed' || data.status === 'failed') {
        onValidationComplete(data.result);
      }
    },
    onError: (error) => {
      setError(error.message);
    },
  });

  return (
    <Card className="w-full">
      <CardHeader>
        <div className="flex items-center gap-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-white text-sm font-bold">
            4
          </div>
          <div>
            <CardTitle>Statement Validation</CardTitle>
            <CardDescription>
              Your bank statement is being validated
            </CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-6">
          {error && (
            <Alert className="border-red-500 bg-red-50">
              <AlertCircle className="h-4 w-4 text-red-600" />
              <AlertDescription className="text-red-800">
                {error}
              </AlertDescription>
            </Alert>
          )}

          {status === 'completed' && !error && (
            <Alert className="border-green-500 bg-green-50">
              <CheckCircle className="h-4 w-4 text-green-600" />
              <AlertDescription className="text-green-800">
                Statement validated successfully!
              </AlertDescription>
            </Alert>
          )}

          {status === 'failed' && !error && (
            <Alert className="border-red-500 bg-red-50">
              <AlertCircle className="h-4 w-4 text-red-600" />
              <AlertDescription className="text-red-800">
                Statement validation failed. Please try again.
              </AlertDescription>
            </Alert>
          )}

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-slate-700">
                {message}
              </p>
              <span className="text-sm font-semibold text-primary">
                {progress}%
              </span>
            </div>
            <Progress value={progress} className="h-2" />
          </div>

          {result && status === 'completed' && (
            <div className="space-y-4 rounded-lg bg-slate-50 p-6">
              <h3 className="font-semibold text-slate-900">
                Validation Results
              </h3>
              <div className="grid grid-cols-2 gap-4">
                {Object.entries(result).map(([key, value]) => (
                  <div key={key} className="rounded-lg bg-white p-3 border border-slate-200">
                    <p className="text-xs font-medium uppercase text-slate-600 mb-1">
                      {key.replace(/([A-Z])/g, ' $1').trim()}
                    </p>
                    <p className="text-lg font-semibold text-slate-900">
                      {typeof value === 'number' && key.includes('Score')
                        ? value
                        : typeof value === 'number'
                          ? value.toLocaleString()
                          : String(value)}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {(status === 'pending' || status === 'validating' || isPolling) && (
            <div className="flex items-center justify-center py-8">
              <div className="space-y-3 text-center">
                <div className="flex justify-center">
                  <div className="relative h-16 w-16">
                    <div className="absolute inset-0 rounded-full border-4 border-slate-200" />
                    <div
                      className="absolute inset-0 rounded-full border-4 border-transparent border-t-primary animate-spin"
                    />
                  </div>
                </div>
                <p className="text-sm text-slate-600">
                  {status === 'pending'
                    ? 'Preparing validation...'
                    : 'Analyzing your statement...'}
                </p>
              </div>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
