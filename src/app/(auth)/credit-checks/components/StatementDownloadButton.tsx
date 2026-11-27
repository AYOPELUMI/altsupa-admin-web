"use client";

import { useState } from "react";
import { Download, Loader2 } from "lucide-react";
import toast from "react-hot-toast";

import { Button } from "@/components/ui/button";
import { useAxios } from "@/hooks/useAxios";
import { downloadStatementFile, getAxiosErrorMessage } from "./download-utils";

interface StatementDownloadButtonProps {
    requestId: number;
    label?: string;
    variant?: React.ComponentProps<typeof Button>["variant"];
}

export const StatementDownloadButton = ({
    requestId,
    label = "Statement",
    variant = "ghost",
}: StatementDownloadButtonProps) => {
    const axiosInstance = useAxios();
    const [isDownloading, setIsDownloading] = useState(false);

    const downloadStatement = async () => {
        setIsDownloading(true);

        try {
            await downloadStatementFile(axiosInstance, requestId);
        } catch (error) {
            toast.error(await getAxiosErrorMessage(error, "Unable to download statement"));
        } finally {
            setIsDownloading(false);
        }
    };

    return (
        <Button
            type="button"
            variant={variant}
            size="sm"
            disabled={isDownloading}
            onClick={downloadStatement}
        >
            {isDownloading ? <Loader2 className="animate-spin" /> : <Download />}
            {label}
        </Button>
    );
};
