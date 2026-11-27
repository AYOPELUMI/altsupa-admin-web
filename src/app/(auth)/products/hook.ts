"use client";
import { useDataTable } from "@/components/datatable/useDataTable";
import { toast } from "react-hot-toast";
import z from "zod";
import { useGetAllProductsApi } from "./api/get-all-products";
import { useCreateProductApi } from "./api/create-product";
import { useDeleteProductApi } from "./api/delete-product";
import { useUpdateProductApi } from "./api/update-product";
import { useToggleProductFeatureApi } from "./api/toggle-product-feature";
import { useRestoreProductApi } from "./api/restore-product";
import { productSchema } from "./form/schema";
import { useProductContext } from "./context/productContext";
import { useParams, useRouter } from "next/navigation";
import { useApproveProductApi } from "./api/approve-product";
import { useRejectProductApi } from "./api/reject-product";
import { useState, useMemo } from "react";
import { convertToWebP } from "@/lib/utils";

// Define status types
export type ProductStatus = "DRAFTED" | "APPROVED" | "REJECTED" | "ALL" | "INACTIVE" | "ACTIVE";

export const useProductHook = (id: string) => {
  const {
    page,
    pageSize,
    globalSearch,
    filterBy,
    setGlobalSearch,
    setPage,
    setPageSize,
    setFilterBy,
    sortBy,
    sortDescending,
    setSortBy,
    setSortDescending
  } = useDataTable();

  // Add state for active status tab
  const [activeStatus, setActiveStatus] = useState<ProductStatus>("ALL");

  const pagination = useMemo(() => {
    const basePagination = {
      page,
      pageSize,
      paginate: true,
      search: globalSearch,
      ...filterBy,
      name: id,
      sortDescending,
      sortBy
    };

    // Add status filter only when a specific status is selected (not "ALL")
    if (activeStatus !== "ALL") {
      return {
        ...basePagination,
        ...(activeStatus !== "ACTIVE" && activeStatus !== "INACTIVE"
          ? { "filters[status]": `${activeStatus.toLocaleLowerCase()}` }
          : { "filters[state]": `${activeStatus.toLocaleLowerCase()}` }),
      };
    }

    return basePagination;
  }, [page, pageSize, globalSearch, filterBy, id, activeStatus]);

  const { setCentralState, selected } = useProductContext();
  const router = useRouter();
  const params = useParams();
  const channelName = params?.["channelId"];

  const products = useGetAllProductsApi(pagination, { enabled: !!id });
  const createProduct = useCreateProductApi();
  const updateProduct = useUpdateProductApi();
  const deleteProduct = useDeleteProductApi();
  const toggleFeature = useToggleProductFeatureApi();
  const restoreProduct = useRestoreProductApi();
  const approveProduct = useApproveProductApi();
  const rejectProduct = useRejectProductApi();


  // Handle status tab change
  const handleStatusChange = (status: string | ProductStatus) => {
    setActiveStatus(status as ProductStatus);
    setPage(1); // Reset to first page when changing status
  };

  const onSubmit = async (value: z.infer<typeof productSchema>) => {
    const { id, ...data } = value;
    try {
      const isEdit = !!id;
      const mutation = isEdit ? updateProduct : createProduct;

      console.log({ value }, { selected });
      const formData = new FormData();

      for (const [key, value] of Object.entries(data)) {
        if (key === "Images" && Array.isArray(value)) {
          for (const file of value) {
            const convertedFile = await convertToWebP(file as File);
            formData.append("Images", convertedFile);
          }
        } else if (key === "tags" && Array.isArray(value)) {
          value.forEach((tag) => formData.append("tags", tag as any));
        } else {
          formData.append(key, value as any);
        }
      }
      const response = await mutation.mutateAsync({ id: id?.toString() ?? "", formData });

      toast.success(`Product ${isEdit ? "updated" : "created"}!`);
      products.refetch();
      setCentralState(null);
      router.push(`/products/channel/${channelName}`);
      close();
    } catch (error: any) {
    }
  };

  const handleDeleteAction = async () => {
    try {
      const payload = selected?.id ?? 0;
      const response = await deleteProduct.mutateAsync(payload.toString());

      if (response?.statusCode === 400) {
        throw new Error(response?.message || "An unexpected error occurred");
      }

      toast.success("Product deleted!");
      if (products.isEnabled) {
        products.refetch()
      }
      setCentralState(null);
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
    try {
      const response = await toggleFeature.mutateAsync({
        id: selected?.id.toString() ?? "",
        isFeatured: !selected?.isFeatured,
      });
      toast.success("Product feature toggled!");
      setCentralState(null);
      if (products.isEnabled) {
        products.refetch()
      }
    } catch (error: any) {
      const errorMessage =
        error?.response?.data?.message ||
        error.message ||
        "An unexpected error occurred";
      console.error("Error toggling product feature:", errorMessage);
      toast.error(errorMessage);
    }
  };

  const handleToggleProductStatus = async () => {
    try {
      const status = selected?.status;
      const mutation = status === "REJECTED" ? approveProduct : rejectProduct;
      const response = await mutation.mutateAsync({
        id: selected?.id.toString() ?? "",
      });
      toast.success("Product Status updated!");
      setCentralState(null);
      if (products.isEnabled) {
        products.refetch()
      }
    } catch (error: any) {
      const errorMessage =
        error?.response?.data?.message ||
        error.message ||
        "An unexpected error occurred";
      console.error("Error updating product status:", errorMessage);
      toast.error(errorMessage);
    }
  };


  const handleApproveProduct = async (id: string) => {
    try {
      const productId = id.toString() ?? "";
      if (!productId) {
        toast.error("No product selected");
        return;
      }

      const response = await approveProduct.mutateAsync({ id: productId });
      toast.success("Product approved successfully!");
      if (products.isEnabled) {
        products.refetch()
      }
      setCentralState(null);
    } catch (error: any) {
      const errorMessage =
        error?.response?.data?.message ||
        error.message ||
        "An unexpected error occurred while approving product";
      console.error("Error approving product:", errorMessage);
      toast.error(errorMessage);
    }
  };

  const handleRejectProduct = async (id: string) => {
    try {
      const productId = id.toString() ?? "";
      if (!productId) {
        toast.error("No product selected");
        return;
      }

      const response = await rejectProduct.mutateAsync({ id: productId });
      toast.success("Product rejected successfully!");
      if (products.isEnabled) {
        products.refetch()
      }
      setCentralState(null);
    } catch (error: any) {
      const errorMessage =
        error?.response?.data?.message ||
        error.message ||
        "An unexpected error occurred while rejecting product";
      console.error("Error rejecting product:", errorMessage);
      toast.error(errorMessage);
    }
  };

  const handleRestoreProduct = async (id: string) => {
    try {
      const productId = id.toString() ?? "";
      if (!productId) {
        toast.error("No product selected");
        return;
      }

      const response = await restoreProduct.mutateAsync({ id: productId });
      toast.success("Product restored successfully!");
      if (products.isEnabled) {
        products.refetch()
      }
      setCentralState(null);
    } catch (error: any) {
      const errorMessage =
        error?.response?.data?.message ||
        error.message ||
        "An unexpected error occurred while restoring product";
      console.error("Error restoring product:", errorMessage);
      toast.error(errorMessage);
    }
  };
  return {
    data: products?.data,
    isLoading: products?.isLoading,
    actionIsLoading:
      updateProduct.isPending ||
      createProduct.isPending ||
      deleteProduct.isPending ||
      restoreProduct.isPending ||
      approveProduct.isPending ||
      rejectProduct.isPending ||
      toggleFeature.isPending,
    pagination: {
      page,
      pageSize,
      setPage,
      setPageSize,
      globalSearch,
      setGlobalSearch,
      setFilterBy,
      sortBy,
      sortDescending,
      setSortBy,
      setSortDescending
    },
    status: {
      activeStatus,
      setActiveStatus: handleStatusChange,
    },
    handleDeleteAction,
    handleToggleProductFeature,
    handleToggleProductStatus,
    handleApproveProduct,      // Add this
    handleRejectProduct,       // Add this
    handleRestoreProduct,      // Add this
    onSubmit,
  };
};

export type UseProductHookType = ReturnType<typeof useProductHook>;