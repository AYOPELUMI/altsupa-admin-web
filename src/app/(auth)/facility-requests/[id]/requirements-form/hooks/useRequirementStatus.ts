'use client';

import { useState, useCallback } from 'react';
import { Requirement } from '../../../api/get-all-loan-applications';

export function useRequirementStatus(initialRequirements: Requirement[]) {
  const [requirements, setRequirements] = useState<Requirement[]>(initialRequirements);

  const updateRequirementStatus = useCallback((id: string | number, status: string) => {
    setRequirements((prev) =>
      prev.map((req) => (req.id === id ? { ...req, status } : req))
    );
  }, []);

  const areAllMandatoryCompleted = useCallback(() => {
    return requirements
      .filter((req) => req.mandatory)
      .every((req) => req.status === 'COMPLETED');
  }, [requirements]);

  const getCompletionPercentage = useCallback(() => {
    const completed = requirements.filter((req) => req.status === 'COMPLETED').length;
    return Math.round((completed / requirements.length) * 100);
  }, [requirements]);

  return {
    requirements,
    updateRequirementStatus,
    areAllMandatoryCompleted,
    getCompletionPercentage,
  };
}
