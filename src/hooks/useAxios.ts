"use client"

import axios, { AxiosInstance } from "axios";
import { useMemo } from "react";
import useAuthStore, { AuthUser } from "@/store/auth";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";

const BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL;
const REFRESH_WINDOW_SECONDS = 120;
let refreshPromise: Promise<string> | null = null;

function tokenSecondsRemaining(token: string) {
  try {
    const payload = JSON.parse(atob(token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')));
    return typeof payload.exp === "number" ? payload.exp - Math.floor(Date.now() / 1000) : -1;
  } catch {
    return -1;
  }
}

async function refreshAccessToken() {
  if (refreshPromise) return refreshPromise;
  const currentUser = useAuthStore.getState().user;
  if (!currentUser?.refreshToken) throw new Error("No refresh token available");

  refreshPromise = axios.post(`${BASE_URL}/auth/refresh-token`, {
    refreshToken: currentUser.refreshToken,
  }).then((response) => {
    const accessToken = response.data?.data?.accessToken;
    if (!accessToken) throw new Error("Refresh response did not include an access token");
    useAuthStore.getState().setUser({ ...useAuthStore.getState().user, accessToken } as AuthUser);
    return accessToken as string;
  }).finally(() => {
    refreshPromise = null;
  });

  return refreshPromise;
}


export function useAxios(): AxiosInstance {
  const user = useAuthStore.getState().user;
  const setUser = useAuthStore((state) => state.setUser);
  const router = useRouter();

  return useMemo(() => {
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
    };
    const instance = axios.create({
      baseURL: BASE_URL,
      headers,
      withCredentials: true,
    });

    instance.interceptors.request.use(async (config) => {
      let accessToken = useAuthStore.getState().user?.accessToken;
      const isAuthEndpoint =
        config.url?.includes("/auth/") &&
        !config.url?.includes("/auth/session/activity");
      const secondsRemaining = accessToken ? tokenSecondsRemaining(accessToken) : 0;
      if (accessToken && !isAuthEndpoint && secondsRemaining <= 0) {
        useAuthStore.getState().setUser(null);
        window.location.href = "/login";
        throw new axios.Cancel("Session expired due to inactivity");
      }
      if (accessToken && !isAuthEndpoint && secondsRemaining <= REFRESH_WINDOW_SECONDS) {
        accessToken = await refreshAccessToken();
      }
      if (accessToken) config.headers.Authorization = `Bearer ${accessToken}`;
      return config;
    });

    // Refresh token interceptor
    instance.interceptors.response.use(
      (response) => response,
      async (error) => {
        const originalRequest = error.config;
        const isAuthEndpoint =
          originalRequest.url?.includes("auth/") &&
          !originalRequest.url?.includes("/auth/session/activity");

        if (error.response?.status === 401 && !originalRequest._retry && originalRequest.url != "/auth/refresh-token" && !isAuthEndpoint) {
          originalRequest._retry = true;
          const currentToken = useAuthStore.getState().user?.accessToken;
          if (!currentToken || tokenSecondsRemaining(currentToken) <= 0) {
            setUser(null);
            router.replace("/login");
            return Promise.reject(error);
          }
          try {
            const newToken = await refreshAccessToken();
            // update header and retry
            originalRequest.headers["Authorization"] = `Bearer ${newToken}`;
            return instance(originalRequest);
          } catch (refreshError) {
            // logout on refresh failure
            const currentUrl =
              window.location.pathname + window.location.search
            setUser(null);
            router.replace(
              `/login?redirect=${encodeURIComponent(currentUrl)}`
            )
            return Promise.reject(refreshError);
          }
        }
        else {
          if (originalRequest?.skipErrorToast) {
            return Promise.reject(error);
          }
          let errorMessage = "An unexpected error occurred";
          console.log({ error })
          if (error?.response?.data) {
            const message = error.response.data?.data;
            console.log(typeof message, { message });
            if (typeof message === "string") {
              errorMessage = message;
            } else if (typeof message === "object" && message !== null) {
              const errorMessages = Object.values(message)
                .filter((value) => value)
                .map((value) => String(value));

              if (errorMessages.length > 0) {
                errorMessages.forEach((msg) => toast.error(msg));
                return Promise.reject(error);
              }
            }
            else {
              errorMessage = error.response.data?.message || errorMessage;
            }
          } else {
            errorMessage = error.message;
          }
          console.log("i got here")
          toast.error(errorMessage)

        }
        console.log("i got here")

        return Promise.reject(error);
      }
    );

    return instance;
  }, [user]);
}
