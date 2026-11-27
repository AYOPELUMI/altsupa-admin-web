import axios, { AxiosInstance } from "axios";

import { API_KEYS } from "@/constant/apis";

export const getFileName = (contentDisposition: string | undefined, fallback: string) => {
    const encodedFileName = contentDisposition?.match(/filename\*=UTF-8''([^;]+)/i)?.[1];
    if (encodedFileName) {
        try {
            return decodeURIComponent(encodedFileName);
        } catch {
            return encodedFileName;
        }
    }

    return contentDisposition?.match(/filename="?([^";]+)"?/i)?.[1] ?? fallback;
};

const triggerDownload = (blob: Blob, fileName: string) => {
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = fileName;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 0);
};

const openBlobInNewTab = (blob: Blob) => {
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.target = "_blank";
    anchor.rel = "noopener noreferrer";
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 30000);
};

export const getAxiosErrorMessage = async (error: unknown, fallback: string) => {
    if (!axios.isAxiosError(error)) {
        return fallback;
    }

    const responseData = error.response?.data;

    if (responseData instanceof Blob) {
        try {
            const payload = JSON.parse(await responseData.text());
            return payload.message ?? fallback;
        } catch {
            return fallback;
        }
    }

    if (typeof responseData?.message === "string") {
        return responseData.message;
    }

    return fallback;
};

export const downloadStatementFile = async (
    axiosInstance: AxiosInstance,
    requestId: number
) => {
    const statement = await fetchStatementFile(axiosInstance, requestId);

    triggerDownload(
        statement.blob,
        statement.fileName
    );
};

export const fetchStatementFile = async (
    axiosInstance: AxiosInstance,
    requestId: number
) => {
    const response = await axiosInstance.get<Blob>(
        API_KEYS.CREDIT_CHECK.DOWNLOAD_STATEMENT(requestId),
        {
            responseType: "blob",
            skipErrorToast: true,
        }
    );

    return {
        blob: response.data,
        contentType: String(response.headers["content-type"] || response.data.type || ""),
        fileName: getFileName(response.headers["content-disposition"], `statement-${requestId}`),
    };
};

export const downloadJson = (
    data: unknown,
    fileName: string
) => {
    triggerDownload(
        new Blob([JSON.stringify(data, null, 2)], { type: "application/json" }),
        fileName
    );
};

export const downloadJsonFromEndpoint = async (
    axiosInstance: AxiosInstance,
    url: string,
    fileName: string
) => {
    const response = await axiosInstance.get(url, { skipErrorToast: true });
    downloadJson(response.data.data ?? response.data, fileName);
};

interface LimitReportOptions {
    recalculate?: boolean;
}

export const downloadLimitReportPdf = async (
    axiosInstance: AxiosInstance,
    creditCheckId: number,
    options: LimitReportOptions = {}
) => {
    const response = await axiosInstance.get<Blob>(
        API_KEYS.CREDIT_CHECK.LIMIT_REPORT(creditCheckId),
        {
            responseType: "blob",
            skipErrorToast: true,
            params: {
                format: "pdf",
                ...(options.recalculate ? { recalculate: true } : {}),
            },
        }
    );

    triggerDownload(
        response.data,
        getFileName(
            response.headers["content-disposition"],
            `credit-check-${creditCheckId}-limit-report.pdf`
        )
    );
};

export const viewLimitReportHtml = async (
    axiosInstance: AxiosInstance,
    creditCheckId: number,
    options: LimitReportOptions = {}
) => {
    const response = await axiosInstance.get<Blob>(
        API_KEYS.CREDIT_CHECK.LIMIT_REPORT(creditCheckId),
        {
            responseType: "blob",
            skipErrorToast: true,
            params: {
                format: "html",
                ...(options.recalculate ? { recalculate: true } : {}),
            },
        }
    );

    openBlobInNewTab(
        response.data.type
            ? response.data
            : new Blob([response.data], { type: "text/html" })
    );
};
