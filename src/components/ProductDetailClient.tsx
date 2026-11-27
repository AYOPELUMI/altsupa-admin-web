"use client";

import React, { useEffect, useState, useMemo } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useGetAProductApi } from '@/app/(auth)/products/api/get-product';
import { useProductImage } from '@/app/(auth)/products/api/get-product-image';
import { dateFormatter, formatCurrency } from '@/lib/utils';
import { Tag } from '@/app/(auth)/configuration/tags/api/get-all-tag-categories';
import { useProductHook } from '@/app/(auth)/products/hook';
import { ButtonWithPermission } from './permissions/ButtonWithPermission';

export default function ProductDetailClient({ id }: { id: string }) {
  console.log({ id });
  if (!id) return <div className="p-6">Product not found.</div>;

  const data = useGetAProductApi(id);
  const product = data?.data;
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [thumbnails, setThumbnails] = useState<any[]>([]);
  const [currentImage, setCurrentImage] = useState("");

  // Get product actions from hook
  const {
    handleApproveProduct,
    handleRejectProduct,
    handleRestoreProduct,
    handleDeleteAction,
    handleToggleProductFeature,
    actionIsLoading
  } = useProductHook("");

  const currentImageFileName = product?.filePaths?.[currentImageIndex] ?? "";
  const { getProductImage } = useProductImage({ returnImageUrl: true });

  // Load main image when currentImageIndex or product changes
  useEffect(() => {
    const loadCurrentImage = async () => {
      if (!product?.id || !currentImageFileName) {
        setCurrentImage("");
        return;
      }

      try {
        const imageUrl = await getProductImage(product?.id ?? "", currentImageFileName);
        setCurrentImage(imageUrl as string ?? "");
      } catch (error) {
        console.error('Error loading main image:', error);
        setCurrentImage("");
      }
    };

    loadCurrentImage();
  }, [product?.id, currentImageFileName]);

  // Load all thumbnail images when product changes
  useEffect(() => {
    const loadThumbnails = async () => {
      if (!product?.filePaths?.length || !product?.id) {
        return;
      }

      const thumbnailPromises = product.filePaths.map(async (path, index) => {
        const fileName = path;
        const url = await getProductImage(product.id.toString(), fileName);
        return { url, index };
      });

      const thumbnails = await Promise.all(thumbnailPromises);
      setThumbnails(thumbnails);
    };

    loadThumbnails();
  }, [product?.filePaths, product?.id]);

  // Clean up object URLs when component unmounts
  useEffect(() => {
    return () => {
      if (currentImage) {
        URL.revokeObjectURL(currentImage);
      }
      thumbnailImages.forEach(thumb => {
        if (thumb.path) URL.revokeObjectURL(thumb.path);
      });
    };
  }, [currentImage]);

  // Get all thumbnail images
  const thumbnailImages = useMemo(() => {
    if (!product?.filePaths?.length) return [];

    return thumbnails.map((path, index) => ({
      path: path.url,
      fileName: path.url,
      index
    }));
  }, [product?.filePaths, thumbnails]);

  const handleThumbnailClick = (index: number) => {
    setCurrentImageIndex(index);
  };

  const getStatusColor = (status: string) => {
    switch (status?.toLowerCase()) {
      case 'approved':
      case 'accepted':
        return 'bg-green-100 text-green-800';
      case 'rejected':
        return 'bg-red-100 text-red-800';
      case 'draft':
        return 'bg-yellow-100 text-yellow-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const groupedTags = useMemo(() => {
    if (!product?.tags?.length) return [];

    const groups: { [key: string]: Tag[] } = {};

    product.tags.forEach(tag => {
      const categoryName = tag.category?.name || 'Uncategorized';
      if (!groups[categoryName]) {
        groups[categoryName] = [];
      }
      groups[categoryName].push(tag);
    });

    return Object.entries(groups).map(([categoryName, tags]) => ({
      categoryName,
      tags,
      category: tags[0]?.category
    }));
  }, [product?.tags]);

  // Action handlers
  const handleApprove = async () => {
    try {

      if (product?.id) {
        await handleApproveProduct(id.toString());
        data.refetch()
      }
    } catch (error) {

    }
  };

  const handleReject = async () => {
    try {

      if (product?.id) {
        await handleRejectProduct(id.toString());
        data.refetch()

      }
    } catch (error) {

    }
  };

  const handleRestore = async () => {
    try {
      if (product?.id) {
        await handleRestoreProduct(id);
        data.refetch()
      }

    } catch (error) {

    }
  };

  const handleDelete = async () => {
    try {

      if (product?.id) {
        await handleDeleteAction();
        data.refetch()

      }
    } catch (error) {

    }
  };

  const handleToggleFeature = async () => {
    try {
      if (product?.id) {
        await handleToggleProductFeature(id.toString());
        data.refetch()

      }

    } catch (error) {

    }
  };

  // Early return if no product
  if (!product) {
    return (
      <div className="p-6">
        <div className="flex items-center gap-4 mb-6">
          <Link href="/products" className="text-sm text-blue-600 hover:text-blue-800 flex items-center gap-1">
            ← Back
          </Link>
        </div>
        <div className="bg-white p-8 rounded-lg shadow text-center">
          <p className="text-gray-500">Loading product details...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="pt-0 space-y-6  mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link
            href="/products"
            className="text-sm text-blue-600 hover:text-blue-800 flex items-center gap-1 transition-colors"
          >
            ← Back to Products
          </Link>
          <div className="w-px h-6 bg-gray-300"></div>
          <h1 className="text-3xl font-bold text-gray-900">{product.name}</h1>
          <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(product.status)}`}>
            {product.status.charAt(0).toUpperCase() + product.status.slice(1)}
          </span>
          {product.isFeatured && (
            <span className="px-3 py-1 bg-purple-100 text-purple-800 rounded-full text-xs font-medium">
              Featured
            </span>
          )}
        </div>
      </div>

      <div className="relative flex flex-col xl:flex-row gap-8 items-start ">
        {/* Product Images */}
        <div className="xl:sticky top-0 shrink-0 xl:w-1/3 space-y-4 w-full h-fit self-start">
          {/* Main Image */}
          <div className="w-full bg-white p-4 rounded-lg shadow border border-gray-200 aspect-square flex items-center justify-center">
            {currentImage ? (
              <div className="relative w-full h-full">
                <Image
                  src={currentImage}
                  alt={product.name}
                  fill
                  className="object-contain rounded-lg"
                  priority
                />
              </div>
            ) : !currentImage && product?.filePaths?.length > 0 ? (
              <div className="text-gray-400 text-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
                <p className="mt-2">Loading image...</p>
              </div>
            ) : (
              <div className="text-gray-400 text-center">
                <div className="text-4xl mb-2">📷</div>
                <p>No image available</p>
              </div>
            )}
          </div>

          {/* Thumbnail Gallery */}
          {thumbnailImages.length > 1 && (
            <div className="flex gap-2 overflow-x-auto pb-2">
              {thumbnailImages.map((thumbnail, index) => (
                <Thumbnail
                  key={index}
                  productId={product.id.toString()}
                  fileName={thumbnail.fileName}
                  productName={product.name}
                  index={index}
                  currentIndex={currentImageIndex}
                  currentImage={thumbnail.path}
                  onClick={() => handleThumbnailClick(index)}
                />
              ))}
            </div>
          )}
        </div>

        {/* Product Details */}
        <div className="space-y-6 ">
          {/* Basic Information Card */}
          <div className="bg-white p-6 rounded-lg shadow border border-gray-200">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Product Information</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <div>
                  <label className="text-sm font-medium text-gray-500">Product ID</label>
                  <p className="font-mono text-sm text-gray-900 bg-gray-50 px-2 py-1 rounded mt-1">
                    #{product.id}
                  </p>
                </div>

                <div>
                  <label className="text-sm font-medium text-gray-500">Category</label>
                  <p className="font-medium text-gray-900 mt-1">
                    {product.categoryName || 'Uncategorized'}
                  </p>
                </div>

                <div>
                  <label className="text-sm font-medium text-gray-500">Status</label>
                  <p className="font-medium mt-1">
                    <span className={`px-2 py-1 rounded-full text-xs ${getStatusColor(product.status)}`}>
                      {product.status.charAt(0).toUpperCase() + product.status.slice(1)}
                    </span>
                  </p>
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="text-sm font-medium text-gray-500">Price</label>
                  <p className="text-2xl font-bold text-gray-900 mt-1">
                    {formatCurrency(product.price)}
                  </p>
                </div>

                <div>
                  <label className="text-sm font-medium text-gray-500">Stock Quantity</label>
                  <p className={`text-lg font-semibold mt-1 ${product.stock > 10 ? 'text-green-600' :
                    product.stock > 0 ? 'text-yellow-600' : 'text-red-600'
                    }`}>
                    {product.stock} units
                  </p>
                </div>

                <div>
                  <label className="text-sm font-medium text-gray-500">Featured Product</label>
                  <p className="font-medium text-gray-900 mt-1">
                    {product.isFeatured ? 'Yes' : 'No'}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Tags Section */}
          {groupedTags.length > 0 && (
            <div className="bg-white p-6 rounded-lg shadow border border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Product Tags</h3>
              <div className="xl:grid-cols-2 grid gap-4">
                {groupedTags.map((group) => (
                  <div key={group.categoryName} className="border border-gray-200 rounded-lg p-4">
                    <div className="flex items-center gap-2 mb-3">
                      <h4 className="font-medium text-gray-900 text-sm">
                        {group.categoryName}
                      </h4>
                      {group.category?.status && (
                        <span className={`px-2 py-1 rounded-full text-xs ${group.category.status === 'ACTIVE'
                          ? 'bg-green-100 text-green-800'
                          : 'bg-gray-100 text-gray-800'
                          }`}>
                          {group.category.status}
                        </span>
                      )}
                      <span className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded">
                        {group.tags.length} tag{group.tags.length !== 1 ? 's' : ''}
                      </span>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      {group.tags.map((tag) => (
                        <div
                          key={tag.id}
                          className="flex items-center gap-2 bg-blue-50 border border-blue-200 rounded-full px-3 py-1 group hover:bg-blue-100 transition-colors"
                        >
                          <span className="text-sm font-medium text-blue-800">
                            {tag.name}
                          </span>
                          <span className={`w-2 h-2 rounded-full bg-green-500`}></span>
                        </div>
                      ))}
                    </div>

                    {group.category?.description && (
                      <p className="text-xs text-gray-600 mt-2 italic">
                        {group.category.description}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Description Card */}
          <div className="bg-white p-6 rounded-lg shadow border border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900 mb-3">Description</h3>
            <p className="text-gray-700 leading-relaxed whitespace-pre-wrap">
              {product.description || 'No description available.'}
            </p>
          </div>

          {/* Vendor Information */}
          {product.vendor && (
            <div className="bg-white p-6 rounded-lg shadow border border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900 mb-3">Vendor Information</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-gray-500">Vendor Name</label>
                  <Link href={`/user-management/profile/${product.vendor.id}`}>
                    <p className="font-medium text-gray-900 mt-1">
                      {product.vendor.name || '—'}
                    </p>
                  </Link>
                </div>
              </div>
            </div>
          )}

          {/* Timestamps */}
          <div className="bg-white p-6 rounded-lg shadow border border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900 mb-3">Timestamps</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
              <div>
                <label className="text-sm font-medium text-gray-500">Created At</label>
                <p className="text-gray-900 mt-1">
                  {dateFormatter(product.createdAt)}
                </p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-500">Last Updated</label>
                <p className="text-gray-900 mt-1">
                  {dateFormatter(product.updatedAt)}
                </p>
              </div>
            </div>
          </div>

          {/* Action Buttons - Status Based */}
          <div className="bg-white p-6 rounded-lg shadow border border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Product Actions</h3>
            <div className="flex flex-wrap gap-3">
              {/* Status-based actions */}
              {product.status?.toLowerCase() === 'drafted' && (
                <>
                  <ButtonWithPermission
                    onClick={handleApprove}
                    disabled={actionIsLoading}
                    variant={"approve"}
                  >
                    {actionIsLoading ? 'Approving...' : 'Approve Product'}
                  </ButtonWithPermission>
                  <ButtonWithPermission
                    onClick={handleReject}
                    disabled={actionIsLoading}
                    className="px-6 py-2"
                    variant={"destructiveOutline"}
                  >
                    {actionIsLoading ? 'Rejecting...' : 'Reject Product'}
                  </ButtonWithPermission>
                </>
              )}

              {product.status?.toLowerCase() === 'rejected' && (
                <>
                  <ButtonWithPermission
                    onClick={handleApprove}
                    disabled={actionIsLoading}
                    variant={"approve"}
                  >
                    {actionIsLoading ? 'Approving...' : 'Approve Product'}
                  </ButtonWithPermission>
                  <ButtonWithPermission
                    onClick={handleRestore}
                    disabled={actionIsLoading}
                    variant={"secondary"}
                  >
                    {actionIsLoading ? 'Restoring...' : 'Restore to Draft'}
                  </ButtonWithPermission>
                </>
              )}

              {product.status?.toLowerCase() === 'approved' && (
                <ButtonWithPermission
                  onClick={handleReject}
                  disabled={actionIsLoading}
                  variant={"destructiveOutline"}
                >
                  {actionIsLoading ? 'Rejecting...' : 'Reject Product'}
                </ButtonWithPermission>
              )}

              {/* Common actions */}
              <ButtonWithPermission
                onClick={handleToggleFeature}
                disabled={actionIsLoading}
                variant={"outline"}>
                {actionIsLoading ? 'Updating...' : product.isFeatured ? 'Remove Featured' : 'Mark as Featured'}
              </ButtonWithPermission>

              {/* <ButtonWithPermission
                variant={"ghost"}>

                <Link
                  href={`/products/channel/${product.id}`}
                >
                  Edit Product
                </Link>
              </ButtonWithPermission> */}

              <ButtonWithPermission
                onClick={handleDelete}
                disabled={actionIsLoading}
                variant={"destructive"} >
                {actionIsLoading ? 'Deleting...' : 'Delete Product'}
              </ButtonWithPermission>
            </div>
          </div>
        </div>
      </div>
    </div >
  );
}

// Thumbnail component remains the same
function Thumbnail({
  productId,
  fileName,
  productName,
  index,
  currentIndex,
  currentImage,
  onClick
}: {
  productId: string;
  fileName: string;
  productName: string;
  index: number;
  currentIndex: number;
  currentImage: string;
  onClick: () => void;
}) {
  const thumbnailImage = currentImage;

  return (
    <button
      onClick={onClick}
      className={`flex-shrink-0 w-20 h-20 border-2 rounded-lg overflow-hidden transition-all ${currentIndex === index
        ? 'border-blue-500 ring-2 ring-blue-200'
        : 'border-gray-200 hover:border-gray-400'
        }`}
    >
      <div className="relative w-full h-full bg-gray-100 flex items-center justify-center">
        {thumbnailImage ? (
          <Image
            src={thumbnailImage}
            alt={`${productName} ${index + 1}`}
            fill
            className="object-cover"
          />
        ) : !thumbnailImage ? (
          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>
        ) : (
          <span className="text-gray-400 text-xs">Thumb {index + 1}</span>
        )}
      </div>
    </button>
  );
}