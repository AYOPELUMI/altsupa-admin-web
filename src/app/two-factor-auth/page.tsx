"use client";
import { useState, useEffect, useRef, Suspense } from 'react';
import { ArrowLeft, RefreshCw, Shield, Clock, Mail } from 'lucide-react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAxios } from '@/hooks/useAxios';
import useAuthStore from '@/store/auth';

function TwoFactorAuthContent() {
    const [code, setCode] = useState<string[]>(Array(6).fill(''));
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const [resendLoading, setResendLoading] = useState(false);
    const [resendCooldown, setResendCooldown] = useState(0);
    const [userId, setUserId] = useState('');
    const [email, setEmail] = useState('');

    const router = useRouter();
    const searchParams = useSearchParams();
    const axios = useAxios();
    const setUser = useAuthStore((state) => state.setUser);
    const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

    useEffect(() => {
        // Get userId and email from URL parameters (guard searchParams)
        const urlUserId = searchParams?.get('userId') ?? '';
        const urlEmail = searchParams?.get('email') ?? '';
        setUserId(urlUserId);
        setEmail(urlEmail);

        if (!urlUserId) {
            setError('Invalid authentication session. Please log in again.');
        }

        // Focus first input on mount
        inputRefs.current[0]?.focus();
    }, [searchParams]);

    useEffect(() => {
        let timer: NodeJS.Timeout;
        if (resendCooldown > 0) {
            timer = setTimeout(() => setResendCooldown(resendCooldown - 1), 1000);
        }
        return () => clearTimeout(timer);
    }, [resendCooldown]);

    const handleChange = (index: number, value: string) => {
        // Only allow numbers
        const numericValue = value.replace(/[^0-9]/g, '');

        if (numericValue.length <= 1) {
            const newCode = [...code];
            newCode[index] = numericValue;
            setCode(newCode);
            setError(''); // Clear error when user starts typing

            // Auto-focus next input
            if (numericValue && index < 5) {
                inputRefs.current[index + 1]?.focus();
            }
        }
    };

    const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Backspace') {
            if (!code[index] && index > 0) {
                // Move to previous input if current is empty
                inputRefs.current[index - 1]?.focus();
            } else {
                // Clear current input
                const newCode = [...code];
                newCode[index] = '';
                setCode(newCode);
            }
        } else if (e.key === 'ArrowLeft' && index > 0) {
            inputRefs.current[index - 1]?.focus();
        } else if (e.key === 'ArrowRight' && index < 5) {
            inputRefs.current[index + 1]?.focus();
        }
    };

    const handlePaste = (e: React.ClipboardEvent) => {
        e.preventDefault();
        const pasteData = e.clipboardData.getData('text').replace(/[^0-9]/g, '');

        if (pasteData.length === 6) {
            const newCode = pasteData.split('');
            setCode(newCode);
            inputRefs.current[5]?.focus(); // Focus last input after paste
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        const authCode = code.join('');

        if (authCode.length !== 6) {
            setError('Please enter the complete 6-digit code');
            return;
        }

        setLoading(true);
        setError('');

        try {
            const response = await axios.post('/users/2fa/validate', {
                userId: Number(userId),
                token: authCode,
            });

            const { accessToken, refreshToken } = response.data.data;
            setUser({ accessToken, refreshToken });
            router.push('/home');
        } catch (err: any) {
            setError(err.response?.data?.message || err.message || 'Invalid verification code');
            // Clear the code on error
            setCode(Array(6).fill(''));
            inputRefs.current[0]?.focus();
        } finally {
            setLoading(false);
        }
    };

    const handleResendCode = async () => {
        if (resendCooldown > 0) return;

        setResendLoading(true);
        setError('');

        try {
            await axios.post('/users/2fa/resend', { userId: Number(userId) });
            setResendCooldown(60); // 60 second cooldown
        } catch (err: any) {
            setError(err.response?.data?.message || err.message || 'Failed to resend code');
        } finally {
            setResendLoading(false);
        }
    };

    const handleBackToLogin = () => {
        router.push('/login');
    };

    const isCodeComplete = code.every(digit => digit !== '');

    return (
        <div className="min-h-screen flex items-center justify-center bg-white text-gray-900">
            <div className="max-w-4xl w-full grid grid-cols-1 md:grid-cols-2 gap-6 p-6">
                <div className="hidden md:flex flex-col justify-center px-8 rounded-lg bg-gradient-to-b from-gray-50 to-gray-100 border border-gray-200 shadow-lg">
                    <div className="flex items-center gap-4 mb-4">
                        <img src="/logo/altbank-optimized.png" alt="logo" className="w-16 h-16 object-contain rounded-md" />
                        <div>
                            <h2 className="text-2xl font-extrabold text-gray-900">AltSupa</h2>
                            <p className="text-xs text-gray-600">A product of the Alternative Bank</p>
                        </div>
                    </div>

                    <div className="flex items-center gap-3 mb-6">
                        <div className="p-3 rounded-lg bg-amber-100">
                            <Shield className="w-6 h-6 text-amber-600" />
                        </div>
                        <div>
                            <h3 className="font-semibold text-gray-900">Enhanced Security</h3>
                            <p className="text-sm text-gray-600">Two-factor authentication keeps your account secure</p>
                        </div>
                    </div>

                    <ul className="mt-6 space-y-3 text-sm text-gray-700">
                        <li>• Secure two-factor authentication</li>
                        <li>• Email-based verification codes</li>
                        <li>• Enhanced account protection</li>
                        <li>• Instant code delivery</li>
                    </ul>

                    <p className="mt-6 text-sm text-gray-600">Need help? <a href="#" className="text-amber-600 hover:text-amber-700">Contact IT Support</a></p>
                </div>

                <div className="bg-white p-6 rounded-lg shadow-lg border border-gray-200 relative">
                    <div className="flex items-center gap-3 mb-6">
                        <button
                            onClick={handleBackToLogin}
                            className="text-gray-600 hover:text-amber-600 transition-colors"
                        >
                            <ArrowLeft size={20} />
                        </button>
                        <h2 className="text-2xl font-bold text-gray-900">Two-Factor Authentication</h2>
                    </div>

                    <div className="flex items-center gap-3 mb-4">
                        <div className="p-2 rounded-lg bg-blue-100">
                            <Mail className="w-5 h-5 text-blue-600" />
                        </div>
                        <div>
                            <p className="text-gray-900 font-medium">Verification code sent</p>
                            <p className="text-sm text-gray-600">
                                {email ? `Check your email: ${email}` : 'Check your registered email address'}
                            </p>
                        </div>
                    </div>

                    <p className="text-gray-600 mb-6">
                        Enter the 6-digit verification code sent to your email to complete sign-in.
                    </p>

                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div>
                            <label className="text-sm text-gray-700 mb-3 block">Verification Code</label>
                            <div className="flex gap-3 justify-center" onPaste={handlePaste}>
                                {code.map((digit, index) => (
                                    <input
                                        key={index}
                                        ref={(el) => { inputRefs.current[index] = el; }}
                                        type="text"
                                        inputMode="numeric"
                                        value={digit}
                                        onChange={(e) => handleChange(index, e.target.value)}
                                        onKeyDown={(e) => handleKeyDown(index, e)}
                                        maxLength={1}
                                        className="w-12 h-12 text-center text-lg font-semibold bg-white border-2 border-gray-300 rounded-lg focus:border-amber-500 focus:ring-1 focus:ring-amber-500 focus:outline-none transition-colors"
                                    />
                                ))}
                            </div>
                        </div>

                        {error && (
                            <div className="text-red-500 text-sm bg-red-50 p-3 rounded border border-red-200 flex items-center gap-2">
                                <span>{error}</span>
                            </div>
                        )}

                        <div>
                            <button
                                type="submit"
                                disabled={loading || !isCodeComplete}
                                className="w-full bg-amber-500 hover:bg-amber-600 disabled:bg-gray-300 disabled:cursor-not-allowed text-white py-3 rounded font-medium transition-colors flex items-center justify-center gap-2"
                            >
                                {loading ? (
                                    <>
                                        <RefreshCw className="w-4 h-4 animate-spin" />
                                        Verifying...
                                    </>
                                ) : (
                                    'Verify & Continue'
                                )}
                            </button>
                        </div>
                    </form>

                    <div className="mt-6 text-center space-y-3">
                        <p className="text-sm text-gray-600">Didn't receive the code?</p>

                        <button
                            onClick={handleResendCode}
                            disabled={resendCooldown > 0 || resendLoading}
                            className="text-amber-600 hover:text-amber-700 disabled:text-gray-400 disabled:cursor-not-allowed text-sm font-medium flex items-center justify-center gap-2 mx-auto transition-colors"
                        >
                            {resendLoading ? (
                                <>
                                    <RefreshCw className="w-4 h-4 animate-spin" />
                                    Sending...
                                </>
                            ) : resendCooldown > 0 ? (
                                <>
                                    <Clock className="w-4 h-4" />
                                    Resend in {resendCooldown}s
                                </>
                            ) : (
                                'Resend Code'
                            )}
                        </button>
                    </div>

                    <div className="mt-6 text-center">
                        <p className="text-sm text-gray-600">
                            Having trouble?{' '}
                            <button
                                onClick={handleBackToLogin}
                                className="text-amber-600 hover:text-amber-700 hover:underline font-medium"
                            >
                                Back to login
                            </button>
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default function TwoFactorAuthPage() {
    return (
        <Suspense fallback={<div className="min-h-screen bg-gray-50 flex items-center justify-center">
            <div className="text-center">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
                <p className="text-gray-600 mt-2">Loading...</p>
            </div>
        </div>}>
            <TwoFactorAuthContent />
        </Suspense>
    );
}
