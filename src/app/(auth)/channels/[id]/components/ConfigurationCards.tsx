
import { Card, CardContent } from "@/components/ui/card";
import {
  Percent,
  Clock,
  TrendingUp,
  Coins
} from "lucide-react";
import { ChannelType } from "../../api/get-all-channels";
import { formatCurrencyCompact } from "@/lib/utils";
import { TbCurrencyNaira } from "react-icons/tb";

interface ConfigurationCardsProps {
  configuration: ChannelType["configuration"];
}

interface StatCardProps {
  icon: React.ReactNode;
  label: string;
  value: string;
  subValue?: string;
}

function StatCard({ icon, label, value, subValue }: StatCardProps) {
  return (
    <Card className="bg-card shadow-card hover:shadow-card-hover transition-shadow duration-200">
      <CardContent className="p-5">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <p className="text-sm text-muted-foreground mb-1">{label}</p>
            <p className="text-2xl font-bold text-foreground">{value}</p>
            {subValue && (
              <p className="text-xs text-muted-foreground mt-1">{subValue}</p>
            )}
          </div>
          <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
            {icon}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export function ConfigurationCards({ configuration }: ConfigurationCardsProps) {

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-4 animate-slide-up" style={{ animationDelay: "0.1s" }}>
      <StatCard
        icon={<Percent className="w-5 h-5" />}
        label="Default Markup Rate"
        value={`${configuration?.defaultMarkupRate ?? 0}%`}
        subValue="Per annum"
      />
      <StatCard
        icon={<Clock className="w-5 h-5" />}
        label="Min Tenor"
        value={`${configuration?.minimumTenorMonths ?? 0}`}
        subValue="Months"
      />
      <StatCard
        icon={<TrendingUp className="w-5 h-5" />}
        label="Max Tenor"
        value={`${configuration?.maximumTenorMonths ?? 0}`}
        subValue="Months"
      />
      <StatCard
        icon={<Coins className="w-5 h-5" />}
        label="Min Facility"
        value={formatCurrencyCompact(configuration?.minimumLoanAmount ?? 0)}
      />
      <StatCard
        icon={<TbCurrencyNaira className="w-5 h-5" />}
        label="Max Facility"
        value={formatCurrencyCompact(configuration?.maximumLoanAmount ?? 0)}
      />
      <StatCard
        icon={<Coins className="w-5 h-5" />}
        label="Full Equity"
        value={configuration?.allowFullEquityContribution == true ? "Enabled" : "Disabled"}
        subValue="Outright purchase"
      />

    </div>
  );
}
