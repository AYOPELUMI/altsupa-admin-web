"use client";
import { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';

interface PasswordInputProps {
    label: string;
    placeholder: string;
    register: any;
    error?: string;
    showStrength?: boolean;
    passwordStrength?: any;
}

export const PasswordInput = ({
    label,
    placeholder,
    register,
    error,
    showStrength = false,
    passwordStrength
}: PasswordInputProps) => {
    const [showPassword, setShowPassword] = useState(false);

    return (
        <div>
            <label className="text-sm text-gray-700">{label}</label>
            <div className="relative mt-1">
                <input
                    type={showPassword ? 'text' : 'password'}
                    {...register}
                    className="w-full p-2 rounded bg-white border border-gray-300 focus:border-amber-500 focus:ring-1 focus:ring-amber-500 pr-10 text-gray-900"
                    placeholder={placeholder}
                />
                <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-600 hover:text-amber-600"
                >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
            </div>

            {error && (
                <p className="text-red-500 text-xs mt-1">{error}</p>
            )}

            {/* Password Strength Indicator */}
            {showStrength && passwordStrength && (
                <div className="mt-2">
                    <div className="flex items-center justify-between text-xs text-gray-600 mb-1">
                        <span>Password Strength</span>
                        <span className={`font-medium ${passwordStrength.strength >= 60 ? 'text-green-600' : passwordStrength.strength >= 40 ? 'text-yellow-600' : 'text-red-600'}`}>
                            {passwordStrength.label}
                        </span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                        <div
                            className={`h-2 rounded-full transition-all duration-300 ${passwordStrength.color}`}
                            style={{ width: `${passwordStrength.strength}%` }}
                        />
                    </div>
                </div>
            )}
        </div>
    );
};