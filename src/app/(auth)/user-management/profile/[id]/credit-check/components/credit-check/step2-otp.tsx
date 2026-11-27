'use client';

import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { otpSchema, OtpFormData } from '../../schema';
import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Spinner } from '@/components/ui/spinner';
import { AlertCircle, CheckCircle, Clock } from 'lucide-react';
import FormFieldInput from '@/components/form fields/formFieldInput';
import { resendOtpApi } from '../../api/resend-otp';

interface Step2OtpProps {
  accountNumber: string;
  email: string
  onSubmit: (data: OtpFormData) => Promise<void>;
  onSuccess: () => void;
  onBack: () => void;
}

export function Step2Otp({
  accountNumber,
  onSubmit,
  onSuccess,
  onBack,
  email
}: Step2OtpProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [timeLeft, setTimeLeft] = useState(300); // 5 minutes
  const [showResend, setShowResend] = useState(false);
  const resendOtp = resendOtpApi()

  const form = useForm<OtpFormData>({
    resolver: zodResolver(otpSchema),
    defaultValues: {
      otp: '',
    },
  });

  // Timer countdown
  useEffect(() => {
    if (timeLeft <= 0) {
      setShowResend(true);
      return;
    }

    const timer = setTimeout(() => {
      setTimeLeft(timeLeft - 1);
    }, 1000);

    return () => clearTimeout(timer);
  }, [timeLeft]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const handleSubmit = async (data: OtpFormData) => {
    setError(null);
    setIsLoading(true);

    try {
      const response = await onSubmit(data);

      setSuccess(true);
      setTimeout(() => {
        onSuccess();
      }, 1000);

    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to verify OTP';
      setError(message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleResend = async () => {
    try {
      await resendOtp.mutateAsync({email:email})
      setTimeLeft(300);
      setShowResend(false);
      form.reset();
    } catch (error) {

    }
  };

  return (
    <Card className="w-full">
      <CardHeader>
        <div className="flex items-center gap-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-white text-sm font-bold">
            2
          </div>
          <div>
            <CardTitle>Enter OTP</CardTitle>
            <CardDescription>
              Verify your account with the OTP sent to your phone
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
                Account verified successfully!
              </AlertDescription>
            </Alert>
          </div>
        ) : (
          <Form {...form}>
            <form
              onSubmit={form.handleSubmit(handleSubmit)}
              className="space-y-6"
            >
              {error && (
                <Alert className="border-red-500 bg-red-50">
                  <AlertCircle className="h-4 w-4 text-red-600" />
                  <AlertDescription className="text-red-800">
                    {error}
                  </AlertDescription>
                </Alert>
              )}

              <div className="rounded-lg bg-slate-50 p-4">
                <p className="text-sm text-slate-600">
                  OTP sent to account ending in{' '}
                  <span className="font-semibold">
                    {accountNumber.slice(-4)}
                  </span>
                </p>
              </div>

              <FormFieldInput
                control={form.control}
                name="otp"
                label="6-Digit OTP"
                placeholder="000000"
                maxLength={6}
                disabled={isLoading}
                className="text-center text-2xl tracking-widest"

              />

              {!showResend && (
                <div className="flex items-center gap-2 text-sm text-slate-600">
                  <Clock className="h-4 w-4" />
                  <span>OTP expires in {formatTime(timeLeft)}</span>
                </div>
              )}

              {showResend && (
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleResend}
                  disabled={isLoading}
                  className="w-full"
                >
                  Resend OTP
                </Button>
              )}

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
                  disabled={isLoading || showResend}
                  className="flex-1"
                >
                  {isLoading ? (
                    <>
                      <Spinner className="mr-2 h-4 w-4" />
                      Verifying...
                    </>
                  ) : (
                    'Verify OTP'
                  )}
                </Button>
              </div>
            </form>
          </Form>
        )}
      </CardContent>
    </Card>
  );
}
