'use client';

import { useRouter } from 'next/navigation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { formatCurrency, dateFormatter } from '@/lib/utils';
import { LoanApplication } from '../api/get-all-loan-applications';

interface ItemsTabProps {
    loanRequest: LoanApplication;
}

export default function ItemsTab({ loanRequest }: ItemsTabProps) {
    const router = useRouter();

    const calculateTotalItemsPrice = () => {
        if (!loanRequest.loanApplicationItems || loanRequest.loanApplicationItems.length === 0) {
            return 0;
        }
        return loanRequest.loanApplicationItems.reduce((total, item) => total + item.totalPrice, 0);
    };

    const totalItemsPrice = calculateTotalItemsPrice();

    return (
        <Card>
            <CardHeader>
                <CardTitle>Facility Application Items</CardTitle>
                <CardDescription>
                    Total Items Value: {formatCurrency(totalItemsPrice)}
                </CardDescription>
            </CardHeader>
            <CardContent>
                {loanRequest.loanApplicationItems && loanRequest.loanApplicationItems.length > 0 ? (
                    <div className="space-y-4">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Product</TableHead>
                                    <TableHead>Quantity</TableHead>
                                    <TableHead>Unit Price</TableHead>
                                    <TableHead>Total Price</TableHead>
                                    <TableHead>Created</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {loanRequest.loanApplicationItems.map((item) => (
                                    <TableRow key={item.id}>
                                        <TableCell className='cursor-pointer' onClick={() => {
                                            router.push(`/products/${item.productId}`)
                                        }}>
                                            <div className="font-medium">{item.productName}</div>
                                            <div className="text-sm text-gray-600">Product ID: {item.productId}</div>
                                        </TableCell>
                                        <TableCell>{item.quantity}</TableCell>
                                        <TableCell>{formatCurrency(item.unitPrice)}</TableCell>
                                        <TableCell className="font-medium">{formatCurrency(item.totalPrice)}</TableCell>
                                        <TableCell>
                                            {item.createdAt ? dateFormatter(item.createdAt) : 'N/A'}
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                        <div className="flex justify-between items-center pt-4 border-t">
                            <div className="text-sm text-gray-600">
                                {loanRequest.loanApplicationItems.length} item(s)
                            </div>
                            <div className="text-lg font-bold">
                                Total: {formatCurrency(totalItemsPrice)}
                            </div>
                        </div>
                    </div>
                ) : (
                    <div className="text-center py-8 text-gray-500">
                        No items added to this application
                    </div>
                )}
            </CardContent>
        </Card>
    );
}