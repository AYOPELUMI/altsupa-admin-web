"use client"
import React, { useEffect, useMemo, useState } from "react";
import { FieldValues, SubmitHandler, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Form } from "@/components/ui/form";
import { Button } from "@/components/ui/button";
import { ProductFormData, productSchema } from "./schema";
import {
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import FormFieldInput from "@/components/form fields/formFieldInput";
import FormFieldAmountInput from "@/components/form fields/formFieldAmountInput";
import FormFieldTextArea from "@/components/form fields/formFieldTextArea";
import FormFieldSelect from "@/components/form fields/formFieldSelect";
import {
  Category,
  useGetAllCategoriesApi,
} from "../../configuration/categories/api/get-all-categories";
import { useGetAllVendorsApi, Vendor } from "../../vendors/api/get-all-vendors";
import { useProductHook } from "../hook";
import { useProductContext } from "../context/productContext";
import { Tags, Upload, X } from "lucide-react";
import { ModernImageDisplay } from "@/components/image/ImageDisplay";
import { useParams, useSearchParams } from "next/navigation";
import { useGetAProductApi } from "../api/get-product";
import { useProductImage } from "../api/get-product-image";
import { useGetAllChannelsApi } from "../../channels/api/get-all-channels";
import { useGetAChannelApi } from "../../channels/api/get-a-channel";
import { FormFieldMultiSelect } from "@/components/form fields/formFieldMultiSelect";
import { FormFieldMenubarMultiSelect } from "@/components/form fields/FormFieldMenubarMultiSelect";
import { CustomSelect } from "@/components/form fields/custom-select";

interface ProductFormProps { }

// Define the prefilled image type
interface PrefilledImage {
  id: string;
  url: string;
  name: string;
  size?: number;
  type?: string;
  isExisting?: boolean;
  file: File
}

export function ProductForm() {
  const { selected } = useProductContext();

  //states
  const [selectedImages, setSelectedImages] = useState<File[]>([]);
  const [prefilledImages, setPrefilledImages] = useState<PrefilledImage[]>([]);
  const [availableTags, setAvailableTags] = useState<any[]>([]);
  const [vendorSearchQuery, setVendorSearchQuery] = useState("");


  const searchParams = useSearchParams();
  const params = useParams();
  const channelName = params?.["channelId"] as string;
  const { onSubmit, actionIsLoading: isLoading } = useProductHook(channelName);
  const id = searchParams?.get("id");
  const channels = useGetAllChannelsApi({});
  const product = useGetAProductApi(id ?? "", { enabled: !!id })

  const channelId = channels?.data?.data.find((channel) => channel.slug.toLocaleLowerCase() == channelName)?.id;
  const channel = useGetAChannelApi(channelId?.toString() ?? "")

  const categories = useGetAllCategoriesApi({ pageSize: 300 });
  const vendors = useGetAllVendorsApi({ pageSize: 300, search: vendorSearchQuery });


  const categoriesOptions = useMemo(() => {
    return (
      categories?.data?.data
        ?.filter((category: Category) => channelId === category.channelId)
        .map((category: Category) => ({
          label: category.categoryName,
          value: category.id.toString(),
        })) || []
    );
  }, [categories?.data?.data, channelId, product?.data]);


  const vendorOptions = useMemo(() => {
    return (
      vendors?.data?.data?.map((vendor: Vendor) => ({
        label: vendor.businessName,
        value: vendor.id.toString(),
      })) || []
    );
  }, [vendors?.data?.data, product?.data]);

  const loadVendorOptions = (inputValue: string) => {
    setVendorSearchQuery(inputValue);
  };

  const form = useForm<ProductFormData>({
    resolver: zodResolver(productSchema),
    defaultValues: {
      Name: selected?.name ?? "",
      Description: selected?.description ?? "",
      Price: selected?.price ?? 0,
      Stock: selected?.stock ?? 0,
      IsFeatured: selected?.isFeatured ?? false,
      IsCartable: true,
      channelId: channelId,
      Images: [],
      id: selected?.id.toString() ?? null,
      tags: []
    },
  });

  const { control, handleSubmit, setValue, watch, reset, trigger, formState: { errors } } = form;

  const { getProductImage } = useProductImage({ returnImageUrl: false })

  //start of useEffect
  useEffect(() => {
    let isMounted = true;

    const loadProductImages = async () => {
      if (!product.data || !product.data.filePaths || product.data.filePaths.length === 0) {
        return;
      }

      try {


        if (!isMounted) return;

        // Create placeholder files for existing images instead of fetching them
        const placeholderFiles = await Promise.all(product.data.filePaths.map(async (filePath: string, index: number) => {
          const fileName = await getProductImage(product?.data?.id.toString(), filePath)
          return fileName as File;
        }));
        setPrefilledImages(placeholderFiles.map((file) => ({
          id: `existing-${file.name}`,
          url: URL.createObjectURL(file),
          name: file.name,
          isExisting: true,
          file: file
        })))
        if (!isMounted) return;

        setValue("Images", placeholderFiles, {
          shouldDirty: true,
          shouldTouch: false,
          shouldValidate: true
        });

        // Use requestAnimationFrame instead of setTimeout for better performance
        requestAnimationFrame(() => {
          if (isMounted) {
            trigger("Images");
          }
        });

      } catch (error) {
      }
    };

    loadProductImages();

    return () => {
      isMounted = false;
      // Clean up object URLs to prevent memory leaks
      prefilledImages.forEach(img => URL.revokeObjectURL(img.url));
    };
  }, [product.data]);

  //prefill the form for editing
  useEffect(() => {
    if (product.data) {
      const data = product.data;
      reset({
        Name: data?.name ?? "",
        Description: data?.description ?? "",
        Price: data?.price ?? 0,
        Stock: data?.stock ?? 0,
        IsFeatured: data?.isFeatured ?? false,
        IsCartable: true,
        CategoryId: data?.category.id ?? 0,
        channelId: channelId,

        VendorId: data?.vendor?.id ?? 0,
        Images: [], //  handled images separately in the other useEffect
        id: data?.id.toString() ?? null,
        tags: data.tags?.map((tag) => tag.id) ?? []
      })
    }
  }, [product.data, categoriesOptions, vendorOptions])

  // Load available tags from channel data
  useEffect(() => {
    if (channel?.data?.tagCategories) {
      const allTags: any[] = [];

      const transformedCategories = channel.data.tagCategories
        .map((tagCategory: any) => ({
          id: tagCategory.id.toString(),
          name: tagCategory.name,
          description: tagCategory.description,
          options: tagCategory.tags?.map((tag: any) => ({
            value: tag.id.toString(),
            label: tag.name,
          })) || []
        }));
      setAvailableTags(transformedCategories);
    }
  }, [channel?.data]);

  useEffect(() => {
    if (channelId) {
      reset((prevValues) => ({
        ...prevValues,
        channelId: channelId
      }));
    }
  }, [channelId])
  //end of useEffect

  const isEditing = !!id;


  const handleImageChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []);

    if (files.length > 0) {
      const newImages = [...selectedImages, ...files];
      setSelectedImages(newImages);

      // Combine dummy files from prefilled images with new actual files
      const allFiles = [
        ...prefilledImages.map((img, index) =>
          img.file
        ),
        ...newImages
      ];

      setValue("Images", allFiles, {
        shouldValidate: true,
        shouldDirty: true
      });
    }
    // Reset the input value to allow selecting the same file again
    event.target.value = '';
  };

  const handleRemoveImage = (id: string) => {
    if (id.startsWith('existing-')) {
      // Remove from prefilled images
      const newPrefilledImages = prefilledImages.filter(img => img.id !== id);
      setPrefilledImages(newPrefilledImages);

      // Update form values - combine remaining prefilled dummy files with selected files
      const remainingDummyFiles = newPrefilledImages.map(img =>
        img.file
      );
      const allFiles = [...remainingDummyFiles, ...selectedImages];
      setValue("Images", allFiles, {
        shouldValidate: true,
        shouldDirty: true
      });
    } else {
      // Remove from selected images
      const index = parseInt(id, 10);
      if (Number.isNaN(index)) return;
      const newImages = [...selectedImages];
      newImages.splice(index, 1);
      setSelectedImages(newImages);

      // Update form values - combine prefilled dummy files with remaining selected files
      const dummyFiles = prefilledImages.map(img =>
        img.file
      );
      const allFiles = [...dummyFiles, ...newImages];
      setValue("Images", allFiles, {

        shouldDirty: true
      });
    }
  };

  const handleClearAll = () => {
    setSelectedImages([]);
    setPrefilledImages([]);
    setValue("Images", [], {
      shouldValidate: true,
      shouldDirty: true
    });
  };

  // Combine both prefilled and selected images for display
  const allDisplayImages = [
    ...prefilledImages.map((img) => ({
      id: img.id,
      file: img.file,
      url: img.url,
      name: img.name,
      size: img.size,
      type: img.type,
    })),
    ...selectedImages.map((file, i) => ({
      id: i.toString(),
      file,
      url: URL.createObjectURL(file),
      name: file.name,
      size: file.size,
      type: file.type,
    }))
  ];


  console.log(form.watch(), form.formState.isValid, errors, form.formState, form.formState.isReady, form.formState.touchedFields,)

  // Check if we have any images (either prefilled or newly selected)
  const hasImages = prefilledImages.length > 0 || selectedImages.length > 0;
  return (
    <Form {...form}>
      <form
        onSubmit={handleSubmit(onSubmit as SubmitHandler<FieldValues>)}
        className="space-y-6"
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Basic Information */}
          <div className="md:col-span-2 space-y-4">
            <h3 className="text-lg font-semibold">{id ? "Edit" : "Create"} {channelName[0].toLocaleUpperCase() + channelName.slice(1)} Product</h3>

            <h3 className="text-lg font-semibold">Basic Information</h3>

            <FormFieldInput
              control={control}
              name="channelId"
              placeholder="ChannelId"
              label="Product Channel"
              disabled
            />
            <FormFieldInput
              control={control}
              name="Name"
              placeholder="Enter Product Name"
              label="Product Name"
            />

            <FormFieldTextArea
              control={control}
              name="Description"
              label="Description"
              placeholder="Enter product description"
              description="Describe your product in detail (10-1000 characters)"
              rows={8}
              maxLength={500}
            />
          </div>

          {/* Pricing & Stock */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Pricing & Inventory</h3>

            <FormFieldAmountInput
              control={control}
              name="Price"
              placeholder="0.00"
              label="Price (₦)"
            />

            <FormFieldInput
              control={control}
              name="Stock"
              placeholder="0"
              label="Stock Quantity"
              type="number"
              min={0}
            />
          </div>

          {/* Settings */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Settings</h3>

            <FormFieldSelect
              control={control}
              name="CategoryId"
              placeholder="Select Category"
              label="Category"
              values={categoriesOptions}
            />

            <CustomSelect
              data={vendorOptions}
              name="VendorId"
              control={control}
              label={"Vendor"}
              selectProp={{
                isClearable: true,
                isSearchable: true,
                onInputChange: loadVendorOptions,
                isLoading: vendors.isLoading,
              }}
            />
          </div>

          {/* Options */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Options</h3>

            <FormField
              control={control}
              name="IsFeatured"
              render={({ field }) => (
                <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                  <FormControl>
                    <Checkbox
                      checked={field.value}
                      onCheckedChange={field.onChange}
                    />
                  </FormControl>
                  <div className="space-y-1 leading-none">
                    <FormLabel>Featured Product</FormLabel>
                    <FormDescription>
                      Show this product in featured sections
                    </FormDescription>
                  </div>
                </FormItem>
              )}
            />

            <FormField
              control={control}
              name="IsCartable"
              render={({ field }) => (
                <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                  <FormControl>
                    <Checkbox
                      checked={field.value}
                      onCheckedChange={field.onChange}
                    />
                  </FormControl>
                  <div className="space-y-1 leading-none">
                    <FormLabel>Available for Purchase</FormLabel>
                    <FormDescription>
                      Allow customers to add this product to cart
                    </FormDescription>
                  </div>
                </FormItem>
              )}
            />
          </div>
          <div className="md:col-span-2 space-y-4">
            <h3 className="text-lg font-semibold">Product Tags</h3>

            <FormFieldMenubarMultiSelect
              control={control}
              name="tags"
              label="Product Tags"
              optionGroups={availableTags}
              placeholder="Add Tags"
              emptyStateMessage="No tags selected. Click to start adding tags."
              triggerIcon={<Tags className="h-4 w-4" />}
              selectedLabel="tags selected"
              maxSelections={30}
            />
          </div>

          {/* Images */}
          <div className="md:col-span-2 space-y-4">
            <h3 className="text-lg font-semibold">Product Images</h3>

            <FormField
              control={control}
              name="Images"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Upload Images *</FormLabel>
                  <FormControl>
                    <div>
                      {/* Hidden file input */}
                      <Input
                        type="file"
                        multiple
                        accept="image/jpeg,image/png,image/webp"
                        onChange={handleImageChange}
                        className="hidden"
                        id="images-input"
                      />

                      {/* File Input Controls */}
                      <div className="flex items-center gap-4">
                        <Button
                          type="button"
                          variant="outline"
                          onClick={() => document.getElementById("images-input")?.click()}
                          className="flex items-center gap-2"
                        >
                          <Upload className="h-4 w-4" />
                          Choose Images
                        </Button>

                        {hasImages && (
                          <Button
                            type="button"
                            variant="ghost"
                            onClick={handleClearAll}
                            className="flex items-center gap-2 text-red-600 hover:text-red-700 hover:bg-red-50"
                          >
                            <X className="h-4 w-4" />
                            Clear All
                          </Button>
                        )}
                      </div>

                      {hasImages && (
                        <p className="mt-2 text-sm text-gray-600">
                          {allDisplayImages.length} image(s) selected
                          {prefilledImages.length > 0 && ` (${prefilledImages.length} existing)`}
                        </p>
                      )}
                    </div>
                  </FormControl>
                  <FormDescription>
                    {isEditing
                      ? "Upload new images or manage existing ones. Existing images will be kept unless removed."
                      : "Upload 1-5 images (JPEG, PNG, WebP). Max 5MB per image."
                    }
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            {hasImages && (
              <ModernImageDisplay
                images={allDisplayImages}
                onRemoveImage={handleRemoveImage}
                maxDisplay={5}
              />
            )}

          </div>
        </div>

        <div className="flex justify-end space-x-4 pt-6 border-t">
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              form.reset();
              setSelectedImages([]);
              setPrefilledImages([]);
            }}
            disabled={isLoading}
          >
            Reset
          </Button>
          <Button
            type="submit"
          // disabled={isLoading || (!form.formState.isValid)}
          >
            {isLoading
              ? 'Saving...'
              : isEditing
                ? 'Update Product'
                : 'Create Product'
            }
          </Button>
        </div>
      </form>
    </Form>
  );
}