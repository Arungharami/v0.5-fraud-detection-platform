"use client"

import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { cn } from "@/lib/utils"
import {
  type Transaction,
  type FraudPrediction,
  getRiskLevel,
  formatCurrency,
} from "@/lib/fraud-data"
import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, Cell, Tooltip } from "recharts"

interface TransactionDetailProps {
  transaction: Transaction | null
  prediction: FraudPrediction | null
  open: boolean
  onClose: () => void
}

export function TransactionDetail({
  transaction,
  prediction,
  open,
  onClose,
}: TransactionDetailProps) {
  if (!transaction) return null
  const risk = getRiskLevel(transaction.fraudProbability)

  const explanationData = prediction
    ? Object.entries(prediction.explanations)
        .map(([feature, value]) => ({
          feature: feature.replace(/_/g, " "),
          value,
          fill: value > 0 ? "var(--color-destructive)" : "var(--color-success)",
        }))
        .sort((a, b) => Math.abs(b.value) - Math.abs(a.value))
        .slice(0, 10)
    : []

  return (
    <Sheet open={open} onOpenChange={(v) => !v && onClose()}>
      <SheetContent className="w-full sm:max-w-lg bg-card border-border/50 overflow-y-auto">
        <SheetHeader className="pb-4">
          <SheetTitle className="flex items-center gap-3 text-foreground">
            <span className="font-mono">{transaction.id}</span>
            <Badge
              className={cn(
                "text-[10px] uppercase tracking-wide border-0",
                risk === "low" && "bg-success/15 text-success",
                risk === "medium" && "bg-warning/15 text-warning",
                risk === "high" && "bg-destructive/15 text-destructive"
              )}
            >
              {risk} risk
            </Badge>
          </SheetTitle>
        </SheetHeader>

        <div className="flex flex-col gap-6 px-1">
          {/* Overview */}
          <div className="grid grid-cols-2 gap-4">
            {[
              { label: "Amount", value: formatCurrency(transaction.amount, transaction.currency) },
              { label: "Card", value: transaction.cardId },
              { label: "Location", value: transaction.location },
              { label: "Category", value: transaction.merchantCategory },
              {
                label: "Time",
                value: new Date(transaction.time).toLocaleString("en-US", {
                  month: "short",
                  day: "numeric",
                  hour: "2-digit",
                  minute: "2-digit",
                }),
              },
              {
                label: "Fraud Probability",
                value: `${(transaction.fraudProbability * 100).toFixed(1)}%`,
              },
            ].map((item) => (
              <div key={item.label} className="flex flex-col gap-0.5">
                <span className="text-[10px] uppercase tracking-wider text-muted-foreground">
                  {item.label}
                </span>
                <span className="text-sm font-medium text-foreground">{item.value}</span>
              </div>
            ))}
          </div>

          {/* Score bar */}
          <div className="flex flex-col gap-2">
            <span className="text-xs font-medium text-muted-foreground">Risk Score</span>
            <div className="h-3 w-full overflow-hidden rounded-full bg-muted">
              <div
                className={cn(
                  "h-full rounded-full transition-all",
                  risk === "low" && "bg-success",
                  risk === "medium" && "bg-warning",
                  risk === "high" && "bg-destructive"
                )}
                style={{ width: `${transaction.fraudProbability * 100}%` }}
              />
            </div>
            <div className="flex justify-between text-[10px] text-muted-foreground">
              <span>0% (Safe)</span>
              <span>100% (Fraud)</span>
            </div>
          </div>

          {prediction && (
            <>
              <Separator className="bg-border/50" />

              {/* Model info */}
              <div className="flex items-center justify-between">
                <span className="text-xs text-muted-foreground">Model Version</span>
                <span className="text-xs font-mono text-foreground">{prediction.modelVersion}</span>
              </div>

              {/* XAI chart */}
              <div className="flex flex-col gap-2">
                <span className="text-xs font-medium text-muted-foreground">
                  Feature Contributions (XAI)
                </span>
                <p className="text-[10px] text-muted-foreground">
                  Red bars increase fraud risk, green bars decrease it.
                </p>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={explanationData}
                      layout="vertical"
                      margin={{ top: 0, right: 10, left: 0, bottom: 0 }}
                    >
                      <XAxis
                        type="number"
                        tick={{ fontSize: 10, fill: "var(--color-muted-foreground)" }}
                        axisLine={false}
                        tickLine={false}
                      />
                      <YAxis
                        dataKey="feature"
                        type="category"
                        width={120}
                        tick={{ fontSize: 9, fill: "var(--color-muted-foreground)" }}
                        axisLine={false}
                        tickLine={false}
                      />
                      <Tooltip
                        contentStyle={{
                          background: "var(--color-popover)",
                          border: "1px solid var(--color-border)",
                          borderRadius: "6px",
                          fontSize: "11px",
                          color: "var(--color-popover-foreground)",
                        }}
                      />
                      <Bar dataKey="value" radius={[2, 2, 2, 2]}>
                        {explanationData.map((entry, index) => (
                          <Cell key={index} fill={entry.fill} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </>
          )}
        </div>
      </SheetContent>
    </Sheet>
  )
}
