'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { AlertCircle, CheckCircle2, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';

import { API_KEYS } from '@/constant/apis';
import { useAxios } from '@/hooks/useAxios';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { InputOTP, InputOTPGroup, InputOTPSlot } from '@/components/ui/input-otp';
import { useGetAUserApi } from '@/app/(auth)/user-management/users/api/gat-a-user';

type Method = 'bank' | 'file';
type CheckType = 'PERSONAL' | 'BUSINESS';

type BvnInitiationData = {
  success: boolean;
  status: string;
  message: string;
  maskedEmail: string | null;
  errorCode: 'BVN_EMAIL_MISMATCH' | null;
};

type BvnInitiationResponse = {
  message: string;
  statusCode: number;
  success: boolean;
  data: BvnInitiationData;
};

const errorMessage = (error: unknown) => {
  if (typeof error === 'object' && error && 'response' in error) {
    const response = (error as { response?: { data?: { message?: string; data?: unknown } } }).response;
    return response?.data?.message || (typeof response?.data?.data === 'string' ? response.data.data : null) || 'The operation failed';
  }
  return error instanceof Error ? error.message : 'The operation failed';
};

const bvnErrorData = (error: unknown) => {
  if (typeof error !== 'object' || !error || !('response' in error)) return null;
  return (error as { response?: { data?: BvnInitiationResponse } }).response?.data?.data ?? null;
};

