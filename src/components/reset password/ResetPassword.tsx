"use client";

import { FormEvent, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { useGetAUserApi } from "@/app/(auth)/user-management/users/api/gat-a-user";
import { UserProfile } from "@/store/auth";
import { useResetUserPasswordApi } from "@/app/(auth)/user-management/users/api/reset-user-password";
import { Input } from "../ui/input";
import { Label } from "../ui/label";

export default function ResetPassword({
    id
}: { id: string }) {
    const resetPassword = useResetUserPasswordApi();
    const [formData, setFormData] = useState({
        user: "",
        password: "", // Keep this if you plan to use password input later
    });

    const { data: userProfile } = useGetAUserApi(id);
    const [user, setUser] = useState<UserProfile | null>(null);

    const handleChange = (
        e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
    ) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        try {
            // Fixed: Check if user exists and has an id
            if (!user?.id) {
                toast.error("User not found");
                return;
            }

            await resetPassword.mutateAsync(user.id.toString());
            toast.success("Password reset successfully");

            // Reset form if needed
            setFormData(prev => ({ ...prev, password: "" }));

        } catch (error: any) {
            toast.error(error?.message ?? "An error occurred");
        }
    };

    useEffect(() => {
        if (userProfile?.data) {
            const userData = userProfile.data;
            setUser(userData);

            // Fixed: Added space between first and last name
            setFormData(prev => ({
                ...prev,
                user: `${userData.firstName || ''} ${userData.lastName || ''}`.trim()
            }));
        }
    }, [userProfile]);

    return (
        <div>
            <form
                onSubmit={handleSubmit}
                className="mt-12 px-6 max-w-full sm:mt-6 pb-12"
            >
                <Label>
                    Name of User
                </Label>
                <Input
                    type="text"
                    name="user"
                    value={formData.user}
                    onChange={handleChange}
                    readOnly={true}
                />

                {/* Uncomment and use this when you want to allow custom password input */}
                {/*
                <div className="relative w-full mt-6">
                    <Input
                        type="password"
                        name="password"
                        value={formData.password}
                        onChange={handleChange}
                        label="New Password"
                        required
                    />
                </div>
                */}

                <div className="mt-10 flex w-full justify-end">
                    <button
                        type="submit"
                        disabled={resetPassword.isPending}
                        className="block rounded-md bg-[#A8353A] px-4 py-3.5 text-center text-xs font-semibold text-white disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        {resetPassword.isPending ? "Resetting..." : "Reset"}
                    </button>
                </div>
            </form>
        </div>
    );
}