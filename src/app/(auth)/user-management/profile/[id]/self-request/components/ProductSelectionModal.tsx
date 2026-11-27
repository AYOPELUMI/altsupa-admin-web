// ProductSelectionModal.tsx
import React, { useState, useEffect, useMemo, useCallback, memo, useRef } from 'react';
import { useSearchParams } from 'next/navigation';
import Image from 'next/image';

import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Skeleton } from "@/components/ui/skeleton";

import { Search, X, Grid3x3, List, Package, Tag, Minus, Plus, Trash2, ImageIcon, Trash } from "lucide-react";
import { cn, formatCurrency } from "@/lib/utils";

import { useGetAChannelApi } from '@/app/(auth)/channels/api/get-a-channel';
import { Product, useGetAllProductsApi } from '@/app/(auth)/products/api/get-all-products';
import { useProductImage } from '@/app/(auth)/products/api/get-product-image';

export interface SelectedProduct extends Product {
    quantity: number;
}

interface ProductSelectionModalProps {
    trigger: React.ReactNode;
    onConfirm: (selectedProducts: SelectedProduct[]) => void;
    channelId?: string;
    maxSelections?: number;
    initialSelectedProducts?: SelectedProduct[];
    onStateChange?: (selectedProducts: SelectedProduct[]) => void;
}

type ViewMode = 'grid' | 'list';

// ==================== OPTIMIZED IMAGE COMPONENT WITH CACHE ====================

// Global image cache to prevent duplicate requests
const imageCache = new Map<string, string>();
const pendingRequests = new Map<string, Promise<string | null>>();

const ProductImage = memo(({
    productId,
    filePath,
    alt,
    priority = false
}: {
    productId: string | number;
    filePath: string;
    alt: string;
    priority?: boolean;
}) => {
    const [imageUrl, setImageUrl] = useState<string | null>(() => {
        // Check cache on initial render
        const cacheKey = `${productId}-${filePath}`;
        return imageCache.get(cacheKey) || null;
    });
    const [isLoading, setIsLoading] = useState(!imageCache.has(`${productId}-${filePath}`));
    const { getProductImage } = useProductImage({ returnImageUrl: true });
    const mountedRef = useRef(true);

    useEffect(() => {
        mountedRef.current = true;

        const loadImage = async () => {
            if (!filePath) {
                setIsLoading(false);
                return;
            }

            const cacheKey = `${productId}-${filePath}`;

            // Check cache again (in case it was populated after initial render)
            if (imageCache.has(cacheKey)) {
                setImageUrl(imageCache.get(cacheKey) || null);
                setIsLoading(false);
                return;
            }

            // Check if there's already a pending request for this image
            if (pendingRequests.has(cacheKey)) {
                try {
                    const url = await pendingRequests.get(cacheKey);
                    if (mountedRef.current && url) {
                        setImageUrl(url);
                        imageCache.set(cacheKey, url);
                    }
                } finally {
                    setIsLoading(false);
                }
                return;
            }

            // Create new request
            const requestPromise = getProductImage(productId as string, filePath) as Promise<string | null>;
            pendingRequests.set(cacheKey, requestPromise);

            try {
                const url = await requestPromise;
                if (mountedRef.current && url) {
                    setImageUrl(url);
                    imageCache.set(cacheKey, url);
                }
            } catch (error) {
                console.error('Failed to load image:', error);
            } finally {
                if (mountedRef.current) {
                    setIsLoading(false);
                }
                pendingRequests.delete(cacheKey);
            }
        };

        loadImage();

        return () => {
            mountedRef.current = false;
        };
    }, [filePath, productId, getProductImage]);

    // Clean up object URLs when component unmounts
    useEffect(() => {
        return () => {
            if (imageUrl?.startsWith('blob:')) {
                URL.revokeObjectURL(imageUrl);
            }
        };
    }, [imageUrl]);

    if (isLoading) {
        return <Skeleton className="w-full h-full" />;
    }

    if (!imageUrl) {
        return (
            <div className="w-full h-full flex items-center justify-center bg-muted">
                <ImageIcon className="h-6 w-6 text-muted-foreground" />
            </div>
        );
    }

    return (
        <Image
            src={imageUrl}
            alt={alt}
            fill
            className="object-cover"
            loading={priority ? "eager" : "lazy"}
            sizes="(max-width: 768px) 50vw, (max-width: 1200px) 33vw, 25vw"
            onError={() => {
                // Fallback on error
                setImageUrl(null);
                imageCache.delete(`${productId}-${filePath}`);
            }}
        />
    );
});

