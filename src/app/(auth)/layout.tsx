"use client";
import { Geist, Geist_Mono } from "next/font/google";
import "../globals.css";
import DashboardLayout from "@/components/dashboard-layout-component";
import useAuthStore, { AuthUser } from "@/store/auth";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { useIdleSessionTimeout } from "@/hooks/useIdleSessionTimeout";
import { Loader2 } from "lucide-react";
import { CategoryProvider } from "./configuration/categories/context/CategoryContextProvider";
import { ProductProvider } from "./products/context/productContext";
import { VendorProvider } from "./vendors/context/vendorContext";
import { TagCategoryProvider } from "./configuration/tags/context/tagCategoryContext";
import { NotificationProvider } from "./notifications/context/notificationContext";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const isClient = typeof window !== 'undefined';
  const hasHydrated = isClient ? (useAuthStore.persist?.hasHydrated?.() ?? false) : true;

  const router = useRouter();

  const axios = require("@/hooks/useAxios").useAxios();
  const { user, _hasHydrated, setUser, setPermissions } = useAuthStore();
  const [isChecking, setIsChecking] = useState(true);

  const handleIdleTimeout = useCallback(() => {
    setPermissions([]);
    setUser(null);
    router.replace("/login?reason=inactive");
  }, [router, setPermissions, setUser]);

  const recordSessionActivity = useCallback(() => {
    void axios.post("/auth/session/activity").catch(() => undefined);
  }, [axios]);

  useIdleSessionTimeout(Boolean(user), handleIdleTimeout, recordSessionActivity);

  useEffect(() => {
    if (!_hasHydrated) return;

    if (!user) {
      router.push(
        `/login`
      )
      return;
    }

    (async () => {
      try {
        const me = await axios.get("/auth/admin/me");
        const { roles, ...userData } = me?.data?.data || {};
        //console.log({ me }, { userData })
        if (userData) {
          const pickedFields = {
            id: userData.id,
            username: userData.username,
            avatar: userData.avatar,
            firstName: userData.firstName,
            lastName: userData.lastName,
            email: userData.email,
            isEmailConfirmed: userData.isEmailConfirmed,
            isTwoFAEnabled: userData.isTwoFAEnabled,
            status: userData.status,
            needPasswordReset: userData.needPasswordReset,
            isVendor: userData.isVendor,
            isTechnician: userData.isTechnician,
            isDeactivated: userData.isDeactivated,
            hasPin: userData.hasPin,
            phoneNumber: userData.phoneNumber,
            isActive: userData.isActive,
            createdAt: userData.createdAt,
            updatedAt: userData.updatedAt,
            dateOfBirth: userData.dateOfBirth,
            shouldChangePassword: userData.shouldChangePassword, // Make sure this is included
          };

          // Check if password change is required BEFORE updating the store
          if (userData.shouldChangePassword) {
            router.replace("/reset-password");
            return; // Stop execution here to prevent updating store
          }

          setUser({ ...user, ...pickedFields } as AuthUser);
        }

        if (roles) {
          const oldUser = useAuthStore.getState().user;
          const newUser = { ...oldUser, roles };
          setUser(newUser as AuthUser);
          const permissions: string[] = Array.from(new Set(roles.flatMap((role: any) => role.permissions?.map((p: any) => p.permissionString) || [])));
          //console.log({ permissions })
          setPermissions(permissions);
        }
        setIsChecking(false);
      } catch (err) {
        console.error("Error fetching user data:", err);
        setPermissions([]);
        setUser(null);
        router.replace("/login?reason=unauthorized");
      }
    })();
  }, [_hasHydrated]);

  //console.log({ user })

  // Show loading while checking authentication
  if (!hasHydrated || isChecking) {
    return (
      <div className="flex w-screen h-screen justify-center items-center text-4xl">
        <img src="/logo/altbank-large.webp" className="animate-pulse " />
      </div>
    );
  }



  return (
    <div className={`${geistSans.variable} ${geistMono.variable} antialiased`}>
      <CategoryProvider>
        <VendorProvider>
          <ProductProvider>
            <TagCategoryProvider>

              <NotificationProvider>

                <DashboardLayout>
                  {children}
                </DashboardLayout>
              </NotificationProvider>
            </TagCategoryProvider>
          </ProductProvider>

        </VendorProvider>
      </CategoryProvider>
    </div>
  );
}
