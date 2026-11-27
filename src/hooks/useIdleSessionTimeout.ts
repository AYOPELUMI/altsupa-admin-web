"use client";

import { useEffect, useRef } from "react";

const DEFAULT_IDLE_TIMEOUT_MINUTES = 5;
const ACTIVITY_EVENTS: (keyof WindowEventMap)[] = [
  "pointerdown",
  "pointermove",
  "keydown",
  "scroll",
  "touchstart",
];

function idleTimeoutMilliseconds() {
  const configuredMinutes = Number(
    process.env.NEXT_PUBLIC_IDLE_TIMEOUT_MINUTES ??
      DEFAULT_IDLE_TIMEOUT_MINUTES,
  );

  const minutes =
    Number.isFinite(configuredMinutes) && configuredMinutes > 0
      ? configuredMinutes
      : DEFAULT_IDLE_TIMEOUT_MINUTES;

  return minutes * 60 * 1000;
}

export function useIdleSessionTimeout(
  isAuthenticated: boolean,
  onTimeout: () => void,
  onActivity?: () => void,
) {
  const onTimeoutRef = useRef(onTimeout);
  const onActivityRef = useRef(onActivity);

  useEffect(() => {
    onTimeoutRef.current = onTimeout;
  }, [onTimeout]);

  useEffect(() => {
    onActivityRef.current = onActivity;
  }, [onActivity]);

  useEffect(() => {
    if (!isAuthenticated) return;

    const timeoutMs = idleTimeoutMilliseconds();
    let timer: number;
    let lastActivityAt = Date.now();
    let lastActivityNotificationAt = 0;

    const expire = () => onTimeoutRef.current();

    const schedule = () => {
      window.clearTimeout(timer);
      const remaining = Math.max(
        0,
        timeoutMs - (Date.now() - lastActivityAt),
      );
      timer = window.setTimeout(expire, remaining);
    };

    const recordActivity = () => {
      lastActivityAt = Date.now();
      if (lastActivityAt - lastActivityNotificationAt >= 60_000) {
        lastActivityNotificationAt = lastActivityAt;
        onActivityRef.current?.();
      }
      schedule();
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState !== "visible") return;
      if (Date.now() - lastActivityAt >= timeoutMs) {
        expire();
        return;
      }
      schedule();
    };

    ACTIVITY_EVENTS.forEach((eventName) =>
      window.addEventListener(eventName, recordActivity, { passive: true }),
    );
    document.addEventListener("visibilitychange", handleVisibilityChange);
    recordActivity();

    return () => {
      window.clearTimeout(timer);
      ACTIVITY_EVENTS.forEach((eventName) =>
        window.removeEventListener(eventName, recordActivity),
      );
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [isAuthenticated]);
}
