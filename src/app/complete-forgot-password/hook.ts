"use client";
import { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAxios } from '@/hooks/useAxios';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { resetPasswordSchema, ResetPasswordFormData } from './schema';
import useAuthStore from '@/store/auth';

export const useResetPassword = () => {
    const [loading, setLoading] = useState(false);
    const [isSuccess, setIsSuccess] = useState(false);

    const router = useRouter();
    const axios = useAxios();
    const { setUser } = useAuthStore()
    const searchParams = useSearchParams();
    const email = searchParams?.get("email");
    console.log({ email })

    const {
        register,
        handleSubmit,
        watch,
        setValue,
        setError,
        formState: { errors, isValid, isDirty }
    } = useForm<ResetPasswordFormData>({
        resolver: zodResolver(resetPasswordSchema),
        mode: 'onChange',
        defaultValues: {
            password: '',
            confirmPassword: '',
            otp: ''
        }
    });

    const watchPassword = watch('password');
    const watchConfirmPassword = watch('confirmPassword');


    useEffect(() => {
        // Get token from URL parameters
    }, [searchParams, setValue, setError]);

    const onSubmit = async (data: ResetPasswordFormData) => {
        setLoading(true);

        try {
            await axios.post('/auth/update-password', {
                newPassword: data.confirmPassword,
                otp: data.otp,
                email: email
            });
            setUser(null)
            setIsSuccess(true);
        } catch (err: any) {
            setError('root', {
                type: 'manual',
                message: err.response?.data?.message || err.message || 'Failed to reset password'
            });
        } finally {
            setLoading(false);
        }
    };

    const handleBackToLogin = () => {
        router.push('/login');
    };

    const getPasswordStrength = (pwd: string) => {
        if (!pwd) return { strength: 0, label: '', color: '' };

        let score = 0;
        if (pwd.length >= 8) score += 1;
        if (/(?=.*[a-z])/.test(pwd)) score += 1;
        if (/(?=.*[A-Z])/.test(pwd)) score += 1;
        if (/(?=.*\d)/.test(pwd)) score += 1;
        if (/(?=.*[!@#$%^&*])/.test(pwd)) score += 1;

        const labels = ['Very Weak', 'Weak', 'Fair', 'Good', 'Strong'];
        const colors = ['bg-red-500', 'bg-orange-500', 'bg-yellow-500', 'bg-blue-500', 'bg-green-500'];

        return {
            strength: (score / 5) * 100,
            label: labels[score - 1] || 'Very Weak',
            color: colors[score - 1] || 'bg-gray-300'
        };
    };

    const passwordStrength = getPasswordStrength(watchPassword);

    return {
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
        setError
    };
};