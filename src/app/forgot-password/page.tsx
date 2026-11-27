"use client";
import { useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useAxios } from '@/hooks/useAxios';
import { Button } from '@/components/ui/button';

export default function ForgotPasswordPage() {
    const [email, setEmail] = useState('');
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const [isSubmitted, setIsSubmitted] = useState(false);
    const router = useRouter();
    const axios = useAxios();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        setMessage('');

        try {
            const response = await axios.post('/auth/forgot-password', { email });
            setMessage(response.data.message || 'Password reset link has been sent to your email.');
            // setIsSubmitted(true);
            router.push(`/complete-forgot-password?email=${encodeURIComponent(email)}`)
        } catch (err: any) {
            setError(err.response?.data?.message || err.message || 'Failed to send reset link');
        } finally {
            setLoading(false);
        }
    };

    const handleBackToLogin = () => {
        router.push('/login');
    };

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

                    <ul className="mt-6 space-y-3 text-sm text-gray-700">
                        <li>• Secure password recovery process</li>
                        <li>• Email verification for security</li>
                        <li>• Quick account access restoration</li>
                        <li>• 24/7 customer support available</li>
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
                        <h2 className="text-2xl font-bold text-gray-900">
                            {isSubmitted ? 'Check Your Email' : 'Forgot Password'}
                        </h2>
                    </div>

                    {!isSubmitted ? (
                        <>
                            <p className="text-gray-600 mb-6">
                                Enter your email address and we'll send you a link to reset your password.
                            </p>

                            <form onSubmit={handleSubmit} className="space-y-4">
                                <div>
                                    <label className="text-sm text-gray-700">Email Address</label>
                                    <input
                                        type="email"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        className="w-full mt-1 p-2 rounded bg-white border border-gray-300 focus:border-amber-500 focus:ring-1 focus:ring-amber-500 text-gray-900"
                                        placeholder="Enter your email address"
                                        required
                                    />
                                </div>

                                {error && (
                                    <div className="text-red-500 text-sm bg-red-50 p-3 rounded border border-red-200">
                                        {error}
                                    </div>
                                )}

                                <div className='flex justify-end'>
                                    <Button
                                        type="submit"
                                        disabled={loading || !email}

                                    >
                                        {loading ? 'Sending...' : 'Send Reset Link'}
                                    </Button>
                                </div>
                            </form>
                        </>
                    ) : (
                        <div className="text-center space-y-4">
                            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                                <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                </svg>
                            </div>

                            <h3 className="text-lg font-semibold text-gray-900">Email Sent Successfully!</h3>

                            {message && (
                                <div className="text-green-600 text-sm bg-green-50 p-3 rounded border border-green-200">
                                    {message}
                                </div>
                            )}

                            <p className="text-gray-600 text-sm">
                                We've sent a password reset link to <strong>{email}</strong>.
                                Please check your email and follow the instructions to reset your password.
                            </p>

                            <div className="space-y-2 pt-4">
                                <Button
                                    onClick={handleBackToLogin}
                                    variant={"ghost"}
                                >
                                    Back to Login
                                </Button>

                                <Button
                                    onClick={() => {
                                        setIsSubmitted(false);
                                        setEmail('');
                                        setMessage('');
                                        setError('');
                                    }}

                                >
                                    Try a different email
                                </Button>
                            </div>
                        </div>
                    )}

                    <div className="mt-6 text-center">
                        <p className="text-sm text-gray-600">
                            Remember your password?{' '}
                            <Button
                                onClick={handleBackToLogin}
                                variant={"link"}
                            >
                                Sign in here
                            </Button>
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}
