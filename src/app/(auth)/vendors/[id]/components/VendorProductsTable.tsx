"use client"

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { Package, Search, ChevronLeft, ChevronRight, Star } from "lucide-react";
import { useGetVendorProductsApi } from "../../api/get-vendor-products";
import { formatCurrency } from "@/lib/utils";

interface Props {
    vendorId: number;
}

const STATUS_STYLES: Record<string, string> = {
    APPROVED: "bg-green-500/10 text-green-600 border-green-500/20",
    ACTIVE: "bg-green-500/10 text-green-600 border-green-500/20",
    REJECTED: "bg-destructive/10 text-destructive border-destructive/20",
    DRAFTED: "bg-yellow-500/10 text-yellow-600 border-yellow-500/20",
    PENDING: "bg-blue-500/10 text-blue-600 border-blue-500/20",
};

export function VendorProductsTable({ vendorId }: Props) {
    const router = useRouter();
    const [page, setPage] = useState(1);
    const [search, setSearch] = useState("");
    const pageSize = 10;

    const { data, isLoading } = useGetVendorProductsApi(
        { vendorId, page, pageSize, search: search || undefined },
        { enabled: !!vendorId }
    );

    const products = data?.data || [];
    const pagination = data?.pagination;
    const totalPages = pagination?.totalPages ?? 1;

    return (
        <Card>
            <CardHeader>
                <div className="flex items-center justify-between flex-wrap gap-3">
                    <CardTitle className="text-base flex items-center gap-2">
                        <Package className="h-4 w-4" />
                        Products
                        {pagination?.totalCount !== undefined && (
                            <span className="ml-1 px-2 py-0.5 text-xs bg-muted rounded-full font-normal">
                                {pagination.totalCount}
                            </span>
                        )}
                    </CardTitle>
                    <div className="relative w-64">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input
                            placeholder="Search products..."
                            value={search}
                            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
                            className="pl-9"
                        />
                    </div>
                </div>
            </CardHeader>
            <CardContent className="p-0">
                {isLoading ? (
                    <div className="flex items-center justify-center py-12">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
                    </div>
                ) : products.length === 0 ? (
                    <div className="text-center py-12 text-muted-foreground">
                        No products found for this vendor
                    </div>
                ) : (
                    <>
                        <div className="rounded-b-lg overflow-hidden">
                            <Table>
                                <TableHeader>
                                    <TableRow className="bg-muted/50">
                                        <TableHead className="font-semibold">Name</TableHead>
                                        <TableHead className="font-semibold">Category</TableHead>
                                        <TableHead className="font-semibold">Price</TableHead>
                                        <TableHead className="font-semibold">Stock</TableHead>
                                        <TableHead className="font-semibold">Status</TableHead>
                                        <TableHead className="font-semibold">Featured</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {products.map((product, index) => (
                                        <TableRow
                                            key={product.id ?? index}
                                            className="hover:bg-muted/30 transition-colors cursor-pointer"
                                            onClick={() => router.push(`/products/${product.id}`)}
                                        >
                                            <TableCell>
                                                <div className="flex items-center gap-2">
                                                    {product.filePaths?.[0] ? (
                                                        <img
                                                            src={product.filePaths[0]}
                                                            alt={product.name as string}
                                                            className="h-8 w-8 rounded object-cover border"
                                                        />
                                                    ) : (
                                                        <div className="h-8 w-8 rounded bg-muted flex items-center justify-center border">
                                                            <Package className="h-4 w-4 text-muted-foreground" />
                                                        </div>
                                                    )}
                                                    <span className="font-medium">{product.name as string}</span>
                                                </div>
                                            </TableCell>
                                            <TableCell>
                                                <span className="text-muted-foreground">
                                                    {(product.category as any)?.name ?? "—"}
                                                </span>
                                            </TableCell>
                                            <TableCell>
                                                <span className="font-mono font-medium">
                                                    {formatCurrency(product.price as number)}
                                                </span>
                                            </TableCell>
                                            <TableCell>
                                                <span className="font-mono">{product.stock as number}</span>
                                            </TableCell>
                                            <TableCell>
                                                <Badge
                                                    className={STATUS_STYLES[product.status as string] ?? ""}
                                                    variant="outline"
                                                >
                                                    {product.status as string}
                                                </Badge>
                                            </TableCell>
                                            <TableCell>
                                                {product.isFeatured ? (
                                                    <Badge className="bg-yellow-500/10 text-yellow-600 border-yellow-500/20">
                                                        <Star className="h-3 w-3 mr-1" />
                                                        Featured
                                                    </Badge>
                                                ) : (
                                                    <span className="text-muted-foreground text-sm">—</span>
                                                )}
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </div>

                        {/* Pagination */}
                        {totalPages > 1 && (
                            <div className="flex items-center justify-between px-4 py-3 border-t">
                                <p className="text-sm text-muted-foreground">
                                    Page {page} of {totalPages}
                                    {pagination?.totalCount !== undefined && ` · ${pagination.totalCount} total`}
                                </p>
                                <div className="flex items-center gap-2">
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        onClick={() => setPage((p) => p - 1)}
                                        disabled={!pagination?.hasPrevious}
                                    >
                                        <ChevronLeft className="h-4 w-4" />
                                    </Button>
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        onClick={() => setPage((p) => p + 1)}
                                        disabled={!pagination?.hasNext}
                                    >
                                        <ChevronRight className="h-4 w-4" />
                                    </Button>
                                </div>
                            </div>
                        )}
                    </>
                )}
            </CardContent>
        </Card>
    );
}
