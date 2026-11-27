// app/auth/2fa-verification/page.tsx
"use client";

import { useState, useEffect, useCallback, Suspense } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";

import { Button } from "@/components/ui/button";
import {
    Form,
    FormControl,
    FormDescription,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from "@/components/ui/form";
import {
    InputOTP,
    InputOTPGroup,
    InputOTPSlot,
} from "@/components/ui/input-otp";
import { Checkbox } from "@/components/ui/checkbox";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Progress } from "@/components/ui/progress";

// components/icons.tsx
import {
    AlertCircle,
    Shield,
    Loader2,
    RefreshCw,
    Key,
    Lock,
} from "lucide-react";
import { useResend2FaOtpApi } from "./api/resend-2fa-otp";
import { useVerify2FaApi } from "./api/verify-2fa-otp";
import toast from "react-hot-toast";
import useAuthStore from "@/store/auth";

export const Icons = {
    alertCircle: AlertCircle,
    shield: Shield,
    spinner: Loader2,
    refresh: RefreshCw,
    key: Key,
    lock: Lock,
};

// Rate limiting helper
const RATE_LIMIT = {
    MAX_ATTEMPTS: 5,
    WINDOW_MS: 15 * 60 * 1000, // 15 minutes
    RESEND_COOLDOWN: 60, // seconds
};

const formSchema = z.object({
    otp: z.string().min(6, {
        message: "OTP must be 6 digits.",
    }).max(6),
    rememberMe: z.boolean().default(false),
});

type FormValues = z.infer<typeof formSchema>;

