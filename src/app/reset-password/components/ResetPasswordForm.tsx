"use client";
import { ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { PasswordInput } from './PasswordInput';
import { PasswordMatchIndicator } from './PasswordMatchIndicator';

interface ResetPasswordFormProps {
    register: any;
    handleSubmit: any;
    onSubmit: any;
    watchPassword: string;
    watchConfirmPassword: string;
    watchCurrentPassword: string;
    errors: any;
    isValid: boolean;
    isDirty: boolean;
    loading: boolean;
    passwordStrength: any;
    currentPasswordStrength: any;
    onBackToLogin: () => void;
}

export const ResetPasswordForm = ({
    register,
    handleSubmit,
    onSubmit,
    watchPassword,
    watchConfirmPassword,
    watchCurrentPassword,
    errors,
    isValid,
    isDirty,
    loading,
    passwordStrength,
    currentPasswordStrength,
    onBackToLogin
}: ResetPasswordFormProps) => {
    return (
        <>
            <div className="flex items-center gap-3 mb-6">
                <button
                    onClick={onBackToLogin}
                    className="text-gray-600 hover:text-amber-600 transition-colors"
                >
                    <ArrowLeft size={20} />
                </button>
                <h2 className="text-2xl font-bold text-gray-900">Reset Password</h2>
            </div>

            <p className="text-gray-600 mb-6">
                Create a new password for your account. Make sure it's strong and secure.
            </p>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                <PasswordInput
                    label="Current Password"
                    placeholder="Enter current password"
                    register={register('currentPassword')}
                    error={errors.currentPassword?.message}
                    showStrength={!!watchCurrentPassword}
                    passwordStrength={currentPasswordStrength}
                />

                <PasswordInput
                    label="New Password"
                    placeholder="Enter new password"
                    register={register('password')}
                    error={errors.password?.message}
                    showStrength={!!watchPassword}
                    passwordStrength={passwordStrength}
                />

                <div>
                    <PasswordInput
                        label="Confirm Password"
                        placeholder="Confirm new password"
                        register={register('confirmPassword')}
                        error={errors.confirmPassword?.message}
                    />
                    <PasswordMatchIndicator
                        watchConfirmPassword={watchConfirmPassword}
                        watchPassword={watchPassword}
                        error={errors.confirmPassword?.message}
                    />
                </div>

                {errors.root && (
                    <div className="text-red-500 text-sm bg-red-50 p-3 rounded border border-red-200">
                        {errors.root.message}
                    </div>
                )}

                <div className='w-fit ml-auto'>
                    <Button
                        type="submit"
                        disabled={loading}
                    >
                        {loading ? 'Resetting Password...' : 'Reset Password'}
                    </Button>
                </div>
            </form>
        </>
    );
};