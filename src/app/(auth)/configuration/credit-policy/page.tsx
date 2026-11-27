'use client';

import { useEffect, useMemo, useState } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import toast from 'react-hot-toast';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useGetAllChannelsApi } from '@/app/(auth)/channels/api/get-all-channels';
import { useGetAllCreditPoliciesApi } from './api/get-all-credit-policies';
import { useGetCreditPolicyApi } from './api/get-credit-policy';
import { useCreateCreditPolicyApi } from './api/create-credit-policy';
import { useUpdateCreditPolicyApi } from './api/update-credit-policy';
import { useSetDefaultCreditPolicyApi } from './api/set-default-credit-policy';
import { useDeleteCreditPolicyApi } from './api/delete-credit-policy';
import {
  DEFAULT_CREDIT_POLICY_RULES,
  type AffordabilityAction,
  type CreditPolicyConfiguration,
  type CreditPolicyPayload,
  type CreditPolicyRules,
} from './api/types';

type FormState = {
  name: string;
  isDefault: boolean;
  isActive: boolean;
  channelId: number | null;
  policy: CreditPolicyRules;
};

const toNumber = (value: string, fallback = 0): number => {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
};

const makeInitialForm = (channelId?: number | null): FormState => ({
  name: '',
  isDefault: false,
  isActive: true,
  channelId: channelId ?? null,
  policy: { ...DEFAULT_CREDIT_POLICY_RULES },
});

const fromPolicy = (policy: CreditPolicyConfiguration): FormState => ({
  name: policy.name,
  isDefault: policy.isDefault,
  isActive: policy.isActive,
  channelId: policy.channelId ?? policy.productId ?? null,
  policy: { ...policy.policy },
});

