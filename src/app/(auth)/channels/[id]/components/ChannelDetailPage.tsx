
"use client";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ChannelHeader } from "./ChannelHeader";
import { ConfigurationCards } from "./ConfigurationCards";
import { TenorRulesTable } from "./TenorRulesTable";
import { MarkupRatesTable } from "./MarkupRatesTable";
import { RequirementsTable } from "./RequirementsTable";
import { CategoriesSection } from "./CategoriesSection";
import { Clock, Percent, ClipboardList, UserRoundCheck } from "lucide-react";
import { ChannelType } from "../../api/get-all-channels";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { ChannelOwnerSelect } from "../../components/ChannelOwnerSelect";
import { useAssignChannelOwnerApi, useGetChannelOwnerApi } from "../../api/channel-owner";

interface ChannelDetailPageProps {
  channel: ChannelType;
}

export function ChannelDetailPage({ channel }: ChannelDetailPageProps) {
  const [ownerUserId, setOwnerUserId] = useState("");
  const channelOwner = useGetChannelOwnerApi(channel.id.toString());
  const assignChannelOwner = useAssignChannelOwnerApi();

  useEffect(() => {
    setOwnerUserId(channelOwner.data?.userId.toString() ?? "");
  }, [channelOwner.data]);

  async function assignPartnerOwner() {
    const userId = Number(ownerUserId);
    if (!userId) return toast.error("Select a channel owner");
    try {
      const owner = await assignChannelOwner.mutateAsync({ channelId: channel.id, userId });
      toast.success(`${owner.userName} can now access the Partner portal`);
    } catch {
      toast.error("Failed to assign channel owner");
    }
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Main Content */}
      <main className="container max-w-7xl mx-auto px-4 py-6 space-y-6">
        {/* Header Section */}
        <ChannelHeader channel={channel} />

        {/* Configuration Stats */}
        <ConfigurationCards configuration={channel.configuration} />

        {channel.isExternalCheckoutEnabled && <Card>
          <CardHeader><CardTitle className="flex items-center gap-2"><UserRoundCheck className="h-5 w-5 text-emerald-700"/>Partner portal owner</CardTitle></CardHeader>
          <CardContent>
            <p className="mb-4 text-sm text-muted-foreground">The assigned owner receives access to invoices, widget keys, team management and approvals.</p>
            <div className="max-w-xl space-y-4">
              <ChannelOwnerSelect
                value={ownerUserId}
                onChange={setOwnerUserId}
                initialOwner={channelOwner.data}
                disabled={channelOwner.isLoading || assignChannelOwner.isPending}
              />
              <Button disabled={assignChannelOwner.isPending || !ownerUserId} onClick={() => void assignPartnerOwner()}>
                {assignChannelOwner.isPending ? "Saving…" : channelOwner.data ? "Update owner" : "Assign owner"}
              </Button>
            </div>
          </CardContent>
        </Card>}

        {/* Categories */}
        <CategoriesSection
          tagCategories={channel.tagCategories}
          productCategories={channel.productCategories}
        />

        {/* Tabbed Rules & Fees Section */}
        <div className="animate-slide-up" style={{ animationDelay: "0.3s" }}>
          <Tabs defaultValue="tenor" className="w-full">
            <TabsList className="w-full justify-start bg-muted/50 p-1 h-auto flex-wrap gap-1">
              <TabsTrigger
                value="tenor"
                className="data-[state=active]:bg-card data-[state=active]:shadow-sm px-4 py-2"
              >
                <Clock className="w-4 h-4 mr-2" />
                Tenor Rules
                <span className="ml-2 px-1.5 py-0.5 text-xs bg-muted rounded-full">
                  {channel.tenorRules?.length || 0}
                </span>
              </TabsTrigger>
              <TabsTrigger
                value="markup"
                className="data-[state=active]:bg-card data-[state=active]:shadow-sm px-4 py-2"
              >
                <Percent className="w-4 h-4 mr-2" />
                Markup Rates
                <span className="ml-2 px-1.5 py-0.5 text-xs bg-muted rounded-full">
                  {channel.markupRates?.length || 0}
                </span>
              </TabsTrigger>
              <TabsTrigger
                value="requirements"
                className="data-[state=active]:bg-card data-[state=active]:shadow-sm px-4 py-2"
              >
                <ClipboardList className="w-4 h-4 mr-2" />
                Requirements
                <span className="ml-2 px-1.5 py-0.5 text-xs bg-muted rounded-full">
                  {channel.requirements?.length || 0}
                </span>
              </TabsTrigger>
            </TabsList>

            <div className="mt-4">
              <TabsContent value="tenor" className="mt-0">
                <TenorRulesTable rules={channel.tenorRules || []} />
              </TabsContent>
              <TabsContent value="markup" className="mt-0">
                <MarkupRatesTable rates={channel.markupRates || []} />
              </TabsContent>
              <TabsContent value="requirements" className="mt-0">
                <RequirementsTable requirements={channel.requirements || []} />
              </TabsContent>
            </div>
          </Tabs>
        </div>
      </main>
    </div>
  );
}
