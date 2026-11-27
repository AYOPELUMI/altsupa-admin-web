'use client';

import { useEffect, useState } from 'react';
import { Clock3, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { dateFormatter } from '@/lib/utils';
import { useCreditCheckExpirySetting, useUpdateCreditCheckExpirySetting } from '../api/credit-check-expiry';

export function CreditCheckExpiryForm() {
  const setting = useCreditCheckExpirySetting();
  const update = useUpdateCreditCheckExpirySetting();
  const [hours, setHours] = useState('168');

  useEffect(() => {
    if (setting.data) setHours(String(setting.data.unusedExpiryHours));
  }, [setting.data]);

  const value = Number(hours);
  const valid = Number.isInteger(value) && value >= 0 && value <= 8760;
  const duration = value === 0 ? 'Auto-expiry disabled' : value % 24 === 0 ? `${value} hours (${value / 24} ${value === 24 ? 'day' : 'days'})` : `${value} hours`;

  const save = async () => {
    if (!valid) return;
    if (value === 0 && !window.confirm('Disable automatic expiry? Completed unused credit checks will remain available until manually expired.')) return;
    try {
      await update.mutateAsync(value);
      toast.success('Credit-check expiry setting updated');
    } catch {
      // The Axios interceptor shows the backend error message.
    }
  };

  return <Card>
    <CardHeader>
      <CardTitle className="flex items-center gap-2"><Clock3 className="h-5 w-5" />Unused Credit-check Expiry</CardTitle>
      <CardDescription>Configure how long a completed assessment remains unused before automatic expiry.</CardDescription>
    </CardHeader>
    <CardContent className="space-y-4">
      {setting.isLoading ? <div className="flex items-center gap-2 text-sm"><Loader2 className="h-4 w-4 animate-spin" />Loading setting…</div> : <>
        <div className="space-y-2">
          <Label htmlFor="unused-expiry-hours">Expire unused credit checks after (hours)</Label>
          <Input id="unused-expiry-hours" type="number" min={0} max={8760} step={1} value={hours} onChange={(event) => setHours(event.target.value)} />
          {!valid && <p className="text-sm text-destructive">Enter a whole number from 0 to 8760 hours.</p>}
        </div>
        <div className="rounded-md border p-3 text-sm space-y-1">
          <p><span className="text-muted-foreground">Auto-expiry:</span> {value === 0 ? 'Disabled' : 'Enabled'}</p>
          <p><span className="text-muted-foreground">Unused duration:</span> {duration}</p>
          {setting.data?.updatedAt && <p><span className="text-muted-foreground">Last updated:</span> {dateFormatter(setting.data.updatedAt)}</p>}
        </div>
        <Button onClick={save} disabled={!valid || update.isPending || value === setting.data?.unusedExpiryHours}>{update.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}Save expiry setting</Button>
      </>}
    </CardContent>
  </Card>;
}