ProductImage.displayName = 'ProductImage';

// ==================== VIRTUALIZED PRODUCT GRID ====================

// Simple virtualization for large lists
const VirtualizedProductGrid = memo(({
    products,
    selectedProductsMap,
    onProductSelect,
    onQuantityChange,
    viewMode
}: {
    products: Product[];
    selectedProductsMap: Map<number, SelectedProduct>;
    onProductSelect: (product: Product) => void;
    onQuantityChange: (productId: number, quantity: number) => void;
    viewMode: ViewMode;
}) => {
    const containerRef = useRef<HTMLDivElement>(null);

    if (viewMode === 'grid') {
        return (
            <div
                ref={containerRef}
                className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-5 p-2"
            >
                {products.map((product) => (
                    <ProductCard
                        key={product.id}
                        product={product}
                        isSelected={selectedProductsMap.has(product.id)}
                        selectedQuantity={selectedProductsMap.get(product.id)?.quantity}
                        onSelect={onProductSelect}
                        onQuantityChange={onQuantityChange}
                    />
                ))}
            </div>
        );
    }

    return (
        <div ref={containerRef} className="space-y-3">
            {products.map((product) => (
                <ProductListItem
                    key={product.id}
                    product={product}
                    isSelected={selectedProductsMap.has(product.id)}
                    selectedQuantity={selectedProductsMap.get(product.id)?.quantity}
                    onSelect={onProductSelect}
                    onQuantityChange={onQuantityChange}
                />
            ))}
        </div>
    );
});

VirtualizedProductGrid.displayName = 'VirtualizedProductGrid';

// ==================== REUSABLE QUANTITY CONTROLS ====================

const QuantityControls = memo(({
    quantity,
    onIncrement,
    onDecrement,
    minQuantity = 1,
    size = 'default'
}: {
    quantity: number;
    onIncrement: () => void;
    onDecrement: () => void;
    minQuantity?: number;
    size?: 'sm' | 'default';
}) => {
    const buttonSize = size === 'sm' ? 'h-8 w-8' : 'h-9 w-9';
    const textWidth = size === 'sm' ? 'w-12' : 'w-12';

    return (
        <div className="flex items-center border rounded-md">
            <Button
                variant="ghost"
                size="icon"
                className={`${buttonSize} rounded-r-none`}
                onClick={(e) => { e.stopPropagation(); onDecrement(); }}
                disabled={quantity <= minQuantity}
            >
                <Minus className={size === 'sm' ? 'h-3 w-3' : 'h-4 w-4'} />
            </Button>
            <span className={`${textWidth} text-center text-sm font-medium`}>{quantity}</span>
            <Button
                variant="ghost"
                size="icon"
                className={`${buttonSize} rounded-l-none`}
                onClick={(e) => { e.stopPropagation(); onIncrement(); }}
            >
                <Plus className={size === 'sm' ? 'h-3 w-3' : 'h-4 w-4'} />
            </Button>
        </div>
    );
});

QuantityControls.displayName = 'QuantityControls';

// ==================== PRODUCT CARD & LIST ITEM ====================

