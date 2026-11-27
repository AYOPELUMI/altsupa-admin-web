'use client';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { CheckCircle } from 'lucide-react';
import Link from 'next/link';
import { useParams } from 'next/navigation';

interface Step5CompleteProps {
  validationResult?: Record<string, unknown>;
  onReset: () => void;
}

export function Step5Complete({
  validationResult,
  onReset,
}: Step5CompleteProps) {
  const params = useParams()
  return (
    <Card className="w-full">
      <CardHeader>
        <div className="flex items-center gap-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-green-600 text-white text-sm font-bold">
            ✓
          </div>
          <div>
            <CardTitle>Statement Submitted</CardTitle>
            <CardDescription>
              Your bank statement has been queued for manual review
            </CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-6">
          <Alert className="border-green-500 bg-green-50">
            <CheckCircle className="h-4 w-4 text-green-600" />
            <AlertDescription className="text-green-800">
              Your statement upload was successful. Analysis will continue after an admin approves the file.
            </AlertDescription>
          </Alert>

          {validationResult && (
            <div className="space-y-4 rounded-lg bg-slate-50 p-6">
              <h3 className="font-semibold text-slate-900">
                Verification Summary
              </h3>
              <div className="grid grid-cols-2 gap-4">
                {Object.entries(validationResult).map(([key, value]) => (
                  <div key={key} className="rounded-lg bg-white p-4 border border-slate-200">
                    <p className="text-xs font-medium uppercase text-slate-600 mb-2">
                      {key
                        .replace(/([A-Z])/g, ' $1')
                        .trim()
                        .split(' ')
                        .join(' ')}
                    </p>
                    <p className="text-2xl font-bold text-primary">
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

          <div className="space-y-3 rounded-lg border border-slate-200 p-4 bg-white">
            <h4 className="font-semibold text-slate-900">Next Steps</h4>
            <ul className="space-y-2 text-sm text-slate-700">
              <li className="flex items-start gap-2">
                <span className="mt-1 inline-block h-2 w-2 rounded-full bg-primary flex-shrink-0" />
                <span>Your statement is pending admin review</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="mt-1 inline-block h-2 w-2 rounded-full bg-primary flex-shrink-0" />
                <span>Approved statements will be sent for analysis automatically</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="mt-1 inline-block h-2 w-2 rounded-full bg-primary flex-shrink-0" />
                <span>You will receive updates via email and SMS</span>
              </li>
            </ul>
          </div>

          <div className="flex gap-3">
            <Button
              variant="outline"
              className="flex-1 gap-2"
            >
              <Link href={`/user-management/profile/${params.id}`}>
                Go to Profile
              </Link>
            </Button>
            <Button
              onClick={onReset}
              className="flex-1"
            >
              Start New Check
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
