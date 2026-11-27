
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Receipt, AlertCircle, CheckCircle } from "lucide-react";
import { Fee } from "../../api/get-all-channels";
import { formatCurrency } from "@/lib/utils";

interface FeesTableProps {
  fees: Fee[];
}

export function FeesTable({ fees }: FeesTableProps) {


  if (fees.length === 0) {
    return (
      <div className="text-center py-8 text-muted-foreground">
        No fees configured
      </div>
    );
  }

  return (
    <div className="rounded-lg border bg-card overflow-hidden">
      <Table>
        <TableHeader>
          <TableRow className="bg-muted/50">
            <TableHead className="font-semibold">Fee Name</TableHead>
            <TableHead className="font-semibold">Percentage</TableHead>
            <TableHead className="font-semibold">Fixed Amount</TableHead>
            <TableHead className="font-semibold">Required</TableHead>
            <TableHead className="font-semibold">Applicant Type</TableHead>
            <TableHead className="font-semibold max-w-xs">Description</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {fees.map((fee, index) => (
            <TableRow key={index} className="hover:bg-muted/30 transition-colors">
              <TableCell>
                <div className="flex items-center gap-2">
                  <Receipt className="w-4 h-4 text-primary" />
                  <span className="font-medium">{fee.name}</span>
                </div>
              </TableCell>
              <TableCell>
                {fee.percentage > 0 ? (
                  <span className="font-mono font-bold">{fee.percentage}%</span>
                ) : (
                  <span className="text-muted-foreground">—</span>
                )}
              </TableCell>
              <TableCell>
                <span className="font-mono font-medium">
                  {formatCurrency(fee.fixedAmount)}
                </span>
              </TableCell>
              <TableCell>
                {fee.mandatory ? (
                  <Badge className="bg-destructive/10 text-destructive border-destructive/20">
                    <AlertCircle className="w-3 h-3 mr-1" />
                    Required
                  </Badge>
                ) : (
                  <Badge variant="secondary">
                    <CheckCircle className="w-3 h-3 mr-1" />
                    Conditional
                  </Badge>
                )}
              </TableCell>
              <TableCell>
                <span className="text-muted-foreground">{fee.applicantType}</span>
              </TableCell>
              <TableCell className="max-w-xs">
                <p className="text-sm text-muted-foreground truncate">
                  {fee.description}
                </p>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
