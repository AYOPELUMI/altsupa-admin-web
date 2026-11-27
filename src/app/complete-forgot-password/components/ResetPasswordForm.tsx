"use client";
import { ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { PasswordInput } from './PasswordInput';
import { PasswordMatchIndicator } from './PasswordMatchIndicator';
import { useRouter } from 'next/navigation';

interface ResetPasswordFormProps {
    register: any;
    handleSubmit: any;
    onSubmit: any;
    watchPassword: string;
    watchConfirmPassword: string;
    errors: any;
    isValid: boolean;
    isDirty: boolean;
    loading: boolean;
    passwordStrength: any;
    onBackToLogin: () => void;
}

export const ResetPasswordForm = ({
    register,
    handleSubmit,
    onSubmit,
    watchPassword,
    watchConfirmPassword,
    errors,
    isValid,
    loading,
    passwordStrength,
    onBackToLogin
}: ResetPasswordFormProps) => {
    const router = useRouter()
    return (
        <>
            <div className="flex items-center gap-3 mb-6">
                <button
                    onClick={() => {
                        router.back()
                    }}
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
                <div>
                    <label htmlFor="otp" className="block text-sm font-medium text-gray-700 mb-1">
                        OTP
                    </label>
                    <Input
                        id="otp"
                        placeholder="Enter OTP"
                        {...register('otp')}
                        autoComplete="one-time-code"
                        maxLength={6}
                        onChange={() => {
                            register.clearErrors('root');

                        }}
                    />
                    {errors.otp?.message && (
                        <p className="text-red-500 text-xs mt-1">{errors.otp.message}</p>
                    )}
                </div>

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