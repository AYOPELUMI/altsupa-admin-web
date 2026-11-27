'use client';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ShoppingCart, Package } from 'lucide-react';
import { formatCurrency } from '@/lib/utils';
import { CartResponse } from '../../self-request/api/get-user-cart';

interface CartProduct {
    id: number;
    name: string;
    price: number;
    quantity?: number;
    [key: string]: unknown;
}

interface CartChannel {
    channelId: number;
    channelName: string;
    channelImage?: string;
    products: CartProduct[];
    quantity: number;
    subTotal: number;
}

interface CartData {
    userId: number;
    channels: CartChannel[];
    totalQuantity: number;
    totalPrice: number;
    createdAt: string;
    updatedAt: string;
}

interface CartTabProps {
    cartData: CartResponse;
    isLoading: boolean;
}

const CartTab = ({ cartData, isLoading }: CartTabProps) => {
    if (isLoading) {
        return (
            <Card>
                <CardHeader>
                    <CardTitle>Active Cart</CardTitle>
                    <CardDescription>Loading cart information...</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    {[1, 2].map((i) => (
                        <div key={i} className="h-20 bg-slate-100 animate-pulse rounded-lg" />
                    ))}
                </CardContent>
            </Card>
        );
    }

    const channels = cartData?.channels ?? [];

    return (
        <div className="space-y-4">
            {/* Summary */}
            <Card>
                <CardHeader className="pb-3">
                    <div className="flex items-center justify-between">
                        <div>
                            <CardTitle className="text-xl flex items-center gap-2">
                                <ShoppingCart className="h-5 w-5" />
                                Active Cart
                            </CardTitle>
                            <CardDescription>
                                {cartData.totalQuantity} item{cartData?.totalQuantity !== 1 ? 's' : ''} across {channels.length} channel{channels.length !== 1 ? 's' : ''}
                            </CardDescription>
                        </div>
                        <div className="text-right">
                            <p className="text-sm text-muted-foreground">Total</p>
                            <p className="text-2xl font-bold">{formatCurrency(cartData.totalPrice)}</p>
                        </div>
                    </div>
                </CardHeader>
            </Card>

            {/* Channels */}
            {channels.map((channel) => (
                <Card key={channel.channelId}>
                    <CardHeader className="pb-3">
                        <div className="flex items-center justify-between">
                            <CardTitle className="text-base">{channel.channelName}</CardTitle>
                            <div className="flex items-center gap-2">
                                <Badge variant="secondary">{channel.quantity} item{channel.quantity !== 1 ? 's' : ''}</Badge>
                                <span className="font-semibold">{formatCurrency(channel.subTotal)}</span>
                            </div>
                        </div>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-3">
                            {(channel.products ?? []).map((product) => (
                                <div
                                    key={product.id}
                                    className="flex items-center justify-between p-3 bg-slate-50 rounded-lg"
                                >
                                    <div className="flex items-center gap-3">
                                        <div className="p-2 bg-white rounded-md border">
                                            <Package className="h-4 w-4 text-muted-foreground" />
                                        </div>
                                        <div>
                                            <p className="font-medium text-sm">{product.name}</p>
                                            <p className="text-xs text-muted-foreground">{formatCurrency(product.price)} each</p>
                                        </div>
                                    </div>
                                    <div className="text-right">
                                        <Badge variant="outline">x{product.quantity ?? 1}</Badge>
                                        <p className="text-sm font-semibold mt-1">
                                            {formatCurrency(product.price * (product.quantity ?? 1))}
                                        </p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </CardContent>
                </Card>
            ))}
        </div>
    );
};

export default CartTab;
