"use client";
import { useDataTable } from "@/components/datatable/useDataTable";
import { toast } from "react-hot-toast";
import z from "zod";
import { useParams, useRouter } from "next/navigation";
import { useGetAllTagCategoriesApi } from "./api/get-all-tag-categories";
import { useCreateTagCategoryApi } from "./api/create-tag-category";
import { useUpdateTagCategoryApi } from "./api/update-tag-category";
import { useDeleteTagCategoryApi } from "./api/delete-tag-category";
import { useRetrieveTagCategoryApi } from "./api/retrieve-tag-category";
import { useCreateTagsForTagCategoryApi } from "./api/create-tag-for-tag-category";
import { useTagCategoryContext } from "./context/tagCategoryContext";
import { tagCategorySchema } from "./new/schema";

export const useTagCategoryHook = () => {
  const {
    page,
    pageSize,
    globalSearch,
    filterBy,
    setGlobalSearch,
    setPage,
    setPageSize,
    setFilterBy,
  } = useDataTable();

  const pagination = {
    page,
    pageSize,
    paginate: true,
    search: globalSearch,
    ...filterBy,
    sortDescending: true,
  };
  const { setCentralState, selected } = useTagCategoryContext();
  const router = useRouter();
  const params = useParams()
  const channelName = params?.["channelId"]


  const tagCategories = useGetAllTagCategoriesApi(pagination,);
  // const roleUsers = useGetRoleUsersApi(pagination, id ?? "");
  const createTagCategory = useCreateTagCategoryApi();
  const updateTagCategory = useUpdateTagCategoryApi();
  const deleteTagCategory = useDeleteTagCategoryApi();
  const createTag = useCreateTagsForTagCategoryApi();
  const restoreTagCategory = useRetrieveTagCategoryApi();

  const onSubmit = async (value: z.infer<typeof tagCategorySchema>) => {
    const { id, ...data } = value;
    try {
      const isEdit = !!id;
      const mutation = isEdit ? updateTagCategory : createTagCategory;

      console.log({ value }, { selected });

      const response = await mutation.mutateAsync(value);

      toast.success(`Tag Category ${isEdit ? "updated" : "created"}!`);
      tagCategories.refetch();
      setCentralState(null);
      router.push(`/configuration/tags/`);
      // roleUsers.refetch()
      close();
    } catch (error: any) {
      let errorMessage = "An unexpected error occurred";

      if (error?.response?.data) {
        const message = error.response.data?.data;
        console.log(typeof message, { message })
        if (typeof message === 'string') {
          errorMessage = message;
        } else if (typeof message === 'object' && message !== null) {
          // Show multiple toasts or combine into one
          const errorMessages = Object.values(message)
            .filter(value => value)
            .map(value => String(value));

          if (errorMessages.length > 0) {
            // // Either show first error, or show all in one toast
            // errorMessage = errorMessages.join(', ');

            // Or show multiple toasts (uncomment if you want separate toasts)
            errorMessages.forEach(msg => toast.error(msg));
            return; // Return early if showing multiple toasts
          }
        }
      } else {
        errorMessage = error.message;
      }

      console.error("Error submitting form:", errorMessage);
      toast.error(errorMessage);
    }
  };

  const handleDeleteAction = async () => {
    try {
      const payload = selected?.id ?? 0;

      const response = await deleteTagCategory.mutateAsync(payload.toString());

      if (response?.statusCode === 400) {
        throw new Error(response?.message || "An unexpected error occurred");
      }

      toast.success("Tag Category deleted!");

      tagCategories.refetch();
      setCentralState(null)
    } catch (error: any) {
      const errorMessage =
        error?.response?.data?.message ||
        error.message ||
        "An unexpected error occurred";
      console.error("Error submitting form:", errorMessage);
      toast.error(errorMessage);
    }
  };

  const handleRetrieveAction = async () => {
    try {
      const payload = selected?.id ?? 0;

      const response = await restoreTagCategory.mutateAsync(payload.toString());

      if (response?.statusCode === 400) {
        throw new Error(response?.message || "An unexpected error occurred");
      }

      toast.success("Tag Category deleted!");

      tagCategories.refetch();
      setCentralState(null)
    } catch (error: any) {
      const errorMessage =
        error?.response?.data?.message ||
        error.message ||
        "An unexpected error occurred";
      console.error("Error submitting form:", errorMessage);
      toast.error(errorMessage);
    }
  };

  const handleToggleProductFeature = async (id: string) => {
    // try {
    //   const response = await createTag.mutateAsync({
    //     id: selected?.id.toString() ?? "",
    //     isFeatured: !selected?.isFeatured,
    //   });
    //   toast.success("User activated!");
    //   setCentralState(null);

    //   tagCategories.refetch();
    // } catch (error: any) {
    //   const errorMessage =
    //     error?.response?.data?.message ||
    //     error.message ||
    //     "An unexpected error occurred";
    //   console.error("Error activating user:", errorMessage);
    //   toast.error(errorMessage);
    // }
  };

  return {
    data: tagCategories?.data,
    isLoading: tagCategories?.isLoading,
    // roleUsers: roleUsers?.data,
    // roleUsersIsLoading: roleUsers.isLoading,
    actionIsLoading:
      updateTagCategory.isPending ||
      createTagCategory.isPending ||
      deleteTagCategory.isPending ||
      restoreTagCategory.isPending ||
      createTag.isPending,
    pagination: {
      page,
      pageSize,
      setPage,
      setPageSize,
      globalSearch,
      setGlobalSearch,
      setFilterBy,
    },
    handleDeleteAction,
    handleToggleProductFeature,
    onSubmit,
    handleRetrieveAction
  };
};

export type UseTagCategoryHookType = ReturnType<typeof useTagCategoryHook>;
