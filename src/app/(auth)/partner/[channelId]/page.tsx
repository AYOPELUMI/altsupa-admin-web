"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useParams } from "next/navigation";
import { Check, Copy, Plus, QrCode as QrCodeIcon, RefreshCw, X } from "lucide-react";
import QRCode from "qrcode";
import toast from "react-hot-toast";
import { useAxios } from "@/hooks/useAxios";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { PartnerApiKey, PartnerCheckout, PartnerMember, PartnerSummary } from "./types";

const money = new Intl.NumberFormat("en-NG", { style: "currency", currency: "NGN" });

export default function PartnerDashboardPage() {
  const params = useParams<{ channelId: string }>();
  const channelId = Number(params.channelId);
  const api = useAxios();
  const [summary, setSummary] = useState<PartnerSummary>();
  const [checkouts, setCheckouts] = useState<PartnerCheckout[]>([]);
  const [loading, setLoading] = useState(true);
  const [members, setMembers] = useState<PartnerMember[]>([]);
  const [keys, setKeys] = useState<PartnerApiKey[]>([]);
  const [showCreate, setShowCreate] = useState(false);
  const [form, setForm] = useState({ partnerReference: "", customerEmail: "", name: "", quantity: 1, unitPrice: 0 });
  const [qr, setQr] = useState<{ image: string; number: string; url: string }>();

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [summaryResponse, checkoutResponse] = await Promise.all([
        api.get(`/partner/channels/${channelId}/summary`),
        api.get(`/partner/channels/${channelId}/checkouts`),
      ]);
      setSummary(summaryResponse.data.data);
      setCheckouts(checkoutResponse.data.data);
      const [memberResponse, keyResponse] = await Promise.allSettled([
        api.get(`/partner/channels/${channelId}/members`), api.get(`/partner/channels/${channelId}/api-keys`),
      ]);
      if (memberResponse.status === "fulfilled") setMembers(memberResponse.value.data.data);
      if (keyResponse.status === "fulfilled") setKeys(keyResponse.value.data.data);
    } finally { setLoading(false); }
  }, [api, channelId]);

  useEffect(() => { if (channelId) void load(); }, [channelId, load]);
  const total = useMemo(() => form.quantity * form.unitPrice, [form]);

  async function createInvoice() {
    const response = await api.post(`/partner/channels/${channelId}/checkouts`, {
      partnerReference: form.partnerReference || null, currency: "NGN",
      customerEmail: form.customerEmail || null, customerPhone: null,
      items: [{ reference: null, name: form.name, description: null, quantity: form.quantity, unitPrice: form.unitPrice }],
      totalAmount: total, expiresAt: null, redirectUrl: null, kind: "SHAREABLE_INVOICE", metadata: null,
    });
    toast.success(`Invoice ${response.data.data.checkoutNumber} created`);
    await showQr(response.data.data);
    setShowCreate(false); await load();
  }

  async function showQr(checkout: PartnerCheckout) {
    const image = await QRCode.toDataURL(checkout.checkoutUrl, { width: 360, margin: 2, errorCorrectionLevel: "M" });
    setQr({ image, number: checkout.checkoutNumber, url: checkout.checkoutUrl });
  }

  async function review(id: number, approve: boolean) {
    const reason = approve ? undefined : window.prompt("Reason for rejecting this order?");
    if (!approve && !reason) return;
    await api.post(`/partner/channels/${channelId}/checkouts/${id}/${approve ? "approve" : "reject"}`, { reason, notes: null });
    toast.success(approve ? "Order approved" : "Order rejected"); await load();
  }

  async function createKey() {
    const name = window.prompt("Name this API key", "Storefront integration"); if (!name) return;
    const response = await api.post(`/partner/channels/${channelId}/api-keys`, { name, environment: "LIVE", scopes: ["checkout:create", "checkout:read", "checkout:cancel"], expiresAt: null });
    window.prompt("Copy this secret now. It will not be displayed again.", response.data.data.secretKey);
    await load();
  }

  async function addMember() {
    const value = window.prompt("Existing AltSupa user ID"); const userId = Number(value); if (!userId) return;
    await api.post(`/partner/channels/${channelId}/members`, { userId, permissions: ["partner_checkout_read", "partner_checkout_create", "partner_order_approve", "partner_order_reject", "partner_facility_read"] });
    toast.success("Team member added"); await load();
  }

  return <main className="space-y-6 p-2 md:p-6">
    {qr && <div className="fixed inset-0 z-50 grid place-items-center bg-black/50 p-4" onClick={() => setQr(undefined)}><div className="w-full max-w-sm rounded-2xl bg-white p-6 text-center" onClick={e => e.stopPropagation()}><h2 className="text-lg font-bold">Scan to open invoice</h2><img src={qr.image} alt={`QR code for ${qr.number}`} className="mx-auto my-4 h-72 w-72"/><p className="font-mono text-sm">{qr.number}</p><Button className="mt-4 w-full" onClick={() => { void navigator.clipboard.writeText(qr.url); toast.success("Checkout URL copied"); }}>Copy checkout link</Button></div></div>}
    <div className="flex items-center justify-between">
      <div><h1 className="text-2xl font-bold">Partner commerce</h1><p className="text-sm text-gray-500">External checkouts, invoices and order approvals</p></div>
      <div className="flex gap-2"><Button variant="outline" onClick={() => void load()}><RefreshCw className="mr-2 h-4 w-4" />Refresh</Button><Button onClick={() => setShowCreate(v => !v)}><Plus className="mr-2 h-4 w-4" />Create invoice</Button></div>
    </div>

    <section className="grid gap-4 md:grid-cols-5">
      {[["Active checkouts", summary?.activeCheckouts ?? 0], ["Pending approvals", summary?.pendingOrderApprovals ?? 0],
        ["Facilities", summary?.facilityApplications ?? 0], ["Checkout value", money.format(summary?.checkoutValue ?? 0)],
        ["Approved value", money.format(summary?.approvedFacilityValue ?? 0)]].map(([label, value]) =>
        <Card key={String(label)}><CardHeader className="pb-2"><CardTitle className="text-sm text-gray-500">{label}</CardTitle></CardHeader><CardContent className="text-xl font-semibold">{value}</CardContent></Card>)}
    </section>

    {showCreate && <Card><CardHeader><CardTitle>Create a shareable invoice</CardTitle></CardHeader><CardContent className="grid gap-3 md:grid-cols-2">
      <Input placeholder="Partner order reference" value={form.partnerReference} onChange={e => setForm({...form, partnerReference:e.target.value})}/>
      <Input type="email" placeholder="Customer email (optional)" value={form.customerEmail} onChange={e => setForm({...form, customerEmail:e.target.value})}/>
      <Input placeholder="Item name" value={form.name} onChange={e => setForm({...form, name:e.target.value})}/>
      <div className="grid grid-cols-2 gap-2"><Input type="number" min={1} value={form.quantity} onChange={e => setForm({...form, quantity:Number(e.target.value)})}/><Input type="number" min={0} placeholder="Unit price" value={form.unitPrice || ""} onChange={e => setForm({...form, unitPrice:Number(e.target.value)})}/></div>
      <div className="md:col-span-2 flex items-center justify-between"><strong>Total: {money.format(total)}</strong><Button disabled={!form.name || total <= 0} onClick={() => void createInvoice()}>Generate invoice</Button></div>
    </CardContent></Card>}

    <Card><CardHeader><CardTitle>Recent checkouts and invoices</CardTitle></CardHeader><CardContent className="overflow-x-auto p-0">
      <table className="w-full text-sm"><thead className="border-y bg-gray-50 text-left"><tr><th className="p-3">Reference</th><th className="p-3">Customer</th><th className="p-3">Amount</th><th className="p-3">Status</th><th className="p-3">Created</th><th className="p-3">Actions</th></tr></thead>
        <tbody>{loading ? <tr><td className="p-6 text-center" colSpan={6}>Loading…</td></tr> : checkouts.map(item => <tr key={item.id} className="border-b">
          <td className="p-3"><div className="font-medium">{item.checkoutNumber}</div><div className="text-xs text-gray-500">{item.partnerReference}</div></td>
          <td className="p-3">{item.customerEmail || item.customerPhone || "Open invoice"}</td><td className="p-3">{money.format(item.purchaseAmount)}</td>
          <td className="p-3"><span className="rounded-full bg-gray-100 px-2 py-1 text-xs">{item.status.replaceAll("_", " ")}</span></td><td className="p-3">{new Date(item.createdAt).toLocaleDateString()}</td>
          <td className="p-3"><div className="flex gap-1"><Button size="sm" variant="outline" title="Copy checkout URL" onClick={() => { void navigator.clipboard.writeText(item.checkoutUrl); toast.success("Checkout URL copied"); }}><Copy className="h-4 w-4" /></Button>
            <Button size="sm" variant="outline" title="Show QR code" onClick={() => void showQr(item)}><QrCodeIcon className="h-4 w-4" /></Button>
            {item.status === "AWAITING_CHANNEL_APPROVAL" && <><Button size="sm" onClick={() => void review(item.id, true)}><Check className="h-4 w-4" /></Button><Button size="sm" variant="destructive" onClick={() => void review(item.id, false)}><X className="h-4 w-4" /></Button></>}</div></td>
        </tr>)}</tbody></table>
    </CardContent></Card>
    <section className="grid gap-4 lg:grid-cols-2">
      <Card><CardHeader className="flex-row items-center justify-between"><CardTitle>Team</CardTitle><Button size="sm" onClick={() => void addMember()}>Add member</Button></CardHeader><CardContent className="space-y-3">{members.length ? members.map(member => <div key={member.id} className="flex items-center justify-between border-b pb-3"><div><p className="font-medium">{member.userName}</p><p className="text-xs text-gray-500">{member.email}</p></div><span className="text-xs">{member.permissions.includes("partner_all") ? "Owner" : `${member.permissions.length} permissions`}</span></div>) : <p className="text-sm text-gray-500">Team management permission is required.</p>}</CardContent></Card>
      <Card><CardHeader className="flex-row items-center justify-between"><CardTitle>Developer API keys</CardTitle><Button size="sm" onClick={() => void createKey()}>Generate key</Button></CardHeader><CardContent className="space-y-3">{keys.length ? keys.map(key => <div key={key.id} className="flex items-center justify-between border-b pb-3"><div><p className="font-mono text-sm">{key.keyPrefix}…</p><p className="text-xs text-gray-500">{key.name} · {key.environment}</p></div><span className="text-xs">{key.revokedAt ? "Revoked" : "Active"}</span></div>) : <p className="text-sm text-gray-500">No API keys, or API-key management permission is required.</p>}</CardContent></Card>
    </section>
  </main>;
}
