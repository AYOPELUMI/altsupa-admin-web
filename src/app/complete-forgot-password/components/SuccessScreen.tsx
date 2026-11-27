"use client";
import { Check } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface SuccessScreenProps {
    onBackToLogin: () => void;
}

export const SuccessScreen = ({ onBackToLogin }: SuccessScreenProps) => {
    return (
        <div className="text-center space-y-4">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Check className="w-8 h-8 text-green-600" />
            </div>

            <h3 className="text-xl font-semibold text-gray-900">Password Reset Successful!</h3>

            <p className="text-gray-600">
                Your password has been successfully reset. You can now log in with your new password.
            </p>

            <Button onClick={onBackToLogin}>
                Continue to Login
            </Button>
        </div>
    );
};