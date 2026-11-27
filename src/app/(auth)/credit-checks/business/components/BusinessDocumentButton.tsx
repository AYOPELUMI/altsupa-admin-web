"use client";

import { useState } from "react";
import { ExternalLinkIcon, Loader2Icon } from "lucide-react";
import toast from "react-hot-toast";

import { Button } from "@/components/ui/button";
import { API_KEYS } from "@/constant/apis";
import { useAxios } from "@/hooks/useAxios";
import { getAxiosErrorMessage } from "../../components/download-utils";

interface BusinessDocumentButtonProps {
  requestId: number;
  documentIndex: number;
  fileName: string;
}

export default function BusinessDocumentButton({
  requestId,
  documentIndex,
  fileName,
}: BusinessDocumentButtonProps) {
  const axiosInstance = useAxios();
  const [isLoading, setIsLoading] = useState(false);

  const viewDocument = async () => {
    setIsLoading(true);

    try {
      const response = await axiosInstance.get<Blob>(
        API_KEYS.CREDIT_CHECK.BUSINESS_DOCUMENT(requestId, documentIndex),
        {
          responseType: "blob",
          skipErrorToast: true,
        }
      );
      const url = URL.createObjectURL(response.data);
      const openedWindow = window.open(url, "_blank", "noopener,noreferrer");

      if (!openedWindow) {
        const anchor = document.createElement("a");
        anchor.href = url;
        anchor.download = fileName;
        anchor.click();
      }

      window.setTimeout(() => URL.revokeObjectURL(url), 30000);
    } catch (error) {
      toast.error(
        await getAxiosErrorMessage(error, "Unable to load the CAC document.")
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Button
      type="button"
      variant="outline"
      className="h-auto justify-between gap-3 py-3"
      disabled={isLoading}
      onClick={viewDocument}
    >
      <span className="max-w-64 truncate" title={fileName}>
        {fileName}
      </span>
      {isLoading ? (
        <Loader2Icon className="animate-spin" />
      ) : (
        <ExternalLinkIcon />
      )}
    </Button>
  );
}
