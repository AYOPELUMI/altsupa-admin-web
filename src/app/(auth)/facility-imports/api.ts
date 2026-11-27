"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { API_KEYS } from "@/constant/apis";
import { useAxios } from "@/hooks/useAxios";
import type {
  FacilityImportBatch,
  FacilityImportList,
  FacilityImportStatus,
} from "./types";

const FACILITY_IMPORT_QUERY_KEY = "facility-imports";

export function useFacilityImports(params: {
  page: number;
  pageSize: number;
  status?: FacilityImportStatus;
}) {
  const axios = useAxios();

  return useQuery<FacilityImportList>({
    queryKey: [FACILITY_IMPORT_QUERY_KEY, params],
    queryFn: async () => {
      const response = await axios.get(API_KEYS.FACILITY_IMPORT.IMPORTS, {
        params,
      });
      return response.data.data;
    },
  });
}

export function useFacilityImport(id: number | null) {
  const axios = useAxios();

  return useQuery<FacilityImportBatch>({
    queryKey: [FACILITY_IMPORT_QUERY_KEY, id],
    enabled: id !== null,
    queryFn: async () => {
      const response = await axios.get(API_KEYS.FACILITY_IMPORT.DETAIL(id!));
      return response.data.data;
    },
  });
}

export function useSubmitFacilityImport() {
  const axios = useAxios();
  const queryClient = useQueryClient();

  return useMutation<FacilityImportBatch, Error, File>({
    mutationFn: async (file) => {
      const formData = new FormData();
      formData.append("file", file);
      const response = await axios.post(
        API_KEYS.FACILITY_IMPORT.IMPORTS,
        formData,
        { headers: { "Content-Type": "multipart/form-data" } },
      );
      return response.data.data;
    },
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: [FACILITY_IMPORT_QUERY_KEY] }),
  });
}

export function useApproveFacilityImport() {
  const axios = useAxios();
  const queryClient = useQueryClient();

  return useMutation<
    FacilityImportBatch,
    Error,
    { id: number; comment: string }
  >({
    mutationFn: async ({ id, comment }) => {
      const response = await axios.post(
        API_KEYS.FACILITY_IMPORT.APPROVE(id),
        { comment },
      );
      return response.data.data;
    },
    onSuccess: (batch) => {
      queryClient.setQueryData([FACILITY_IMPORT_QUERY_KEY, batch.id], batch);
      queryClient.invalidateQueries({ queryKey: [FACILITY_IMPORT_QUERY_KEY] });
    },
  });
}

export function useRejectFacilityImport() {
  const axios = useAxios();
  const queryClient = useQueryClient();

  return useMutation<
    FacilityImportBatch,
    Error,
    { id: number; comment: string }
  >({
    mutationFn: async ({ id, comment }) => {
      const response = await axios.post(
        API_KEYS.FACILITY_IMPORT.REJECT(id),
        { comment },
      );
      return response.data.data;
    },
    onSuccess: (batch) => {
      queryClient.setQueryData([FACILITY_IMPORT_QUERY_KEY, batch.id], batch);
      queryClient.invalidateQueries({ queryKey: [FACILITY_IMPORT_QUERY_KEY] });
    },
  });
}

export function useDownloadFacilityImportTemplate() {
  const axios = useAxios();

  return useMutation<void, Error>({
    mutationFn: async () => {
      const response = await axios.get(API_KEYS.FACILITY_IMPORT.TEMPLATE, {
        responseType: "blob",
      });
      const url = URL.createObjectURL(response.data);
      const link = document.createElement("a");
      link.href = url;
      link.download = "facility-repayment-import-template.xlsx";
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
    },
  });
}
