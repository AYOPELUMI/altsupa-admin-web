// components/repayment-summary.tsx
'use client';

import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Skeleton } from '@/components/ui/skeleton';
import { formatCurrency } from '@/lib/utils';
import { RepaymentData, RepaymentPlan, Requirement } from '../schema';

interface RepaymentSummaryProps {
  plan: RepaymentPlan | null;
  data: RepaymentData | null;
  isLoading: boolean;
}

export function RepaymentSummary({ plan, data, isLoading }: RepaymentSummaryProps) {
  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Repayment Summary</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <Skeleton className="h-8 w-full" />
          <Skeleton className="h-8 w-3/4" />
          <Skeleton className="h-8 w-1/2" />
        </CardContent>
      </Card>
    );
  }

  if (!plan || !data) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <Card>
        <CardHeader>
          <CardTitle>Repayment Summary</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Main Amounts */}
          <div className="space-y-2">
            <div className="flex justify-between items-baseline">
              <span className="text-sm text-muted-foreground">Monthly Payment</span>
              <span className="text-2xl font-bold text-primary">
                {formatCurrency(plan.monthlyAmount)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-muted-foreground">Duration</span>
              <span className="font-medium">
                {plan.durationMonths} {plan.durationMonths === 1 ? 'Month' : 'Months'}
              </span>
            </div>
            <Separator />
            <div className="flex justify-between">
              <span className="font-medium">Total Repayment</span>
              <span className="font-bold">{formatCurrency(plan.totalAmount)}</span>
            </div>
          </div>

          {/* Fees */}
          {data.fees && data.fees.length > 0 && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.1 }}
            >
              <h4 className="text-sm font-semibold mb-2">Fees</h4>
              <div className="space-y-2">
                {data.fees.map((fee, index) => (
                  <motion.div
                    key={fee.name}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.05 }}
                    className="flex justify-between text-sm"
                  >
                    <span className="text-muted-foreground">{fee.name}</span>
                    <span>
                      {formatCurrency(fee.percentage)}
                    </span>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          )}

          {/* Collateral Rules */}
          {data.collateralRules && data.collateralRules.length > 0 && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.2 }}
            >
              <h4 className="text-sm font-semibold mb-2">Collateral Requirements</h4>
              <div className="space-y-2">
                {data.collateralRules.map((rule, index) => (
                  <motion.div
                    key={rule.description}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.2 + index * 0.05 }}
                    className="flex justify-between text-sm"
                  >
                    <span className="text-muted-foreground">{rule.type}</span>
                    <span>
                      {`${rule.percentage}%`
                      }
                    </span>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          )}

          {/* Loan Requirements */}
          {data.requirements && data.requirements.length > 0 && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.2 }}
            >
              <Separator />
              <h4 className="text-sm font-semibold my-2">Loan Requirements</h4>
              <div className="space-y-2">
                {data.requirements.map((req: Requirement, index: number) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.2 + index * 0.05 }}
                    className="rounded-md border p-3 text-sm space-y-1"
                  >
                    <div className="flex justify-between items-center">
                      <span className="font-medium">{req.name}</span>
                      <span className={`text-xs px-2 py-0.5 rounded-full ${req.mandatory ? 'bg-red-100 text-red-700' : 'bg-gray-100 text-gray-600'}`}>
                        {req.mandatory ? 'Mandatory' : 'Optional'}
                      </span>
                    </div>
                    {req.description && (
                      <p className="text-muted-foreground text-xs">{req.description}</p>
                    )}
                    <div className="flex gap-3 text-xs text-muted-foreground pt-1">
                      <span>Satisfaction: {req.satisfaction}</span>
                      {req.percentage !== null && <span>Percentage: {req.percentage}%</span>}
                      {req.amount !== null && <span>Amount: {formatCurrency(req.amount)}</span>}
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          )}

          {/* Markup Rates */}
          {data.markupRate && data.markupRate.length > 0 && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.3 }}
            >
              <h4 className="text-sm font-semibold mb-2">Markup Rates</h4>
              <div className="space-y-2">
                {data.markupRate.map((rate, index) => (
                  <motion.div
                    key={rate.applicantType}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.3 + index * 0.05 }}
                    className="flex justify-between text-sm"
                  >
                    <span className="text-muted-foreground">{rate.applicantType}</span>
                    <span>{rate.rate}%</span>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          )}
        </CardContent>
      </Card>
    </motion.div>
  );
}