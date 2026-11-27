'use client';

import { useParams } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { useRetryCurrentCreditCheckApi } from '../api/retry-credit-check';

interface UsePollingOptions {
  submissionId: string;
  onStatusUpdate: (data: {
    status: 'pending' | 'validating' | 'completed' | 'failed';
    progress: number;
    message: string;
    result?: Record<string, unknown>;
  }) => void;
  onError?: (error: Error) => void;
  interval?: number; // milliseconds, default 2000
}

export function usePolling({
  submissionId,
  onStatusUpdate,
  onError,
  interval = 2000,
}: UsePollingOptions) {
  const [isPolling, setIsPolling] = useState(true);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const hasCompletedRef = useRef(false);
  const params = useParams()
  const polling = useRetryCurrentCreditCheckApi()

  useEffect(() => {
    if (!isPolling || hasCompletedRef.current) {
      return;
    }

    const poll = async () => {

      setIsPolling(true)
      setTimeout(() => {
        setIsPolling(false)

      }, 2000);
      // try {
      //   const response = await polling.mutateAsync({ userId: params.id as string });


      //   onStatusUpdate(response.data as any);

      //   // Stop polling when completed or failed
      //   if (response.data.status === 'completed' || response.data.status === 'failed') {
      //     hasCompletedRef.current = true;
      //     setIsPolling(false);
      //   }
      // } catch (error) {
      //   const err = error instanceof Error ? error : new Error('Unknown error');
      //   onError?.(err);
      //   hasCompletedRef.current = true;
      //   setIsPolling(false);
      // }
    };

    // Initial poll immediately
    poll();

    // Set up interval for subsequent polls
    intervalRef.current = setInterval(poll, interval);

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [submissionId, isPolling, onStatusUpdate, onError, interval]);

  const stopPolling = () => {
    setIsPolling(false);
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
    }
  };

  const resumePolling = () => {
    if (!hasCompletedRef.current) {
      setIsPolling(true);
    }
  };

  return { isPolling, stopPolling, resumePolling };
}
