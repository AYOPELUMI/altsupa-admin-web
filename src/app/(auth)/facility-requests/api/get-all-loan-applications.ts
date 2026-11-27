import {
    useQuery,
    UseQueryOptions,
    type UseQueryResult,
} from "@tanstack/react-query";
import { QUERY_KEYS } from "@/constant/api-query-key";
import { API_KEYS } from "@/constant/apis";
import { buildUrlQueryParams } from "@/utils/url-func";
import { useAxios } from "@/hooks/useAxios";
import { ProductStatus } from "../../products/hook";
import { ChannelType } from "../../channels/api/get-all-channels";


interface Response {
    data: Array<LoanApplication>;
    pagination: {
        currentPage: number;
        pageSize: number;
        totalCount: number;
        totalPages: number;
        hasPrevious: boolean;
        hasNext: boolean;
    };
}

export interface Payload {
    page?: number;
    pageSize?: number;
    name: string;
    [key: string]: string | number | boolean | undefined;
}

export interface LoanApplicationItem {
    id: number;
    loanApplicationId: number;
    productId: number | null;
    productName: string;
    quantity: number;
    unitPrice: number;
    totalPrice: number;
    createdAt: Date; // ISO 8601 date string
    updatedAt: Date; // ISO 8601 date string
}

export interface ProformaInvoice {
    id: number;
    loanApplicationId: number;
    vendorName: string;
    vendorContact: string;
    productName: string;
    productDescription: string;
    totalAmount: number;
    invoiceFileUrl: string;
    status: ProductStatus;
    reviewedBy: number | null;
    reviewNotes: string;
    reviewedAt: Date; // ISO 8601 date string or null
    createdAt: Date; // ISO 8601 date string
    updatedAt: Date; // ISO 8601 date string
}

export interface LoanApplication {
    id: number;
    applicationNumber: string;
    coreBankingDealNumber?: string;
    userId: number;
    userName: string;
    userEmail: string;
    bvn?: string;
    accountNumber?: string;
    loanType: string;
    categories?: string;
    channel: ChannelType
    status: string;
    purchaseAmount: number;
    equityContributionAmount: number;
    requestedAmount: number;
    approvedAmount: number | null;
    tenureMonths: number;
    interestRate: number;
    totalAmount: number;
    purpose: string;
    submittedAt?: Date;
    reviewedAt?: Date;
    approvedAt?: Date;
    disbursedAt?: Date;
    reviewedBy: number | null;
    reviewerName: string;
    approvalNotes: string;
    createdAt?: Date; // ISO 8601 date string
    updatedAt?: Date; // ISO 8601 date string
    loanApplicationItems?: LoanApplicationItem[];
    proformaInvoices?: ProformaInvoice[];
    rules?: RuleInput[]
    internalStatus: string;
    disbursementReference?: string
    activities?: LoanActivity[]
    manualSchedule?: {
        [date: string]: number
    }
    requirements: Requirement[]
    repaymentAccount?: RepaymentAccount | null
}

export interface RepaymentAccount {
    accountNumber: string
    accountName: string | null
    isVerified: boolean
    verifiedAt: Date | null
}

export interface Requirement {
    id: number,
    loanApplicationId: number,
    requirementCategory: string,
    name: string,
    description: string,
    satisfactionType: "PAYMENT" | string,
    status: string,
    amountDue: number | null,
    paymentId: number | null,
    documentUrl: string | null,
    mandatory: boolean,
    createdAt: Date,
    updatedAt: Date,
    metadata?: {
        type?: string
        breakdown?: {
            name: string,
            amount: number
        }[]
        totalAmount?: number
    }
}
export interface LoanActivity {
    userId: string | number,
    userName: string,
    action: string,
    comment: string,
    createdAt: Date
}
export interface RuleInput {
    wkst: "MO",
    until: Date,
    byhour?: number | null,
    bymonth: number[],
    dtstart: Date,
    byminute?: number | null,
    bysecond?: number | null,
    bysetpos?: number[],
    byweekno?: number[],
    interval: number,
    byweekday: string[],
    byyearday?: number[],
    frequency: "MONTHLY" | "DAILY" | "WEEKLY" | "YEARLY",
    bymonthday: number[]
}

export const useGetAllLoanApplicationsApi = (
    payload: Payload,
    options?: Omit<UseQueryOptions<Response, Error>, "queryKey" | "queryFn">
): UseQueryResult<Response, Error> => {
    const axiosInstance = useAxios();

    return useQuery<Response, Error>({
        queryKey: [QUERY_KEYS.ALL_LOAN_APPLICATIONS, payload],
        queryFn: async () => {
            const { name, ...newPayload } = payload
            const apiUrl = buildUrlQueryParams(`${API_KEYS.LOAN_APPLICATION.LOAN_APPLICATIONS}/${name}`, newPayload);
            const response = await axiosInstance.get(apiUrl);
            return response.data.data;
        },
        staleTime: 0,
        ...options,
    });
};
