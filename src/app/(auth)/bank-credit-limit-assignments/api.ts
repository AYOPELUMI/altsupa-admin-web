"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { API_KEYS } from "@/constant/apis";
import { useAxios } from "@/hooks/useAxios";
import type {
  BankCreditLimitAssignment,
  BankCreditLimitAssignmentList,
  BankCreditLimitAssignmentStatus,
  BulkApprovalResult,
  BulkCreationResult,
  ExistingUserLimitAssignmentInput,
} from "./types";

const QUERY_KEY = "bank-credit-limit-assignments";

export function useBankCreditLimitAssignments(params: {
  page: number;
  pageSize: number;
  status?: BankCreditLimitAssignmentStatus;
  userId?: number;
  search?: string;
}) {
  const axios = useAxios();
  return useQuery<BankCreditLimitAssignmentList>({
    queryKey: [QUERY_KEY, params],
    queryFn: async () => {
      const response = await axios.get(
        API_KEYS.BANK_CREDIT_LIMIT_ASSIGNMENT.ASSIGNMENTS,
        { params },
      );
      return response.data.data;
    },
  });
}

export function useBankCreditLimitAssignment(id: number | null) {
  const axios = useAxios();
  return useQuery<BankCreditLimitAssignment>({
    queryKey: [QUERY_KEY, id],
    enabled: id !== null,
    queryFn: async () => {
      const response = await axios.get(
        API_KEYS.BANK_CREDIT_LIMIT_ASSIGNMENT.DETAIL(id!),
      );
      return response.data.data;
    },
  });
}

function useReviewMutation(action: "approve" | "reject") {
  const axios = useAxios();
  const queryClient = useQueryClient();
  return useMutation<
    BankCreditLimitAssignment,
    Error,
    { id: number; comment: string }
  >({
    mutationFn: async ({ id, comment }) => {
      const endpoint =
        action === "approve"
          ? API_KEYS.BANK_CREDIT_LIMIT_ASSIGNMENT.APPROVE(id)
          : API_KEYS.BANK_CREDIT_LIMIT_ASSIGNMENT.REJECT(id);
      const response = await axios.post(endpoint, { comment });
      return response.data.data;
    },
    onSuccess: (assignment) => {
      queryClient.setQueryData([QUERY_KEY, assignment.id], assignment);
      queryClient.invalidateQueries({ queryKey: [QUERY_KEY] });
    },
  });
}

export const useApproveBankCreditLimitAssignment = () =>
  useReviewMutation("approve");

export const useRejectBankCreditLimitAssignment = () =>
  useReviewMutation("reject");

export function useBulkApproveBankCreditLimitAssignments() {
  const axios = useAxios();
  const queryClient = useQueryClient();
  return useMutation<
    BulkApprovalResult,
    Error,
    { assignmentIds: number[]; comment?: string }
  >({
    mutationFn: async ({ assignmentIds, comment }) => {
      const response = await axios.post(
        API_KEYS.BANK_CREDIT_LIMIT_ASSIGNMENT.BULK_APPROVE,
        { assignmentIds, comment: comment?.trim() || undefined },
      );
      return response.data.data;
    },
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: [QUERY_KEY] }),
  });
}

export function useCreateExistingUserLimitAssignment() {
  const axios = useAxios();
  const queryClient = useQueryClient();
  return useMutation<
    BankCreditLimitAssignment,
    Error,
    ExistingUserLimitAssignmentInput
  >({
    mutationFn: async (payload) => {
      const response = await axios.post(
        API_KEYS.BANK_CREDIT_LIMIT_ASSIGNMENT.BY_EMAIL,
        payload,
      );
      return response.data.data;
    },
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: [QUERY_KEY] }),
  });
}

export function useBulkCreateExistingUserLimitAssignments() {
  const axios = useAxios();
  const queryClient = useQueryClient();
  return useMutation<
    BulkCreationResult,
    Error,
    ExistingUserLimitAssignmentInput[]
  >({
    mutationFn: async (assignments) => {
      const response = await axios.post(
        API_KEYS.BANK_CREDIT_LIMIT_ASSIGNMENT.BULK_BY_EMAIL,
        { assignments },
      );
      return response.data.data;
    },
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: [QUERY_KEY] }),
  });
}
