"use client";
import { Eye, EyeOff } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import useAuthStore from "@/store/auth";
import { useLoginMutation } from "./api";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { loginSchema } from "./schema";
import { z } from "zod";
import { useState, Suspense } from "react";
import { Button } from "@/components/ui/button";
import Image from "next/image";

type LoginSchema = z.infer<typeof loginSchema>;

// Separate component that uses useSearchParams
function LoginFormContent() {
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirect = searchParams.get("redirect") || "/home";
  const login = useLoginMutation();
  const setUser = useAuthStore((state) => state.setUser);


  const {
    register,
    handleSubmit,

    formState: { errors, isLoading, isSubmitting },
  } = useForm<LoginSchema>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: searchParams.get("email") ?? "",
      password: "",
    },
  });

  const onSubmit = async (data: LoginSchema) => {
    setError("");
    try {
      const res = await login.mutateAsync(data);
      const { accessToken, refreshToken } = res.data;
      const { shouldChangePassword, isSystemUser, is2FaEnabled } = res.data.user;
      if (!isSystemUser) throw new Error("Only authorized users are allowed");
      sessionStorage.setItem("email", data.email)
      sessionStorage.setItem("identity", data.password)
      setUser({ accessToken, refreshToken, shouldChangePassword });
      if (is2FaEnabled) {
        router.push("/access-security")
        return;
      }
      if (shouldChangePassword) {
        router.push("/reset-password");
      } else {
        // Note: We can't use redirect from searchParams here since it's not available
        // You can get it inside the LoginForm component or pass it as prop
        router.replace("/home");
      }
    } catch (err: any) {
      const message = err.response?.data?.message || err.message || "Login failed";
      if (message.toLowerCase().includes("email verification is required")) {
        sessionStorage.setItem("verification_email", data.email);
        router.push(`/verify-email?email=${encodeURIComponent(data.email)}`);
        return;
      }
      setError(message);
    }
  };


  const loading = isLoading || isSubmitting || login.isPending;
  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div>
        <label className="text-sm text-gray-700">Email</label>
        <input
          type="email"
          {...register("email")}
          className="w-full mt-1 p-2 rounded border border-gray-300 focus:border-amber-500 focus:ring-1 focus:ring-amber-500"
        />
        {errors.email && <p className="text-red-500 text-sm">{errors.email.message}</p>}
      </div>

      <div>
        <label className="text-sm text-gray-700">Password</label>
        <div className="relative mt-1">
          <input
            type={showPassword ? "text" : "password"}
            {...register("password")}
            className="w-full p-2 rounded border border-gray-300 focus:border-amber-500 focus:ring-1 focus:ring-amber-500 pr-10"
          />
          <button
            type="button"
            onClick={() => setShowPassword((s) => !s)}
            className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-600 hover:text-amber-600"
          >
            {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        </div>
        {errors.password && <p className="text-red-500 text-sm">{errors.password.message}</p>}
      </div>

      {error && <div className="text-red-500">{error}</div>}

      <div className="flex justify-end">
        <Button variant="link" type="button" onClick={() => router.push("/forgot-password")}>
          Forgot Password?
        </Button>
      </div>

      <Button type="submit" disabled={login.isPending} className="w-full font-medium">
        {loading ? "Logging in ..." : "Login"}
      </Button>
    </form>
  );
}

// Wrapper component with Suspense
function LoginForm() {
  return (
    <Suspense fallback={<div className="text-center p-4">Loading login form...</div>}>
      <LoginFormContent />
    </Suspense>
  );
}

// Alternative approach: Move useSearchParams to the main component
export default function LoginPage() {


  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-white text-gray-900">
      {/* Logo at top of page */}
      <div className="mb-6">
        <Image src="/logo/launcher.png" alt="logo" width={72} height={72} className="object-contain" />
      </div>

      <div className="max-w-4xl w-full grid grid-cols-1 md:grid-cols-2 gap-6 p-6">
        {/* Sidebar */}
        <div className="hidden md:flex flex-col justify-center px-8 rounded-lg bg-linear-to-b from-gray-50 to-gray-100 border border-gray-200 shadow-lg">
          <div className="flex items-center gap-4 mb-4">
            <img src="/logo/altbank-optimized.png" alt="logo" className="w-16 h-16 object-contain rounded-md" />
            <div>
              <h2 className="text-2xl font-extrabold text-gray-900">AltSupa</h2>
              <p className="text-xs text-gray-800 font-bold">Retail Asset Factory Admin</p>
            </div>
          </div>
          <ul className="mt-6 space-y-3 text-sm text-gray-700">
            <li>• Complete facility lifecycle management</li>
            <li>• Application & approval workflows</li>
            <li>• Real-time portfolio tracking</li>
            <li>• Risk assessment & monitoring</li>
          </ul>
        </div>

        {/* Login Form */}
        <div className="bg-white p-6 rounded-lg shadow-lg border border-gray-200 relative">
          <h2 className="text-2xl font-bold text-gray-900 mb-6 text-center">Login</h2>
          <LoginForm />
        </div>
      </div>

      {/* Footer */}
      <div className="mt-8 flex flex-col items-center gap-3">
        <p className="text-sm text-gray-500">A Platform by The Alternative Bank</p>
        <div className="flex items-center gap-6">
          <Image src="/logo/altbank.png" alt="AltSupa" width={100} height={36} className="object-contain" />
          <Image src="/logo/l2.png" alt="The Alternative Bank" width={120} height={52} className="object-contain" />
        </div>
      </div>
    </div>
  );
}
