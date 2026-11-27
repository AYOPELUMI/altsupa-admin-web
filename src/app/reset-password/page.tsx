"use client";
import { Suspense } from 'react';
import { useResetPassword } from './hook';
import { ResetPasswordForm } from './components/ResetPasswordForm';
import { SuccessScreen } from './components/SuccessScreen';

function ResetPasswordContent() {
    const {
        loading,
        isSuccess,
        register,
        handleSubmit,
        watchPassword,
        watchConfirmPassword,
        watchCurrentPassword,
        errors,
        isValid,
        isDirty,
        onSubmit,
        handleBackToLogin,
        passwordStrength,
        currentPasswordStrength,
    } = useResetPassword();

    return (
        <div className="min-h-screen flex items-center justify-center bg-white text-gray-900">
            <div className="max-w-4xl w-full grid grid-cols-1 md:grid-cols-2 gap-6 p-6">
                <div className="hidden md:flex flex-col justify-center px-8 rounded-lg bg-gradient-to-b from-gray-50 to-gray-100 border border-gray-200 shadow-lg">
                    <div className="flex items-center gap-4 mb-4">
                        <img
                            src="/logo/altbank-optimized.png"
                            alt="logo"
                            className="w-16 h-16 object-contain rounded-md"
                        />
                        <div>
                            <h2 className="text-2xl font-extrabold text-gray-900">AltSupa</h2>
                            <p className="text-xs text-gray-600">
                                A product of the Alternative Bank
                            </p>
                        </div>
                    </div>
                    <ul className="mt-6 space-y-3 text-sm text-gray-700">
                        <li>• Complete facility lifecycle management</li>
                        <li>• Application & approval workflows</li>
                        <li>• Real-time portfolio tracking</li>
                        <li>• Risk assessment & monitoring</li>
                    </ul>
                </div>
                <div className="bg-white p-6 rounded-lg shadow-lg border border-gray-200 relative">
                    {!isSuccess ? (
                        <ResetPasswordForm
                            register={register}
                            handleSubmit={handleSubmit}
                            onSubmit={onSubmit}
                            watchPassword={watchPassword}
                            watchConfirmPassword={watchConfirmPassword}
                            watchCurrentPassword={watchCurrentPassword}
                            errors={errors}
                            isValid={isValid}
                            isDirty={isDirty}
                            loading={loading}
                            passwordStrength={passwordStrength}
                            currentPasswordStrength={currentPasswordStrength}
                            onBackToLogin={handleBackToLogin}
                        />
                    ) : (
                        <SuccessScreen onBackToLogin={handleBackToLogin} />
                    )}
                </div>
            </div>
        </div>
    );
}

export default function ResetPasswordPage() {
    return (
        <Suspense fallback={<div className="min-h-screen bg-gray-50 flex items-center justify-center">
            <div className="text-center">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
                <p className="text-gray-600 mt-2">Loading...</p>
            </div>
        </div>}>
            <ResetPasswordContent />
        </Suspense>
    );
}