const ProductCard = memo(({
    product,
    isSelected,
    selectedQuantity,
    onSelect,
    onQuantityChange
}: {
    product: Product;
    isSelected: boolean;
    selectedQuantity?: number;
    onSelect: (product: Product) => void;
    onQuantityChange?: (productId: number, quantity: number) => void;
}) => {
    const handleClick = useCallback(() => onSelect(product), [onSelect, product]);
    const handleQuantityChange = useCallback((newQuantity: number) => {
        onQuantityChange?.(product.id, newQuantity);
    }, [onQuantityChange, product.id]);

    return (
        <Card
            className={cn(
                "cursor-pointer transition-all hover:shadow-md relative overflow-hidden group !p-0!",
                isSelected && "ring-2 ring-primary duration-200"
            )}
            onClick={handleClick}
        >
            <CardContent className="p-0">
                <div className="relative aspect-square mb-3 bg-muted rounded-md overflow-hidden">
                    <ProductImage
                        productId={product.id}
                        filePath={product.filePaths?.[0] || ''}
                        alt={product.name}
                        priority={false}
                    />

                    <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <Checkbox
                            checked={isSelected}
                            onClick={(e) => e.stopPropagation()}
                            onCheckedChange={handleClick}
                        />
                    </div>
                    {/* {isSelected && (
                        <div className="absolute top-2 right-2 md:hidden">
                            <Checkbox checked readOnly />
                        </div>
                    )} */}
                </div>

                <h3 className="font-medium truncate mb-1 px-2">{product.name}</h3>
                <p className="text-sm text-muted-foreground mb-2 px-2">
                    {product.category?.name || product.categoryName}
                </p>

                <div className="font-bold text-base px-2">{formatCurrency(product.price)}</div>

                {isSelected && onQuantityChange && (
                    <div className="mt-4 px-2 pb-2 mx-auto w-fit" onClick={(e) => e.stopPropagation()}>
                        <QuantityControls
                            quantity={selectedQuantity || 1}
                            onIncrement={() => handleQuantityChange((selectedQuantity || 1) + 1)}
                            onDecrement={() => handleQuantityChange((selectedQuantity || 1) - 1)}
                            minQuantity={1}
                            size="sm"
                        />
                    </div>
                )}
            </CardContent>
        </Card>
    );
});

ProductCard.displayName = 'ProductCard';

const ProductListItem = memo(({
    product,
    isSelected,
    selectedQuantity,
    onSelect,
    onQuantityChange
}: {
    product: Product;
    isSelected: boolean;
    selectedQuantity?: number;
    onSelect: (product: Product) => void;
    onQuantityChange?: (productId: number, quantity: number) => void;
}) => {
    const handleClick = useCallback(() => onSelect(product), [onSelect, product]);
    const handleQuantityChange = useCallback((newQuantity: number) => {
        onQuantityChange?.(product.id, newQuantity);
    }, [onQuantityChange, product.id]);

    return (
        <div
            className={cn(
                "flex items-center gap-4 p-4 rounded-xl border cursor-pointer transition-all hover:bg-muted/50",
                isSelected && "border-primary bg-muted/30"
            )}
            onClick={handleClick}
        >
            <Checkbox
                checked={isSelected}
                onCheckedChange={handleClick}
                onClick={(e) => e.stopPropagation()}
            />

            <div className="relative h-16 w-16 bg-muted rounded-lg overflow-hidden shrink-0">
                <ProductImage
                    productId={product.id}
                    filePath={product.filePaths?.[0] || ''}
                    alt={product.name}
                    priority={false}
                />
            </div>

            <div className="flex-1 min-w-0">
                <h3 className="font-medium truncate">{product.name}</h3>
                <p className="text-sm text-muted-foreground">
                    {product.category?.name || product.categoryName} • {formatCurrency(product.price)}
                </p>
            </div>

            {isSelected && onQuantityChange && (
                <div onClick={(e) => e.stopPropagation()}>
                    <QuantityControls
                        quantity={selectedQuantity || 1}
                        onIncrement={() => handleQuantityChange((selectedQuantity || 1) + 1)}
                        onDecrement={() => handleQuantityChange((selectedQuantity || 1) - 1)}
                        minQuantity={1}
                    />
                </div>
            )}
        </div>
    );
});