export default function CreditPolicyPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const selectedChannelId = searchParams.get('channelId');

  const [search, setSearch] = useState('');
  const [form, setForm] = useState<FormState>(makeInitialForm());
  const [editingPolicyId, setEditingPolicyId] = useState<number | null>(null);

  const { data: channelsData, isLoading: channelsLoading } = useGetAllChannelsApi({
    page: 1,
    pageSize: 100,
    paginate: true,
    search,
  });

  const {
    data: allPoliciesData,
    isLoading: policiesLoading,
    refetch: refetchPolicies,
  } = useGetAllCreditPoliciesApi();

  const allPolicies = allPoliciesData?.data ?? [];
  const channels = channelsData?.data ?? [];

  const selectedChannelNumericId = useMemo(() => {
    if (!selectedChannelId) return null;
    const parsed = Number(selectedChannelId);
    return Number.isFinite(parsed) ? parsed : null;
  }, [selectedChannelId]);

  const selectedChannel = useMemo(
    () => channels.find((channel) => Number(channel.id) === selectedChannelNumericId),
    [channels, selectedChannelNumericId]
  );

  const selectedChannelPolicy = useMemo(() => {
    if (!selectedChannelNumericId) return null;
    const policies = allPolicies.filter(
      (policy) => (policy.channelId ?? policy.productId ?? null) === selectedChannelNumericId
    );
    return policies.find((policy) => policy.isActive) ?? policies[0] ?? null;
  }, [allPolicies, selectedChannelNumericId]);

  const defaultPolicy = useMemo(
    () => allPolicies.find((policy) => policy.isDefault) ?? null,
    [allPolicies]
  );

  useEffect(() => {
    if (!selectedChannelNumericId) {
      setEditingPolicyId(null);
      setForm(makeInitialForm());
      return;
    }

    if (selectedChannelPolicy) {
      setEditingPolicyId(selectedChannelPolicy.id);
      return;
    }
    setEditingPolicyId(null);
    setForm(makeInitialForm(selectedChannelNumericId));
  }, [selectedChannelNumericId, selectedChannelPolicy]);

  const { data: policyDetailData, isLoading: policyDetailLoading, refetch: refetchPolicyDetail } = useGetCreditPolicyApi(
    editingPolicyId ?? undefined,
    { enabled: !!selectedChannelNumericId && !!editingPolicyId }
  );

  useEffect(() => {
    if (!policyDetailData?.data) return;
    setForm(fromPolicy(policyDetailData.data));
  }, [policyDetailData]);

  const createPolicy = useCreateCreditPolicyApi();
  const updatePolicy = useUpdateCreditPolicyApi();
  const setDefaultPolicy = useSetDefaultCreditPolicyApi();
  const deletePolicy = useDeleteCreditPolicyApi();

  const isBusy =
    createPolicy.isPending ||
    updatePolicy.isPending ||
    setDefaultPolicy.isPending ||
    deletePolicy.isPending;

  const onSelectChannel = (value: string) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set('channelId', value);
    router.replace(`${pathname}?${params.toString()}`);
  };

  const setPolicyField = <K extends keyof CreditPolicyRules>(key: K, value: CreditPolicyRules[K]) => {
    setForm((prev) => ({
      ...prev,
      policy: {
        ...prev.policy,
        [key]: value,
      },
    }));
  };

  const savePolicy = async () => {
    if (!form.name.trim()) {
      toast.error('Policy name is required.');
      return;
    }

    if (!selectedChannelNumericId) {
      toast.error('Select a channel first.');
      return;
    }

    const payload: CreditPolicyPayload = {
      name: form.name.trim(),
      channelId: selectedChannelNumericId,
      productId: null,
      isDefault: form.isDefault,
      isActive: form.isActive,
      policy: {
        ...form.policy,
        metadata: null,
      },
    };

    try {
      if (editingPolicyId) {
        await updatePolicy.mutateAsync({ id: editingPolicyId, payload });
        toast.success('Credit policy updated successfully.');
      } else {
        const response = await createPolicy.mutateAsync(payload);
        toast.success('Credit policy created successfully.');
        if (response?.data?.id) {
          setEditingPolicyId(response.data.id);
        }
      }

      await refetchPolicies();
      if (editingPolicyId) {
        await refetchPolicyDetail();
      }
    } catch {
      // interceptor handles errors
    }
  };

  const setAsDefault = async () => {
    if (!editingPolicyId) return;
    try {
      await setDefaultPolicy.mutateAsync(editingPolicyId);
      toast.success('Policy set as default successfully.');
      await refetchPolicies();
      await refetchPolicyDetail();
    } catch {
      // interceptor handles errors
    }
  };

  const removePolicy = async () => {
    if (!editingPolicyId || !policyDetailData?.data) return;
    if (policyDetailData.data.isSystemGenerated) {
      toast.error('System generated policies cannot be deleted.');
      return;
    }

    if (!window.confirm('Delete this policy configuration?')) return;

    try {
      await deletePolicy.mutateAsync(editingPolicyId);
      toast.success('Credit policy deleted successfully.');
      setEditingPolicyId(null);
      setForm(makeInitialForm(selectedChannelNumericId));
      await refetchPolicies();
    } catch {
      // interceptor handles errors
    }
  };

  const selectedOrDefaultLabel = selectedChannel
    ? `${selectedChannel.name} (ID: ${selectedChannel.id})`
    : 'Select a channel';

  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Credit Policy Configuration</h1>
          <p className="text-gray-600">Configure underwriting policy per channel.</p>
        </div>
        {selectedChannelNumericId && (
          <div className="flex items-center gap-2">
            {policyDetailData?.data?.isDefault && <Badge>Default</Badge>}
            {policyDetailData?.data?.isSystemGenerated && <Badge variant="outline">System</Badge>}
            <Badge variant={policyDetailData?.data?.isActive ? 'default' : 'outline'}>
              {policyDetailData?.data?.isActive ? 'Active' : 'Inactive'}
            </Badge>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="space-y-4 lg:col-span-1">
          <div className="border border-gray-200 rounded-lg p-4 space-y-3 bg-white">
            <Label htmlFor="search-channel">Search Channel</Label>
            <Input
              id="search-channel"
              placeholder="Search channel name"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />

            <Label>Channel</Label>
            <Select
              value={selectedChannelNumericId ? String(selectedChannelNumericId) : ''}
              onValueChange={onSelectChannel}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select a channel" />
              </SelectTrigger>
              <SelectContent>
                {channels.map((channel) => (
                  <SelectItem key={channel.id} value={String(channel.id)}>
                    {channel.name} (#{channel.id})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {channelsLoading && <p className="text-xs text-gray-500">Loading channels...</p>}
          </div>

          {selectedChannelNumericId && (
            <div className="border border-gray-200 rounded-lg p-4 bg-white space-y-2">
              <p className="font-semibold text-sm">Resolved Channel Policy</p>
              <p className="text-sm text-gray-700">{selectedOrDefaultLabel}</p>
              <p className="text-xs text-gray-600">
                {selectedChannelPolicy
                  ? `Using channel policy: ${selectedChannelPolicy.name}`
                  : `No channel policy yet. Fallback default: ${defaultPolicy?.name ?? 'None'}`}
              </p>
            </div>
          )}
        </div>

        <div className="lg:col-span-2 border border-gray-200 rounded-lg p-5 bg-white space-y-6">
          {!selectedChannelNumericId ? (
            <div className="rounded-lg border border-dashed border-gray-300 bg-gray-50 p-6">
              <p className="font-semibold text-gray-900">Select a channel to configure its credit policy.</p>
              <p className="mt-1 text-sm text-gray-600">
                The policy form and policy detail endpoint stay disabled until a channel is selected.
              </p>
            </div>
          ) : (policiesLoading || (editingPolicyId && policyDetailLoading)) ? (
            <p className="text-sm text-gray-500">Loading policy...</p>
          ) : (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Field label="Policy Name">
                  <Input
                    value={form.name}
                    placeholder="e.g. AltMobile Product Policy"
                    onChange={(event) => setForm((prev) => ({ ...prev, name: event.target.value }))}
                  />
                </Field>

                <Field label="Channel">
                  <div className="h-9 rounded-md border border-input px-3 flex items-center text-sm">
                    {selectedChannel ? `${selectedChannel.name} (#${selectedChannel.id})` : 'No channel selected'}
                  </div>
                </Field>
              </div>

              <Section title="Gate Switches">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <SwitchField
                    label="Require Credit History"
                    checked={form.policy.requireCreditHistory}
                    onCheckedChange={(checked) => setPolicyField('requireCreditHistory', checked)}
                  />
                  <SwitchField
                    label="Require Salary"
                    checked={form.policy.requireSalary}
                    onCheckedChange={(checked) => setPolicyField('requireSalary', checked)}
                  />
                  <SwitchField
                    label="Block Gambling"
                    checked={form.policy.blockGambling}
                    onCheckedChange={(checked) => setPolicyField('blockGambling', checked)}
                  />
                  <SwitchField
                    label="Block Account Sweep"
                    checked={form.policy.blockAccountSweep}
                    onCheckedChange={(checked) => setPolicyField('blockAccountSweep', checked)}
                  />
                  <SwitchField
                    label="Require Affordability Success"
                    checked={form.policy.requireAffordabilitySuccess}
                    onCheckedChange={(checked) => setPolicyField('requireAffordabilitySuccess', checked)}
                  />
                  <SwitchField
                    label="Cap Eligible By Affordability"
                    checked={form.policy.capEligibleAmountByAffordability}
                    onCheckedChange={(checked) => setPolicyField('capEligibleAmountByAffordability', checked)}
                  />
                </div>
              </Section>

              <Section title="Thresholds and Ratios">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <NumberField label="Salary Limit Ratio" value={form.policy.salaryLimitRatio} onChange={(v) => setPolicyField('salaryLimitRatio', v)} />
                  <NumberField label="Cashflow Limit Ratio" value={form.policy.cashflowLimitRatio} onChange={(v) => setPolicyField('cashflowLimitRatio', v)} />
                  <NumberField label="Min Salary Payments" value={form.policy.minSalaryPayments} onChange={(v) => setPolicyField('minSalaryPayments', v)} />
                  <NumberField label="Minimum Credit Score" value={form.policy.minimumCreditScore} onChange={(v) => setPolicyField('minimumCreditScore', v)} />
                  <NumberField label="Minimum Credit Limit" value={form.policy.minimumCreditLimit} onChange={(v) => setPolicyField('minimumCreditLimit', v)} />
                  <NumberField label="Maximum Credit Limit" value={form.policy.maximumCreditLimit} onChange={(v) => setPolicyField('maximumCreditLimit', v)} />
                  <NumberField label="Expense/Inflow Penalty Threshold" value={form.policy.expenseOverInflowPenaltyThreshold} onChange={(v) => setPolicyField('expenseOverInflowPenaltyThreshold', v)} />
                  <NumberField label="Expense/Inflow Penalty" value={form.policy.expenseOverInflowPenalty} onChange={(v) => setPolicyField('expenseOverInflowPenalty', v)} />
                  <NumberField label="Max Expense Over Inflow Ratio" value={form.policy.maxExpenseOverInflowRatio} onChange={(v) => setPolicyField('maxExpenseOverInflowRatio', v)} />
                  <NumberField label="Max Gambling Rate" value={form.policy.maxGamblingRate} onChange={(v) => setPolicyField('maxGamblingRate', v)} />
                  <NumberField label="Max Betting Transactions" value={form.policy.maxBettingTransactions} onChange={(v) => setPolicyField('maxBettingTransactions', v)} />
                  <NumberField label="Min Account Activity" value={form.policy.minAccountActivity} onChange={(v) => setPolicyField('minAccountActivity', v)} />
                  <NumberField label="Max Inflow Irregularity" value={form.policy.maxInflowIrregularity} onChange={(v) => setPolicyField('maxInflowIrregularity', v)} />
                  <NumberField label="Inflow Irregularity Penalty" value={form.policy.inflowIrregularityPenalty} onChange={(v) => setPolicyField('inflowIrregularityPenalty', v)} />
                  <NumberField label="Max Loan To Inflow Rate" value={form.policy.maxLoanToInflowRate} onChange={(v) => setPolicyField('maxLoanToInflowRate', v)} />
                  <NumberField label="Repayment Bonus Factor" value={form.policy.repaymentBonusFactor} onChange={(v) => setPolicyField('repaymentBonusFactor', v)} />
                  <NumberField label="Min Affordability Amount" value={form.policy.minAffordabilityAmount} onChange={(v) => setPolicyField('minAffordabilityAmount', v)} />
                  <NumberField label="Min Affordability Coverage Ratio" value={form.policy.minAffordabilityCoverageRatio} onChange={(v) => setPolicyField('minAffordabilityCoverageRatio', v)} />
                  <NumberField label="Affordability Cap Ratio" value={form.policy.affordabilityCapRatio} onChange={(v) => setPolicyField('affordabilityCapRatio', v)} />
                </div>
              </Section>

              <Section title="Affordability Actions">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Field label="Affordability Unavailable Action">
                    <Select
                      value={form.policy.affordabilityUnavailableAction}
                      onValueChange={(value) => setPolicyField('affordabilityUnavailableAction', value as AffordabilityAction)}
                    >
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="minimum">minimum</SelectItem>
                        <SelectItem value="decline">decline</SelectItem>
                      </SelectContent>
                    </Select>
                  </Field>
                  <Field label="Affordability Failure Action">
                    <Select
                      value={form.policy.affordabilityFailureAction}
                      onValueChange={(value) => setPolicyField('affordabilityFailureAction', value as AffordabilityAction)}
                    >
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="minimum">minimum</SelectItem>
                        <SelectItem value="decline">decline</SelectItem>
                      </SelectContent>
                    </Select>
                  </Field>
                </div>
              </Section>

              <Section title="Status">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <SwitchField
                    label="Active"
                    checked={form.isActive}
                    onCheckedChange={(checked) => setForm((prev) => ({ ...prev, isActive: checked }))}
                  />
                  <SwitchField
                    label="Default"
                    checked={form.isDefault}
                    onCheckedChange={(checked) => setForm((prev) => ({ ...prev, isDefault: checked }))}
                  />
                </div>
              </Section>

              <div className="flex flex-wrap gap-2 pt-2">
                <Button onClick={savePolicy} disabled={isBusy || !selectedChannelNumericId}>
                  {editingPolicyId ? 'Update Policy' : 'Create Policy'}
                </Button>
                {editingPolicyId && !form.isDefault && (
                  <Button variant="outline" onClick={setAsDefault} disabled={isBusy}>
                    Set As Default
                  </Button>
                )}
                {editingPolicyId && !policyDetailData?.data?.isSystemGenerated && (
                  <Button variant="destructive" onClick={removePolicy} disabled={isBusy}>
                    Delete Policy
                  </Button>
                )}
                {editingPolicyId && policyDetailData?.data?.isSystemGenerated && (
                  <p className="text-xs text-gray-500 self-center">
                    System generated policy cannot be deleted. Set Active to false to deactivate.
                  </p>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="space-y-3">
      <h2 className="text-sm font-semibold text-gray-900">{title}</h2>
      {children}
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="space-y-2">
      <Label>{label}</Label>
      {children}
    </div>
  );
}

function NumberField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: number;
  onChange: (value: number) => void;
}) {
  return (
    <Field label={label}>
      <Input type="number" value={value} onChange={(event) => onChange(toNumber(event.target.value))} />
    </Field>
  );
}

function SwitchField({
  label,
  checked,
  onCheckedChange,
}: {
  label: string;
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
}) {
  return (
    <div className="flex items-center justify-between rounded-md border border-gray-200 px-3 py-2">
      <Label>{label}</Label>
      <Switch checked={checked} onCheckedChange={onCheckedChange} />
    </div>
  );
}
