"use client";
import { Suspense } from 'react';
import { useResetPassword } from './hook';
import { Sidebar } from './components/Sidebar';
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
        errors,
        isValid,
        isDirty,
        onSubmit,
        handleBackToLogin,
        passwordStrength,
    } = useResetPassword();

    return (
        <div className="min-h-screen flex items-center justify-center bg-white text-gray-900">
            <div className="max-w-4xl w-full grid grid-cols-1 md:grid-cols-2 gap-6 p-6">
                <Sidebar />

                <div className="bg-white p-6 rounded-lg shadow-lg border border-gray-200 relative">
                    {!isSuccess ? (
                        <ResetPasswordForm
                            register={register}
                            handleSubmit={handleSubmit}
                            onSubmit={onSubmit}
                            watchPassword={watchPassword}
                            watchConfirmPassword={watchConfirmPassword}
                            errors={errors}
                            isValid={isValid}
                            isDirty={isDirty}
                            loading={loading}
                            passwordStrength={passwordStrength}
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