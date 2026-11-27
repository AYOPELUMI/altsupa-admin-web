
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { FileText, AlertCircle, CheckCircle } from "lucide-react";
import { Requirement } from "../../api/get-all-channels";
import { formatCurrency } from "@/lib/utils";

interface RequirementsTableProps {
  requirements: Requirement[];
}

export function RequirementsTable({ requirements }: RequirementsTableProps) {
  if (requirements.length === 0) {
    return (
      <div className="text-center py-8 text-muted-foreground">
        No requirements configured
      </div>
    );
  }

  return (
    <div className="rounded-lg border bg-card overflow-hidden">
      <Table>
        <TableHeader>
          <TableRow className="bg-muted/50">
            <TableHead className="font-semibold">Name</TableHead>
            <TableHead className="font-semibold">Satisfaction</TableHead>
            <TableHead className="font-semibold">Payment Type</TableHead>
            <TableHead className="font-semibold">Amount / %</TableHead>
            <TableHead className="font-semibold">Requirement Type</TableHead>
            <TableHead className="font-semibold">Mandatory</TableHead>
            <TableHead className="font-semibold">Status</TableHead>
            <TableHead className="font-semibold max-w-xs">Description</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {requirements.map((req, index) => (
            <TableRow key={index} className="hover:bg-muted/30 transition-colors">
              <TableCell>
                <div className="flex items-center gap-2">
                  <FileText className="w-4 h-4 text-primary" />
                  <span className="font-medium">{req.name}</span>
                </div>
              </TableCell>
              <TableCell>
                <Badge variant="outline">
                  {req.satisfaction === "DOCUMENT_UPLOAD" ? "Document Upload" : req.satisfaction}
                </Badge>
              </TableCell>
              <TableCell>
                {req.satisfaction === "PAYMENT" && req.paymentType ? (
                  <Badge variant="secondary">{req.paymentType}</Badge>
                ) : (
                  <span className="text-muted-foreground">—</span>
                )}
              </TableCell>
              <TableCell>
                {req.metadata?.type === "equity_contribution" ? (
                  <Badge variant="outline">Equity Contribution</Badge>
                ) : (
                  <span className="text-muted-foreground">—</span>
                )}
              </TableCell>
              <TableCell>
                {req.satisfaction === "PAYMENT" ? (
                  req.paymentType === "PERCENTAGE" ? (
                    <span className="font-mono font-bold">{req.percentage ?? req.amount ?? 0}%</span>
                  ) : (
                    <span className="font-mono font-medium">{formatCurrency(req.amount ?? 0)}</span>
                  )
                ) : (
                  <span className="text-muted-foreground">—</span>
                )}
              </TableCell>
              <TableCell>
                {req.mandatory ? (
                  <Badge className="bg-destructive/10 text-destructive border-destructive/20">
                    <AlertCircle className="w-3 h-3 mr-1" />
                    Required
                  </Badge>
                ) : (
                  <Badge variant="secondary">
                    <CheckCircle className="w-3 h-3 mr-1" />
                    Optional
                  </Badge>
                )}
              </TableCell>
              <TableCell>
                {req.isActive !== false ? (
                  <Badge className="bg-green-500/10 text-green-600 border-green-500/20">
                    Active
                  </Badge>
                ) : (
                  <Badge variant="secondary">Inactive</Badge>
                )}
              </TableCell>
              <TableCell className="max-w-xs">
                <p className="text-sm text-muted-foreground truncate">{req.description}</p>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
