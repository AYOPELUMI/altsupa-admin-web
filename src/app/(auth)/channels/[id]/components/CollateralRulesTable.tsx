
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Shield, AlertCircle, CheckCircle } from "lucide-react";
import { CollateralRule } from "../../api/get-all-channels";

interface CollateralRulesTableProps {
  rules: CollateralRule[];
}

export function CollateralRulesTable({ rules }: CollateralRulesTableProps) {
  if (rules.length === 0) {
    return (
      <div className="text-center py-8 text-muted-foreground">
        No collateral rules configured
      </div>
    );
  }

  return (
    <div className="rounded-lg border bg-card overflow-hidden">
      <Table>
        <TableHeader>
          <TableRow className="bg-muted/50">
            <TableHead className="font-semibold">Type</TableHead>
            <TableHead className="font-semibold">Percentage</TableHead>
            <TableHead className="font-semibold">Required</TableHead>
            <TableHead className="font-semibold">Applicant Type</TableHead>
            <TableHead className="font-semibold">Applicable Tenors</TableHead>
            <TableHead className="font-semibold max-w-xs">Description</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rules.map((rule, index) => (
            <TableRow key={index} className="hover:bg-muted/30 transition-colors">
              <TableCell>
                <div className="flex items-center gap-2">
                  <Shield className="w-4 h-4 text-primary" />
                  <span className="font-medium">{rule.type.replace(/_/g, " ")}</span>
                </div>
              </TableCell>
              <TableCell>
                <span className="font-mono font-bold text-lg">{rule.percentage}%</span>
              </TableCell>
              <TableCell>
                {rule.mandatory ? (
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
                <span className="text-muted-foreground">{rule.applicantType}</span>
              </TableCell>
              <TableCell>
                <div className="flex flex-wrap gap-1">
                  {rule.applicableTenors?.slice(0, 4).map((tenor) => (
                    <Badge key={tenor} variant="outline" className="text-xs font-mono">
                      {tenor}m
                    </Badge>
                  ))}
                  {(rule.applicableTenors?.length || 0) > 4 && (
                    <Badge variant="outline" className="text-xs">
                      +{(rule?.applicableTenors?.length || 0) - 4}
                    </Badge>
                  )}
                </div>
              </TableCell>
              <TableCell className="max-w-xs">
                <p className="text-sm text-muted-foreground truncate">
                  {rule.description}
                </p>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
