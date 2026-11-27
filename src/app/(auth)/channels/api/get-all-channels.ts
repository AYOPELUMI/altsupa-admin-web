import {
    useQuery,
    UseQueryOptions,
    type UseQueryResult,
} from "@tanstack/react-query";
import { QUERY_KEYS } from "@/constant/api-query-key";
import { API_KEYS } from "@/constant/apis";
import { buildUrlQueryParams } from "@/utils/url-func";
import { useAxios } from "@/hooks/useAxios";
import { TagCategory } from "../../configuration/tags/api/get-all-tag-categories";
import { Category } from "../../configuration/categories/api/get-all-categories";


interface Response {
    data: Array<ChannelType>;
    pagination: {
        page: number;
        pageSize: number;
        paginate: boolean;
        totalCount: number;
        totalPages: number;
    };
}

export interface Payload {

    [key: string]: string | number | boolean | undefined;
}

export interface CoreBankingDetails {
    branch: number;
    currency: number;
    accountGl: number;
    serialNumber: number;
    cifNumber: number;
    additionalRef: string;
}

export interface ChannelBankInfo {
    code: string;
    name: string;
    accountNumber: string;
    accountName: string;
    verifiedAt: string;
    coreBankingDetails: CoreBankingDetails;
}

export interface ChannelType {
    id: number;
    name: string;
    slug: string;
    description: string;
    iconUrl: string;
    status: "ACTIVE" | "INACTIVE" | string; // adjust if needed
    isCartable: boolean;
    isExternalCheckoutEnabled: boolean;
    isListedOnMarketplace: boolean;
    allowDashboardInvoiceCreation: boolean;
    allowApiInvoiceCreation: boolean;
    featureFlag: boolean;
    isPlatformFeeBefore: boolean;
    colors?: string[];
    maximumTenures?: number;
    minimumTenures?: number;
    createdAt: string;   // or Date if you parse it
    updatedAt: string;
    configuration?: {
        defaultMarkupRate: number,
        minimumTenorMonths: number,
        maximumTenorMonths: number,
        maximumLoanAmount: number,
        minimumLoanAmount: number,
        allowFullEquityContribution?: boolean,
        requireOrderApprovalBeforeDisbursement?: boolean,
        orderApprovalValidityMinutes?: number,
        metadata: {
            [key: string]: string | number | boolean | undefined;

        }
    },
    tenorRules?: TenureRule[],
    markupRates?: MarkupRate[],
    collateralRules: CollateralRule[],
    fees: Fee[],
    requirements?: Requirement[],
    tagCategories: TagCategory[];
    productCategories: Category[];
    tenorRulesCount: number,
    markupRatesCount: number,
    collateralRulesCount: number,
    feesCount: number,
    bank?: ChannelBankInfo;
    self_request_require_invoice: boolean
}

export interface TenureRule {
    applicantType: string,
    minTenorMonths: 0,
    maxTenorMonths: 0,
    maxLoanAmount: 0,
    priority: 0,
    metadata: {
        [key: string]: string | number | boolean | undefined;
    }
}

export interface MarkupRate {
    minTenorMonths: number,
    maxTenorMonths: number,
    rate: number,
    applicantType: string,
    userRole: string,
    priority: number,
    metadata?: {
        [key: string]: string | number | boolean | undefined;

    }
}

export interface CollateralRule {
    type: string,
    percentage: number,
    mandatory: boolean,
    description: string,
    applicantType: string,
    applicableTenors?: number[],
    metadata?: {
        [key: string]: string | number | boolean | undefined;
    }
}

export interface Fee {
    name: string,
    percentage: number,
    fixedAmount: number,
    mandatory: boolean,
    applicableTenors: number[],

    applicantType: string,
    description: string,
    metadata: {
        [key: string]: string | number | boolean | undefined;

    }
}

export interface Requirement {
    // Only present on responses; not stable across channel saves since PUT /channels/{id}
    // replaces the whole requirements collection rather than upserting by id.
    id?: number;
    name: string;
    description: string;
    satisfaction: "DOCUMENT_UPLOAD" | "PAYMENT" | string;
    paymentType?: "PERCENTAGE" | "FIXED" | string;
    percentage?: number;
    amount?: number;
    mandatory: boolean;
    isActive?: boolean;
    isFirstStep?: boolean;
    metadata?: {
        [key: string]: string | number | boolean | undefined;
    };
}

export const useGetAllChannelsApi = (
    payload: Payload,
    options?: Omit<UseQueryOptions<Response, Error>, "queryKey" | "queryFn">
): UseQueryResult<Response, Error> => {
    const axiosInstance = useAxios(); // 

    return useQuery<Response, Error>({
        queryKey: [QUERY_KEYS.ALLCHANNELS, payload],
        queryFn: async () => {
            const apiUrl = buildUrlQueryParams(API_KEYS.CHANNEL.CHANNELS, payload);
            const response = await axiosInstance.get(apiUrl);
            return response.data.data;
        },
        ...options,
    });
};