// Create a separate component that uses useSearchParams
function TwoFactorVerificationContent() {
    const router = useRouter();
    const searchParams = useSearchParams();

    // Get email from URL or localStorage (securely)
    const [email, setEmail] = useState<string>("");
    const [password, setPassword] = useState<string>("");

    // Security states
    const [attempts, setAttempts] = useState(0);
    const [isLocked, setIsLocked] = useState(false);
    const [lockoutTime, setLockoutTime] = useState<number | null>(null);
    const [countdown, setCountdown] = useState(0);
    const [resendCountdown, setResendCountdown] = useState(0);

    // UI states
    const [showBackupOption, setShowBackupOption] = useState(false);
    const [progress, setProgress] = useState(0);

    // Mutations
    const verifyMutation = useVerify2FaApi();
    const resendMutation = useResend2FaOtpApi();

    const setUser = useAuthStore((state) => state.setUser);

    // Initialize form
    const form = useForm<FormValues>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            otp: "",
            rememberMe: true,
        },
    });

    // Load credentials from secure storage
    useEffect(() => {
        // In production, use a more secure method like HTTP-only cookies
        // This is a simplified example
        const storedEmail = sessionStorage.getItem("email");
        const storedPassword = sessionStorage.getItem("identity");

        if (!storedEmail || !storedPassword) {
            router.push("/login");
            return;
        }

        setEmail(storedEmail);
        setPassword(storedPassword);
    }, [router]);

    // Auto-focus OTP input
    useEffect(() => {
        const timer = setTimeout(() => {
            const otpInput = document.querySelector('input[type="text"]') as HTMLInputElement;
            if (otpInput) otpInput.focus();
        }, 100);

        return () => clearTimeout(timer);
    }, []);

    // Countdown timer for resend
    useEffect(() => {
        if (resendCountdown > 0) {
            const timer = setTimeout(() => setResendCountdown(resendCountdown - 1), 1000);
            return () => clearTimeout(timer);
        }
    }, [resendCountdown]);

    // Progress animation for OTP expiry
    useEffect(() => {
        const interval = setInterval(() => {
            setProgress((prev) => {
                if (prev >= 100) {
                    clearInterval(interval);
                    return 100;
                }
                return prev + (100 / 300); // 5 minutes = 300 seconds
            });
        }, 1000);

        return () => clearInterval(interval);
    }, []);

    // Handle OTP verification
    const onSubmit = async (values: FormValues) => {
        try {
            // Check if account is locked
            if (isLocked) {
                toast.error(`Too many failed attempts. Please try again in ${Math.ceil((lockoutTime! - Date.now()) / 60000)} minutes.`);
                return;
            }

            const res = await verifyMutation.mutateAsync({
                email,
                password,
                otp: values.otp,
                rememberMe: values.rememberMe,
            });

            toast.success("You have been successfully authenticated.");

            const { accessToken, refreshToken } = res.data;
            const { shouldChangePassword, isSystemUser, is2FaEnabled } = res.data.user;
            if (!isSystemUser) throw new Error("Only authorized users are allowed");
            sessionStorage.removeItem("email");
            sessionStorage.removeItem("identity");
            setUser({ accessToken, refreshToken, shouldChangePassword });
            if (shouldChangePassword) {
                router.push("/reset-password");
            } else {
                // Note: We can't use redirect from searchParams here since it's not available
                // You can get it inside the LoginForm component or pass it as prop
                router.replace("/home");
            }

        } catch (error: any) {
            // Handle failed attempts
            const newAttempts = attempts + 1;
            setAttempts(newAttempts);

            // Check for lockout
            if (newAttempts >= RATE_LIMIT.MAX_ATTEMPTS) {
                setIsLocked(true);
                setLockoutTime(Date.now() + RATE_LIMIT.WINDOW_MS);

                toast.success(`Too many failed attempts. Please try again in 15 minutes or use a backup code.`);
                setShowBackupOption(true);
            } else {
                toast(`Please check your code and try again. ${RATE_LIMIT.MAX_ATTEMPTS - newAttempts} attempts remaining.`);
            }

            // Clear OTP field on error
            form.setValue("otp", "");
            form.setFocus("otp");
        }
    };

    // Handle resend OTP
    const handleResendOtp = useCallback(async () => {
        if (resendCountdown > 0 || !email) return;

        try {
            await resendMutation.mutateAsync({ email });

            setResendCountdown(RATE_LIMIT.RESEND_COOLDOWN);
            setProgress(0); // Reset progress

            toast.success(`A new verification code has been sent to ${email}.`);

        } catch (error) {
            toast.error("Unable to resend OTP. Please try again later.");
        }
    }, [email, resendCountdown, resendMutation]);

    // If locked, show countdown
    useEffect(() => {
        if (lockoutTime) {
            const interval = setInterval(() => {
                const remaining = Math.max(0, Math.ceil((lockoutTime - Date.now()) / 1000));
                setCountdown(remaining);

                if (remaining <= 0) {
                    setIsLocked(false);
                    setLockoutTime(null);
                    setAttempts(0);
                    setShowBackupOption(false);
                }
            }, 1000);

            return () => clearInterval(interval);
        }
    }, [lockoutTime]);

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="mx-auto flex w-full flex-col justify-center space-y-6 sm:w-[350px]"
        >
            <Card className="border-2">
                <CardHeader className="space-y-1">
                    <CardTitle className="text-2xl text-center">
                        Two-Factor Authentication
                    </CardTitle>
                    <CardDescription className="text-center">
                        Enter the 6-digit code from your authenticator app
                    </CardDescription>
                </CardHeader>

                <CardContent className="grid gap-4">
                    {/* Security Alert */}
                    <Alert variant={isLocked ? "destructive" : "default"}>
                        {isLocked ? (
                            <Icons.alertCircle className="h-4 w-4" />
                        ) : (
                            <Icons.shield className="h-4 w-4" />
                        )}
                        <AlertTitle>
                            {isLocked ? "Account Locked" : "Secure Verification"}
                        </AlertTitle>
                        <AlertDescription>
                            {isLocked
                                ? `Too many failed attempts. Unlock in ${Math.floor(countdown / 60)}:${(countdown % 60).toString().padStart(2, '0')}`
                                : `Code expires in 5 minutes • ${RATE_LIMIT.MAX_ATTEMPTS - attempts} attempts remaining`
                            }
                        </AlertDescription>
                    </Alert>

                    {/* OTP Expiry Progress */}
                    {!isLocked && (
                        <div className="space-y-2">
                            <Progress value={progress} className="h-1" />
                            <p className="text-xs text-muted-foreground text-right">
                                Code expires in {Math.floor((300 - (progress * 3)) / 60)}:
                                {((300 - (progress * 3)) % 60).toString().padStart(2, '0')}
                            </p>
                        </div>
                    )}

                    <Form {...form}>
                        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                            <FormField
                                control={form.control}
                                name="otp"
                                render={({ field }) => (
                                    <FormItem className="space-y-4">
                                        <FormLabel className="text-center block">
                                            Verification Code
                                        </FormLabel>
                                        <FormControl>
                                            <div className="flex justify-center">
                                                <InputOTP
                                                    maxLength={6}
                                                    value={field.value}
                                                    onChange={(value) => {
                                                        field.onChange(value);
                                                        // Auto-submit on complete
                                                        if (value.length === 6) {
                                                            form.handleSubmit(onSubmit)();
                                                        }
                                                    }}
                                                    disabled={isLocked || verifyMutation.isPending}
                                                    pattern="^[0-9]+$"
                                                    autoComplete="one-time-code"
                                                    inputMode="numeric"
                                                >
                                                    <InputOTPGroup>
                                                        {Array.from({ length: 6 }).map((_, i) => (
                                                            <InputOTPSlot
                                                                key={i}
                                                                index={i}
                                                                className="w-12 h-12 text-2xl"
                                                            />
                                                        ))}
                                                    </InputOTPGroup>
                                                </InputOTP>
                                            </div>
                                        </FormControl>
                                        <FormDescription className="text-center">
                                            Enter the 6-digit code from your authenticator app
                                        </FormDescription>
                                        <FormMessage className="text-center" />
                                    </FormItem>
                                )}
                            />

                            <Button
                                type="submit"
                                className="w-full"
                                disabled={isLocked || verifyMutation.isPending}
                            >
                                {verifyMutation.isPending && (
                                    <Icons.spinner className="mr-2 h-4 w-4 animate-spin" />
                                )}
                                Verify and Continue
                            </Button>
                        </form>
                    </Form>

                    {/* Resend Options */}
                    <div className="relative">
                        <div className="absolute inset-0 flex items-center">
                            <span className="w-full border-t" />
                        </div>
                        <div className="relative flex justify-center text-xs uppercase">
                            <span className="bg-background px-2 text-muted-foreground">
                                Need help?
                            </span>
                        </div>
                    </div>

                    <div className="flex flex-col space-y-2">
                        <Button
                            variant="outline"
                            onClick={handleResendOtp}
                            disabled={resendCountdown > 0 || isLocked || resendMutation.isPending}
                            className="w-full"
                        >
                            {resendMutation.isPending ? (
                                <Icons.spinner className="mr-2 h-4 w-4 animate-spin" />
                            ) : (
                                <Icons.refresh className="mr-2 h-4 w-4" />
                            )}
                            Resend Code {resendCountdown > 0 && `(${resendCountdown}s)`}
                        </Button>
                    </div>
                </CardContent>

                <CardFooter className="flex flex-col space-y-2">
                    <div className="text-sm text-muted-foreground text-center">
                        <Link
                            href="/login"
                            className="hover:text-brand underline underline-offset-4"
                        >
                            ← Back to login
                        </Link>
                    </div>

                    {/* Security Badge */}
                    <div className="flex items-center justify-center text-xs text-muted-foreground">
                        <Icons.lock className="mr-1 h-3 w-3" />
                        <span>Secure 2FA Verification</span>
                    </div>
                </CardFooter>
            </Card>
        </motion.div>
    );
}

// Loading fallback component
function LoadingFallback() {
    return (
        <div className="container flex h-screen w-screen flex-col items-center justify-center">
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="mx-auto flex w-full flex-col justify-center space-y-6 sm:w-[350px]"
            >
                <Card className="border-2">
                    <CardHeader className="space-y-1">
                        <CardTitle className="text-2xl text-center">
                            Two-Factor Authentication
                        </CardTitle>
                        <CardDescription className="text-center">
                            Loading verification page...
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="flex justify-center py-8">
                        <Icons.spinner className="h-8 w-8 animate-spin text-muted-foreground" />
                    </CardContent>
                </Card>
            </motion.div>
        </div>
    );
}

// Main page component with Suspense wrapper
export default function TwoFactorVerificationPage() {
    return (
        <Suspense fallback={<LoadingFallback />}>
            <TwoFactorVerificationContent />
        </Suspense>
    );
}