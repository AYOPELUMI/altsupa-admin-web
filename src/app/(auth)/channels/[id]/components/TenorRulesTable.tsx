import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { User, Building } from "lucide-react";
import { TenureRule } from "../../api/get-all-channels";
import { formatCurrency } from "@/lib/utils";

interface TenorRulesTableProps {
  rules: TenureRule[];
}

export function TenorRulesTable({ rules }: TenorRulesTableProps) {

  if (rules.length === 0) {
    return (
      <div className="text-center py-8 text-muted-foreground">
        No tenor rules configured
      </div>
    );
  }

  return (
    <div className="rounded-lg border bg-card overflow-hidden">
      <Table>
        <TableHeader>
          <TableRow className="bg-muted/50">
            <TableHead className="font-semibold">Applicant Type</TableHead>
            <TableHead className="font-semibold">Tenor Range</TableHead>
            <TableHead className="font-semibold">Max Facility Amount</TableHead>
            <TableHead className="font-semibold">Priority</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rules.map((rule, index) => (
            <TableRow key={index} className="hover:bg-muted/30 transition-colors">
              <TableCell>
                <div className="flex items-center gap-2">
                  {rule.applicantType === "CORPORATE" ? (
                    <Building className="w-4 h-4 text-primary" />
                  ) : (
                    <User className="w-4 h-4 text-primary" />
                  )}
                  <span className="font-medium">{rule.applicantType}</span>
                </div>
              </TableCell>
              <TableCell>
                <span className="text-muted-foreground">
                  {rule?.minTenorMonths ?? 0} - {rule?.maxTenorMonths ?? 0} months
                </span>
              </TableCell>
              <TableCell>
                <span className="font-mono font-medium">
                  {formatCurrency(rule.maxLoanAmount)}
                </span>
              </TableCell>
              <TableCell>
                <Badge variant="outline" className="font-mono">
                  {rule.priority}
                </Badge>
              </TableCell>

            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
