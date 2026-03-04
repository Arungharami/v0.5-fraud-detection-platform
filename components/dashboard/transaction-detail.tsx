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
import { MapPin, CreditCard, Tag, Clock, Cpu, Info } from "lucide-react"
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

  const detailItems = [
    { label: "Amount", value: formatCurrency(transaction.amount, transaction.currency), icon: CreditCard },
    { label: "Card", value: transaction.cardId, icon: CreditCard },
    { label: "Location", value: transaction.location, icon: MapPin },
    { label: "Category", value: transaction.merchantCategory, icon: Tag },
    {
      label: "Time",
      value: new Date(transaction.time).toLocaleString("en-US", {
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      }),
      icon: Clock,
    },
    {
      label: "Fraud Score",
      value: `${(transaction.fraudProbability * 100).toFixed(1)}%`,
      icon: Info,
    },
  ]

  return (
    <Sheet open={open} onOpenChange={(v) => !v && onClose()}>
      <SheetContent className="w-full sm:max-w-lg bg-card border-border/50 overflow-y-auto p-0">
        <SheetHeader className="p-6 pb-4">
          <SheetTitle className="flex items-center gap-3 text-foreground">
            <span className="font-mono text-base">{transaction.id}</span>
            <Badge
              className={cn(
                "text-[10px] font-semibold uppercase tracking-wider border-0 rounded-md",
                risk === "low" && "bg-success/12 text-success",
                risk === "medium" && "bg-warning/12 text-warning",
                risk === "high" && "bg-destructive/12 text-destructive"
              )}
            >
              {risk} risk
            </Badge>
          </SheetTitle>
        </SheetHeader>

        <div className="flex flex-col gap-6 px-6 pb-6">
          {/* Overview grid */}
          <div className="grid grid-cols-2 gap-3">
            {detailItems.map((item) => (
              <div
                key={item.label}
                className="flex items-start gap-3 rounded-lg bg-muted/30 p-3"
              >
                <div className="flex size-8 shrink-0 items-center justify-center rounded-md bg-muted/60">
                  <item.icon className="size-3.5 text-muted-foreground" />
                </div>
                <div className="flex flex-col gap-0.5 min-w-0">
                  <span className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
                    {item.label}
                  </span>
                  <span className="text-sm font-medium text-foreground truncate">{item.value}</span>
                </div>
              </div>
            ))}
          </div>

          {/* Score bar */}
          <div className="flex flex-col gap-3 rounded-xl border border-border/40 p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-foreground">Risk Assessment</span>
              <span className={cn(
                "text-lg font-bold font-mono tabular-nums",
                risk === "low" && "text-success",
                risk === "medium" && "text-warning",
                risk === "high" && "text-destructive"
              )}>
                {(transaction.fraudProbability * 100).toFixed(1)}%
              </span>
            </div>
            <div className="h-2.5 w-full overflow-hidden rounded-full bg-muted/60">
              <div
                className={cn(
                  "h-full rounded-full transition-all duration-700 ease-out",
                  risk === "low" && "bg-success",
                  risk === "medium" && "bg-warning",
                  risk === "high" && "bg-destructive"
                )}
                style={{ width: `${transaction.fraudProbability * 100}%` }}
              />
            </div>
            <div className="flex justify-between text-[10px] text-muted-foreground/60">
              <span>0% Safe</span>
              <span>50% Suspicious</span>
              <span>100% Fraud</span>
            </div>
          </div>

          {prediction && (
            <>
              <Separator className="bg-border/40" />

              {/* Model info */}
              <div className="flex items-center gap-3 rounded-lg bg-primary/5 border border-primary/10 px-4 py-3">
                <Cpu className="size-4 text-primary" />
                <div className="flex flex-col">
                  <span className="text-xs font-medium text-foreground">Model Inference</span>
                  <span className="text-[11px] text-muted-foreground font-mono">{prediction.modelVersion}</span>
                </div>
              </div>

              {/* XAI chart */}
              <div className="flex flex-col gap-3">
                <div className="flex flex-col gap-1">
                  <span className="text-xs font-semibold text-foreground">
                    Feature Contributions (XAI)
                  </span>
                  <p className="text-[11px] text-muted-foreground leading-relaxed">
                    Positive values (red) increase fraud likelihood. Negative values (green) decrease it.
                  </p>
                </div>
                <div className="h-72 rounded-lg bg-muted/15 p-3">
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
                          borderRadius: "8px",
                          fontSize: "11px",
                          color: "var(--color-popover-foreground)",
                          boxShadow: "0 8px 30px -10px rgba(0,0,0,0.4)",
                        }}
                      />
                      <Bar dataKey="value" radius={[3, 3, 3, 3]}>
                        {explanationData.map((entry, index) => (
                          <Cell key={index} fill={entry.fill} opacity={0.85} />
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