export function CreditCheckFlow() {
  const { id: userId } = useParams<{ id: string }>();
  const router = useRouter();
  const axios = useAxios();
  const [method, setMethod] = useState<Method>('bank');
  const [checkType, setCheckType] = useState<CheckType>('PERSONAL');
  const [accountNumber, setAccountNumber] = useState('');
  const [otp, setOtp] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [statement, setStatement] = useState<File | null>(null);
  const [password, setPassword] = useState('');
  const [businessDocuments, setBusinessDocuments] = useState<File[]>([]);
  const [bvnNumber, setBvnNumber] = useState('');
  const [bvnOtp, setBvnOtp] = useState('');
  const [bvnInitiated, setBvnInitiated] = useState(false);
  const [bvnMaskedEmail, setBvnMaskedEmail] = useState<string | null>(null);
  const [bvnVerified, setBvnVerified] = useState(false);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pendingRequestId, setPendingRequestId] = useState<number | null>(null);
  const [status, setStatus] = useState<string | null>(null);
  const { data: userData, refetch } = useGetAUserApi(userId);
  const isBvnVerified = userData?.data?.isBvnVerified || false;

  useEffect(() => {
    if (!pendingRequestId) return;
    const poll = async () => {
      try {
        const response = await axios.get(`internal/credit-check/statements/${pendingRequestId}`, {
          skipErrorToast: true,
        });
        const result = response.data?.data ?? response.data;
        const nextStatus = result?.status ?? result?.currentStage ?? 'PROCESSING';
        setStatus(nextStatus);
        if (nextStatus === 'COMPLETED') {
          setPendingRequestId(null);
          toast.success('Credit check completed');
        }
      } catch {
        // A transient polling error should not discard the submitted request.
      }
    };
    void poll();
    const timer = window.setInterval(poll, 5000);
    return () => window.clearInterval(timer);
  }, [axios, pendingRequestId]);

  const runBvnCheck = async () => {
    if (!/^\d{11}$/.test(bvnNumber)) {
      setError('Enter a valid 11-digit BVN before initiating the check');
      return;
    }

    setBusy('bvn');
    setError(null);
    try {
      const response = await axios.post<BvnInitiationResponse>(
        API_KEYS.KYC.BVN_INITIATE(userId),
        { bvn: bvnNumber },
        { skipErrorToast: true },
      );
      const initiation = response.data.data;
      setBvnMaskedEmail(initiation.maskedEmail);
      setBvnInitiated(true);
      setBvnOtp('');
      setBvnVerified(false);
      toast.success(
        initiation.maskedEmail
          ? `OTP has been sent to ${initiation.maskedEmail}`
          : initiation.message,
      );
    } catch (err) {
      const initiation = bvnErrorData(err);
      setBvnInitiated(false);
      setBvnMaskedEmail(null);
      if (initiation?.errorCode === 'BVN_EMAIL_MISMATCH') {
        setError(
          `Your AltSupa email does not match the email registered against your BVN${initiation.maskedEmail ? `: ${initiation.maskedEmail}` : ''}. Please update your email at the nearest bank branch and try again.`,
        );
      } else {
        setError(errorMessage(err));
      }
    } finally {
      setBusy(null);
    }
  };

  const verifyBvnOtp = async () => {
    if (!/^\d{11}$/.test(bvnNumber)) {
      setError('Enter a valid 11-digit BVN');
      return;
    }

    if (!/^\d{6}$/.test(bvnOtp)) {
      setError('Enter the 6-digit BVN verification OTP');
      return;
    }

    setBusy('bvn-verify');
    setError(null);
    try {
      await axios.post(API_KEYS.KYC.BVN_VERIFY_OTP(userId), { bvn: bvnNumber, otp: bvnOtp });
      setBvnVerified(true);
      toast.success('BVN verification completed');
      refetch()
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(null);
    }
  };

  const sendOtp = async () => {
    if (!/^\d{10}$/.test(accountNumber)) {
      setError('Enter a valid 10-digit AltBank account number');
      return;
    }
    setBusy('otp');
    setError(null);
    try {
      await axios.post(API_KEYS.CREDIT_CHECK.VERIFY_ACCOUNT(userId), { accountNumber });
      setOtpSent(true);
      toast.success('OTP sent');
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(null);
    }
  };

  const appendCommonFields = (formData: FormData) => {
    formData.append('creditCheckType', checkType);
    businessDocuments.forEach((file) => formData.append('businessDocuments', file));
  };

  const startBankCheck = async () => {
    if (!isBvnVerified) return setError('BVN verification is required before starting the credit check');
    if (!/^\d{6}$/.test(otp)) return setError('Enter the 6-digit OTP');
    if (checkType === 'BUSINESS' && businessDocuments.length === 0) return setError('Business documents are required');
    const formData = new FormData();
    formData.append('otp', otp);
    formData.append('accountNumber', accountNumber);
    appendCommonFields(formData);
    await submitStatement(API_KEYS.CREDIT_CHECK.VIA_BANK_ACCOUNT(userId), formData);
  };

  const uploadStatement = async () => {
    if (!isBvnVerified) return setError('BVN verification is required before starting the credit check');
    if (!statement) return setError('Select a statement file');
    if (statement.size > 5 * 1024 * 1024) return setError('Statement must not exceed 5 MB');
    if (checkType === 'BUSINESS' && businessDocuments.length === 0) return setError('Business documents are required');
    const formData = new FormData();
    formData.append('File', statement);
    if (password) formData.append('password', password);
    appendCommonFields(formData);
    await submitStatement(API_KEYS.CREDIT_CHECK.FILE_UPLOAD(userId), formData);
  };

  const submitStatement = async (url: string, formData: FormData) => {
    setBusy('statement');
    setError(null);
    try {
      const response = await axios.post(url, formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });
      const result = response.data?.data ?? response.data;
      setStatus(result?.status ?? 'PROCESSING');
      setPendingRequestId(result?.statementProcessingRequestId ?? null);
      toast.success(result?.message ?? 'Credit check started');
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(null);
    }
  };

  return (
    <div className="space-y-6">
      {error && <Alert variant="destructive"><AlertCircle className="h-4 w-4" /><AlertDescription>{error}</AlertDescription></Alert>}

      {!isBvnVerified && (<Card>
        <CardHeader><CardTitle>1. BVN credit status</CardTitle><CardDescription>Run this after the customer&apos;s KYC has been completed. Verification is required before any credit check can proceed.</CardDescription></CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label>BVN number</Label>
            <Input
              inputMode="numeric"
              maxLength={11}
              value={bvnNumber}
              onChange={(e) => setBvnNumber(e.target.value.replace(/\D/g, ''))}
              placeholder="Enter 11-digit BVN"
              disabled={busy === 'bvn-verify' || bvnVerified}
            />
          </div>
          <Button onClick={runBvnCheck} disabled={busy !== null || !/^\d{11}$/.test(bvnNumber)}>{busy === 'bvn' && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}Run BVN check</Button>

          {bvnInitiated && (
            <div className="space-y-3 rounded-lg border border-dashed p-4">
              {bvnMaskedEmail && (
                <p className="text-sm text-gray-600">
                  OTP has been sent to <strong>{bvnMaskedEmail}</strong>
                </p>
              )}
              <div className="space-y-2">
                <Label>6-digit BVN verification OTP</Label>
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                  <InputOTP
                    maxLength={6}
                    value={bvnOtp}
                    onChange={(value) => setBvnOtp(value.replace(/\D/g, ''))}
                    pattern="^[0-9]+$"
                    autoComplete="one-time-code"
                    inputMode="numeric"
                    disabled={busy === 'bvn-verify' || bvnVerified}
                  >
                    <InputOTPGroup>
                      {Array.from({ length: 6 }).map((_, index) => (
                        <InputOTPSlot key={index} index={index} className="h-11 w-11 text-lg" />
                      ))}
                    </InputOTPGroup>
                  </InputOTP>
                  <Button type="button" variant="outline" onClick={verifyBvnOtp} disabled={busy !== null || bvnVerified}>
                    {busy === 'bvn-verify' ? 'Verifying…' : bvnVerified ? 'Verified' : 'Verify OTP'}
                  </Button>
                </div>
              </div>
              {bvnVerified && <p className="text-sm text-green-600">BVN verification is complete.</p>}
            </div>
          )}
        </CardContent>
      </Card>)}

      <Card>
        <CardHeader><CardTitle>2. Statement credit check</CardTitle><CardDescription>Use an AltBank account and OTP, or upload a statement directly.</CardDescription></CardHeader>
        <CardContent className="space-y-5">
          <div className="flex gap-2">
            <Button type="button" variant={method === 'bank' ? 'default' : 'outline'} onClick={() => setMethod('bank')}>AltBank account</Button>
            <Button type="button" variant={method === 'file' ? 'default' : 'outline'} onClick={() => setMethod('file')}>File upload</Button>
          </div>
          <div className="space-y-2"><Label>Credit check type</Label><select className="h-10 w-full rounded-md border bg-background px-3" value={checkType} onChange={(e) => setCheckType(e.target.value as CheckType)}><option value="PERSONAL">Personal</option><option value="BUSINESS">Business</option></select></div>

          {method === 'bank' ? <>
            <div className="space-y-2"><Label>AltBank account number</Label><div className="flex gap-2"><Input inputMode="numeric" maxLength={10} value={accountNumber} onChange={(e) => setAccountNumber(e.target.value.replace(/\D/g, ''))} /><Button type="button" variant="outline" onClick={sendOtp} disabled={busy !== null}>{busy === 'otp' ? 'Sending…' : otpSent ? 'Resend OTP' : 'Send OTP'}</Button></div></div>
            {otpSent && <div className="space-y-2"><Label>6-digit OTP</Label><Input inputMode="numeric" maxLength={6} value={otp} onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))} /></div>}
          </> : <>
            <div className="space-y-2"><Label>Bank statement (max 5 MB)</Label><Input type="file" accept=".pdf,.png,.jpg,.jpeg" onChange={(e) => setStatement(e.target.files?.[0] ?? null)} /></div>
            <div className="space-y-2"><Label>Password (only if protected)</Label><Input type="password" value={password} onChange={(e) => setPassword(e.target.value)} /></div>
          </>}

          {checkType === 'BUSINESS' && <div className="space-y-2"><Label>Business/CAC documents (max 5 MB each)</Label><Input type="file" multiple accept=".pdf,.png,.jpg,.jpeg" onChange={(e) => setBusinessDocuments(Array.from(e.target.files ?? []))} /></div>}

          <Button onClick={method === 'bank' ? startBankCheck : uploadStatement} disabled={busy !== null || (!isBvnVerified) || (method === 'bank' && !otpSent)}>{busy === 'statement' && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}Start statement check</Button>
        </CardContent>
      </Card>

      {status && <Alert><CheckCircle2 className="h-4 w-4" /><AlertDescription>Current status: <strong>{status.replaceAll('_', ' ')}</strong>{pendingRequestId ? ' — this page checks for updates automatically.' : ''}</AlertDescription></Alert>}
      {status === 'COMPLETED' && <Button onClick={() => router.push(`/user-management/profile/${userId}`)}>Return to customer profile</Button>}
    </div>
  );
}
