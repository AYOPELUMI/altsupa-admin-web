"use client";

import axios from "axios";
import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef, useState } from "react";
import toast from "react-hot-toast";

import { API_KEYS } from "@/constant/apis";
import { useAxios } from "@/hooks/useAxios";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

const RESEND_DELAY_SECONDS = 30;

function getErrorMessage(error: unknown, fallback: string) {
  if (axios.isAxiosError(error)) return error.response?.data?.message ?? fallback;
  return error instanceof Error ? error.message : fallback;
}

function VerifyEmailForm() {
  const api = useAxios();
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialRequestSent = useRef(false);
  const email = searchParams.get("email")?.trim() || "";
  const [otp, setOtp] = useState("");
  const [error, setError] = useState("");
  const [isVerifying, setIsVerifying] = useState(false);
  const [isResending, setIsResending] = useState(false);
  const [countdown, setCountdown] = useState(RESEND_DELAY_SECONDS);

  useEffect(() => {
    if (!email) {
      router.replace("/login");
      return;
    }
    sessionStorage.setItem("verification_email", email);
    if (initialRequestSent.current) return;
    initialRequestSent.current = true;
    void api.post(API_KEYS.AUTH.RESEND_EMAIL_OTP, { email })
      .then(() => toast.success("A verification code has been sent to your email."))
      .catch((requestError) => setError(getErrorMessage(requestError, "Could not send a verification code. Please try again.")));
  }, [api, email, router]);

  useEffect(() => {
    if (countdown <= 0) return;
    const timer = window.setTimeout(() => setCountdown((value) => value - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [countdown]);

  async function verifyEmail() {
    if (!/^\d{6}$/.test(otp)) {
      setError("Enter the complete 6-digit verification code.");
      return;
    }
    setError("");
    setIsVerifying(true);
    try {
      await api.post(API_KEYS.AUTH.CONFIRM_EMAIL, { email, otp });
      sessionStorage.removeItem("verification_email");
      toast.success("Email verified successfully. You can now log in.");
      router.replace(`/login?email=${encodeURIComponent(email)}&verified=true`);
    } catch (verifyError) {
      setError(getErrorMessage(verifyError, "Invalid or expired verification code."));
    } finally {
      setIsVerifying(false);
    }
  }

  async function resendCode() {
    if (countdown > 0 || isResending) return;
    setError("");
    setIsResending(true);
    try {
      await api.post(API_KEYS.AUTH.RESEND_EMAIL_OTP, { email });
      setOtp("");
      setCountdown(RESEND_DELAY_SECONDS);
      toast.success("A new verification code has been sent.");
    } catch (resendError) {
      setError(getErrorMessage(resendError, "Could not resend the verification code."));
    } finally {
      setIsResending(false);
    }
  }

  return (
    <main className="min-h-screen bg-gray-50 px-4 py-10 flex items-center justify-center">
      <div className="w-full max-w-md">
        <Image src="/logo/launcher.png" alt="AltSupa" width={72} height={72} className="mx-auto mb-6" />
        <Card className="shadow-lg">
          <CardHeader className="text-center">
            <CardTitle className="text-2xl">Verify your email</CardTitle>
            <CardDescription>
              Enter the 6-digit code sent to <span className="font-medium text-gray-700">{email}</span>.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-5">
            <div>
              <label htmlFor="verification-code" className="text-sm font-medium text-gray-700">Verification code</label>
              <Input
                id="verification-code"
                className="mt-2 text-center text-xl tracking-[0.45em]"
                inputMode="numeric"
                autoComplete="one-time-code"
                maxLength={6}
                value={otp}
                onChange={(event) => {
                  setOtp(event.target.value.replace(/\D/g, "").slice(0, 6));
                  setError("");
                }}
                onKeyDown={(event) => {
                  if (event.key === "Enter") void verifyEmail();
                }}
                autoFocus
              />
              {error && <p className="mt-2 text-sm text-red-500">{error}</p>}
            </div>
            <Button className="w-full" onClick={() => void verifyEmail()} disabled={isVerifying || otp.length !== 6}>
              {isVerifying ? "Verifying..." : "Verify Email"}
            </Button>
            <div className="text-center text-sm text-gray-500">
              Didn&apos;t receive the code?{" "}
              <button
                type="button"
                className="font-medium text-blue-600 hover:underline disabled:text-gray-400 disabled:no-underline"
                onClick={() => void resendCode()}
                disabled={countdown > 0 || isResending}
              >
                {isResending ? "Sending..." : countdown > 0 ? `Resend in 0:${String(countdown).padStart(2, "0")}` : "Resend code"}
              </button>
            </div>
            <p className="text-center text-sm">
              <Link href="/login" className="text-blue-600 hover:underline">Back to login</Link>
            </p>
          </CardContent>
        </Card>
      </div>
    </main>
  );
}

export default function VerifyEmailPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center">Loading verification...</div>}>
      <VerifyEmailForm />
    </Suspense>
  );
}
