'use client';

import { useState, useEffect } from 'react';
import { CreditCheckState } from '../schema';

const STORAGE_KEY = 'creditCheckState';

export function useCreditCheck() {
  const [state, setState] = useState<CreditCheckState>(() => {
    // Initialize state from sessionStorage on mount
    if (typeof window === 'undefined') {
      return { step: 1, validationStatus: 'pending' };
    }


    return { step: 1, validationStatus: 'pending' };
  });

  const [file, setFile] = useState<File | null>(null);

  // Persist state to sessionStorage whenever it changes
  useEffect(() => {

  }, [state]);

  const updateState = (updates: Partial<CreditCheckState>) => {
    setState((prev: any) => ({ ...prev, ...updates }));
  };

  const goToNextStep = () => {
    setState((prev: any) => ({ ...prev, step: prev.step + 1 }));
  };

  const goToPreviousStep = () => {
    setState((prev: any) => ({
      ...prev,
      step: Math.max(1, prev.step - 1),
    }));
  };

  const resetState = () => {
    setState({ step: 1, validationStatus: 'pending' });
    setFile(null);
    sessionStorage.removeItem(STORAGE_KEY);
  };

  return {
    state,
    file,
    setFile,
    updateState,
    goToNextStep,
    goToPreviousStep,
    resetState,
  };
}
