
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Percent, User, Building } from "lucide-react";
import { MarkupRate } from "../../api/get-all-channels";
import { formatCurrency } from "@/lib/utils";

interface MarkupRatesTableProps {
  rates: MarkupRate[];
}

export function MarkupRatesTable({ rates }: MarkupRatesTableProps) {
  if (rates.length === 0) {
    return (
      <div className="text-center py-8 text-muted-foreground">
        No markup rates configured
      </div>
    );
  }

  return (
    <div className="rounded-lg border bg-card overflow-hidden">
      <Table>
        <TableHeader>
          <TableRow className="bg-muted/50">
            <TableHead className="font-semibold">Tenor Range</TableHead>
            <TableHead className="font-semibold">Rate</TableHead>
            <TableHead className="font-semibold">Applicant Type</TableHead>
            <TableHead className="font-semibold">User Role</TableHead>
            <TableHead className="font-semibold">Priority</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rates.map((rate, index) => (
            <TableRow key={index} className="hover:bg-muted/30 transition-colors">
              <TableCell>
                <span className="text-muted-foreground">
                  {rate.minTenorMonths} - {rate.maxTenorMonths} months
                </span>
              </TableCell>
              <TableCell>
                <div className="flex items-center gap-1.5">
                  <span className="font-bold text-lg">{formatCurrency((rate.rate / 100), { showCurrency: false })}</span>
                </div>
              </TableCell>
              <TableCell>
                <div className="flex items-center gap-2">
                  {rate.applicantType === "CORPORATE" ? (
                    <Building className="w-4 h-4 text-primary" />
                  ) : (
                    <User className="w-4 h-4 text-primary" />
                  )}
                  <span className="font-medium">{rate.applicantType}</span>
                </div>
              </TableCell>
              <TableCell>
                <Badge
                  variant="secondary"
                  className={rate.userRole === "PREMIUM" ? "bg-warning/10 text-warning" : ""}
                >
                  {rate.userRole}
                </Badge>
              </TableCell>
              <TableCell>
                <Badge variant="outline" className="font-mono">
                  P{rate.priority}
                </Badge>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