ProductListItem.displayName = 'ProductListItem';

// ==================== MAIN COMPONENT ====================

const ProductSelectionModal: React.FC<ProductSelectionModalProps> = ({
    trigger,
    onConfirm,
    channelId,
    maxSelections,
    initialSelectedProducts = [],
    onStateChange,
}) => {
    const searchParams = useSearchParams();
    const channelName = searchParams.get("name") || "";
    const channelIdFromParams = searchParams.get("id") || channelId;

    const [open, setOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState("");
    const [selectedCategoryId, setSelectedCategoryId] = useState<string>("");
    const [selectedTagId, setSelectedTagId] = useState<string>("");
    // Change from array to Map
    const [selectedProductsMap, setSelectedProductsMap] = useState<Map<number, SelectedProduct>>(
        () => new Map(initialSelectedProducts.map(p => [p.id, p]))
    );

    // Derive array from Map when needed
    const selectedProducts = useMemo(() =>
        Array.from(selectedProductsMap.values()),
        [selectedProductsMap]
    );

    const [viewMode, setViewMode] = useState<ViewMode>('grid');

    // Use ref to track initial mount
    const isInitialMount = useRef(true);

    const debouncedSearch = useDebounce(searchQuery, 400);

    // Only fetch when modal is open
    const filters = useMemo(() => {
        if (!open) return {};

        const f: any = { status: "approved" };
        if (selectedCategoryId && selectedCategoryId !== "all_categories") {
            f.categoryId = parseInt(selectedCategoryId);
        }
        if (selectedTagId) {
            f.tagId = [parseInt(selectedTagId)];
        }
        return buildFilterParams(f);
    }, [selectedCategoryId, selectedTagId, open]);

    const { data: products, isLoading } = useGetAllProductsApi({
        name: channelName.toLowerCase(),
        pageSize: 100,
        search: debouncedSearch,
        ...(open ? filters : {}),
    }, {
        // Only enable query when modal is open
        enabled: open,
        // Cache results for 5 minutes
        staleTime: 5 * 60 * 1000,
    });

    const { data: channelDetails } = useGetAChannelApi(channelIdFromParams as string, {
        enabled: open && !!channelIdFromParams,
    });

    const categories = useMemo(() => channelDetails?.productCategories || [], [channelDetails]);
    const tags = useMemo(() => (channelDetails?.tagCategories ?? [])?.flatMap(tc => tc.tags || []) || [], [channelDetails]);



    // Notify parent only when selected products change (not on initial mount)
    useEffect(() => {
        if (isInitialMount.current) {
            isInitialMount.current = false;
            return;
        }
        // onStateChange?.(selectedProducts);
    }, [selectedProducts]);

    const handleProductSelect = useCallback((product: Product) => {
        setSelectedProductsMap(prev => {
            const newMap = new Map(prev);

            if (newMap.has(product.id)) {
                newMap.delete(product.id);
                return newMap;
            }

            if (maxSelections && newMap.size >= maxSelections) {
                return prev;
            }

            newMap.set(product.id, { ...product, quantity: 1 });
            return newMap;
        });
    }, [maxSelections]);

    const handleQuantityChange = useCallback((productId: number, newQuantity: number) => {
        setSelectedProductsMap(prev => {
            const newMap = new Map(prev);
            const product = newMap.get(productId);

            if (!product) return prev;

            newMap.set(productId, {
                ...product,
                quantity: Math.max(1, newQuantity),
            });

            return newMap;
        });
    }, []);

    const handleRemoveProduct = useCallback((productId: number) => {
        setSelectedProductsMap(prev => {
            const newMap = new Map(prev);
            newMap.delete(productId);
            return newMap;
        });
    }, []);
    const handleClearAll = useCallback(() => {
        setSelectedProductsMap(new Map());
    }, []);

    const clearFilters = useCallback(() => {
        setSearchQuery("");
        setSelectedCategoryId("");
        setSelectedTagId("");
    }, []);

    const handleConfirm = useCallback(() => {
        onConfirm(Array.from(selectedProductsMap.values()));
        setOpen(false);
        imageCache.clear();
    }, [onConfirm, selectedProductsMap]);

    const handleOpenChange = useCallback((newOpen: boolean) => {
        setOpen(newOpen);
        if (!newOpen) {
            clearFilters();
            // Optionally clear cache on close
            // imageCache.clear();
        }
    }, [clearFilters]);

    const totalPrice = useMemo(() =>
        selectedProducts.reduce((sum, p) => sum + p.price * p.quantity, 0),
        [selectedProducts]
    );

    return (
        <Dialog open={open} onOpenChange={handleOpenChange}>
            <DialogTrigger asChild>{trigger}</DialogTrigger>

            <DialogContent className="max-w-7xl h-[92vh] flex flex-col p-0 gap-0">
                <DialogHeader className="px-6 py-5 border-b">
                    <DialogTitle>Select Products</DialogTitle>
                    <DialogDescription>
                        Choose products for this channel
                        {maxSelections && ` (Maximum ${maxSelections})`}
                    </DialogDescription>
                </DialogHeader>



                {/* Filters */}
                <div className="px-6 py-4 border-b space-y-4">
                    <div className="flex flex-wrap gap-3">
                        <div className="relative flex-1 min-w-[280px]">
                            <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                            <Input
                                placeholder="Search products..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="pl-10"
                            />
                            {searchQuery && (
                                <Button
                                    variant="ghost"
                                    size="icon"
                                    className="absolute right-2 top-2 h-7 w-7"
                                    onClick={() => setSearchQuery("")}
                                >
                                    <X className="h-4 w-4" />
                                </Button>
                            )}
                        </div>

                        <Select value={selectedCategoryId} onValueChange={setSelectedCategoryId}>
                            <SelectTrigger className="w-[200px]">
                                <SelectValue placeholder="All Categories" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all_categories">All Categories</SelectItem>
                                {categories.map((cat) => (
                                    <SelectItem key={cat.id} value={cat.id.toString()}>
                                        {cat.name}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>

                        <Select value={selectedTagId} onValueChange={setSelectedTagId}>
                            <SelectTrigger className="w-[200px]">
                                <SelectValue placeholder="All Tags" />
                            </SelectTrigger>
                            <SelectContent>
                                {tags.map((tag) => (
                                    <SelectItem key={tag.id} value={tag.id.toString()}>
                                        {tag.name}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>

                        <div className="flex border rounded-md p-1">
                            <Button
                                variant={viewMode === 'grid' ? 'secondary' : 'ghost'}
                                size="icon"
                                onClick={() => setViewMode('grid')}
                                aria-label="Grid view"
                            >
                                <Grid3x3 className="h-4 w-4" />
                            </Button>
                            <Button
                                variant={viewMode === 'list' ? 'secondary' : 'ghost'}
                                size="icon"
                                onClick={() => setViewMode('list')}
                                aria-label="List view"
                            >
                                <List className="h-4 w-4" />
                            </Button>
                        </div>
                    </div>

                    {/* Active Filters */}
                    {(searchQuery || selectedCategoryId || selectedTagId) && (
                        <div className="flex flex-wrap gap-2">
                            {searchQuery && <FilterBadge label={`Search: ${searchQuery}`} onClear={() => setSearchQuery("")} />}
                            {selectedCategoryId && selectedCategoryId !== "all_categories" && (
                                <FilterBadge
                                    label={`Category: ${categories.find(c => c.id.toString() === selectedCategoryId)?.name}`}
                                    onClear={() => setSelectedCategoryId("")}
                                />
                            )}
                            {selectedTagId && (
                                <FilterBadge
                                    label={`Tag: ${tags.find(t => t.id.toString() === selectedTagId)?.name}`}
                                    onClear={() => setSelectedTagId("")}
                                />
                            )}
                            <Button variant="ghost" size="sm" onClick={clearFilters}>Clear all</Button>
                        </div>
                    )}
                </div>

                {/* Stats */}
                <div className="px-6 py-2 border-b text-sm text-muted-foreground flex justify-between items-center">
                    <span>{products?.data?.length || 0} products</span>
                    <span className='ml-auto'>{selectedProducts.length} selected</span>
                    {selectedProducts.length > 0 && (

                        <Button onClick={handleClearAll} variant={"ghost"} className='text-destructive' size={"icon"}><Trash className='text-desctructive' /></Button>
                    )}
                </div>

                {/* Products Area */}
                <ScrollArea className="flex-1">
                    {isLoading ? (
                        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-5 p-6">
                            {Array.from({ length: 12 }).map((_, i) => (
                                <Card key={i}>
                                    <CardContent className="p-4">
                                        <Skeleton className="aspect-square mb-4" />
                                        <Skeleton className="h-5 w-3/4 mb-2" />
                                        <Skeleton className="h-4 w-1/2" />
                                    </CardContent>
                                </Card>
                            ))}
                        </div>
                    ) : products?.data?.length ? (
                        <VirtualizedProductGrid
                            products={products.data}
                            selectedProductsMap={selectedProductsMap}
                            onProductSelect={handleProductSelect}
                            onQuantityChange={handleQuantityChange}
                            viewMode={viewMode}
                        />
                    ) : (
                        <div className="flex flex-col items-center justify-center py-20 text-center">
                            <Package className="h-16 w-16 text-muted-foreground mb-4" />
                            <h3 className="font-medium text-lg mb-1">No products found</h3>
                            <p className="text-muted-foreground">Try adjusting your filters</p>
                            <Button variant="outline" className="mt-6" onClick={clearFilters}>
                                Clear Filters
                            </Button>
                        </div>
                    )}
                </ScrollArea>

                <DialogFooter className="px-6 py-4 border-t">
                    <div className="flex-1 text-sm">
                        Total: <span className="font-bold">{formatCurrency(totalPrice)}</span>
                    </div>
                    <div className="flex gap-3">
                        <Button variant="outline" onClick={() => setOpen(false)}>
                            Cancel
                        </Button>
                        <Button onClick={handleConfirm} disabled={selectedProducts.length === 0}>
                            Confirm ({selectedProductsMap.size})
                        </Button>
                    </div>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
};

export default ProductSelectionModal;

// Helper components
const FilterBadge = ({ label, onClear }: { label: string; onClear: () => void }) => (
    <Badge variant="secondary" className="gap-1 pr-1">
        {label}
        <X className="h-3 w-3 cursor-pointer hover:text-destructive" onClick={onClear} />
    </Badge>
);

// Keep your existing helpers
const buildFilterParams = (filters: Record<string, any>): Record<string, string> => {
    const params: Record<string, string> = {};
    Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== '') {
            if (Array.isArray(value)) {
                value.forEach((item, index) => {
                    params[`filters[${key}][${index}]`] = item.toString();
                });
            } else {
                params[`filters[${key}]`] = value.toString();
            }
        }
    });
    return params;
};

const useDebounce = <T,>(value: T, delay: number): T => {
    const [debouncedValue, setDebouncedValue] = useState<T>(value);
    useEffect(() => {
        const timer = setTimeout(() => setDebouncedValue(value), delay);
        return () => clearTimeout(timer);
    }, [value, delay]);
    return debouncedValue;
};