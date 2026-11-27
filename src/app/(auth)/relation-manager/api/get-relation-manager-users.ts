import {
    useQuery,
    UseQueryOptions,
    type UseQueryResult,
} from "@tanstack/react-query";
import { QUERY_KEYS } from "@/constant/api-query-key";
import { API_KEYS } from "@/constant/apis";
import { useAxios } from "@/hooks/useAxios";
import { DateTime } from "rrule/dist/esm/datetime";


type Response = RelationManagerUser[];



export interface RelationManagerUser {
    id: number,
    userId: number,
    userFirstName: string,
    userLastName: string,
    userEmail: string,
    managerId: number,
    managerFirstName: string,
    managerLastName: string,
    managerEmail: string,
    createdAt: DateTime
}

export const useGetRelationManagerUsersApi = (

    options?: Omit<UseQueryOptions<Response, Error>, "queryKey" | "queryFn">
): UseQueryResult<Response, Error> => {
    const axiosInstance = useAxios();
    return useQuery<Response, Error>({
        queryKey: [QUERY_KEYS.RELATION_MANAGER_USERS],
        queryFn: async (): Promise<Response> => {
            const apiUrl = `${API_KEYS.RELATION_MANAGER.USERS}`;
            const response = await axiosInstance.get(apiUrl);
            return response.data.data;
        },
        ...options,
    });
};