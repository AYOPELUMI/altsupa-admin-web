'use client';

import { useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { formatCurrency } from '@/lib/utils';
import { useAdminEquityContribution, useUpdateAdminEquityContribution } from '../api/equity-contribution';

interface Props {
  userId: string | number;
  applicationId: string | number;
  isDraft: boolean;
}

export function AssistedEquityEditor({ userId, applicationId, isDraft }: Props) {
  const rangeQuery = useAdminEquityContribution(userId, applicationId, isDraft);
  const update = useUpdateAdminEquityContribution();
  const [amount, setAmount] = useState('');
  const range = rangeQuery.data;

  useEffect(() => {
    if (range) setAmount(String(range.totalEquityContribution));
  }, [range]);

  if (!isDraft) return null;
  if (rangeQuery.isLoading) return <Card><CardContent className="flex items-center gap-2 py-6"><Loader2 className="h-4 w-4 animate-spin" />Loading permitted equity range…</CardContent></Card>;
  if (rangeQuery.isError || !range) return <Card><CardContent className="py-6 text-sm text-destructive">Unable to load the permitted equity contribution range.</CardContent></Card>;

  const numericAmount = Number(amount);
  const isValid = Number.isFinite(numericAmount) && numericAmount >= range.minimumRequiredContribution && numericAmount <= range.maximumEquityContribution && numericAmount >= range.totalEquityContribution;

  const save = async (total: number) => {
    try {
      const updated = await update.mutateAsync({ userId, applicationId, totalEquityContribution: total });
      rangeQuery.refetch();
      setAmount(String(updated.totalEquityContribution));
      toast.success(updated.isOutrightPurchase ? 'Outright purchase selected' : 'Equity contribution updated');
    } catch {
      // The shared Axios interceptor displays the API's validation message.
    }
  };

  return <Card>
    <CardHeader><CardTitle className="text-lg">Change Customer Equity</CardTitle><CardDescription>Equity can only increase while this application is a draft.</CardDescription></CardHeader>
    <CardContent className="space-y-4">
      <div className="grid grid-cols-2 gap-3 text-sm">
        <div><span className="text-muted-foreground">Minimum</span><p className="font-semibold">{formatCurrency(range.minimumRequiredContribution)}</p></div>
        <div><span className="text-muted-foreground">Maximum</span><p className="font-semibold">{formatCurrency(range.maximumEquityContribution)}</p></div>
      </div>
      <div className="space-y-2"><Label htmlFor="equity-amount">New total contribution</Label><Input id="equity-amount" type="number" min={Math.max(range.minimumRequiredContribution, range.totalEquityContribution)} max={range.maximumEquityContribution} value={amount} onChange={(event) => setAmount(event.target.value)} /></div>
      <div className="flex flex-wrap gap-2">
        <Button type="button" disabled={!isValid || update.isPending || numericAmount === range.totalEquityContribution} onClick={() => save(numericAmount)}>{update.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}Update total equity</Button>
        {range.allowFullEquityContribution && !range.isOutrightPurchase && <Button type="button" variant="outline" disabled={update.isPending} onClick={() => save(range.maximumEquityContribution)}>Pay outright ({formatCurrency(range.maximumEquityContribution)})</Button>}
      </div>
      {range.isOutrightPurchase && <p className="text-sm font-medium text-green-700">Outright purchase selected. No repayment account, repayment schedule, or disbursement is required.</p>}
      <p className="text-xs text-muted-foreground">Non-equity purchase charges may still remain payable.</p>
    </CardContent>
  </Card>;
}
