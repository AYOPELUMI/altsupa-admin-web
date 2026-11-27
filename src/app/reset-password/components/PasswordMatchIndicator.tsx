"use client";
import { Check } from 'lucide-react';

interface PasswordMatchIndicatorProps {
    watchConfirmPassword: string;
    watchPassword: string;
    error?: string;
}

export const PasswordMatchIndicator = ({
    watchConfirmPassword,
    watchPassword,
    error
}: PasswordMatchIndicatorProps) => {
    if (!watchConfirmPassword || error) return null;

    const passwordsMatch = watchPassword === watchConfirmPassword;

    if (!passwordsMatch) return null;

    return (
        <div className="mt-1 flex items-center gap-2">
            <Check size={16} className="text-green-600" />
            <span className="text-xs text-green-600">Passwords match</span>
        </div>
    );
};