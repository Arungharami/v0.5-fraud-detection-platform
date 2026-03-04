"use client"

import { Activity, AlertTriangle, CreditCard, TrendingUp, ArrowUpRight, ArrowDownRight } from "lucide-react"
import { cn } from "@/lib/utils"
import type { Transaction, Alert } from "@/lib/fraud-data"

interface KpiCardsProps {
  transactions: Transaction[]
  alerts: Alert[]
}

export function KpiCards({ transactions, alerts }: KpiCardsProps) {
  const today = new Date()
  today.setHours(0, 0, 0, 0)

  const todayTx = transactions.filter((t) => new Date(t.time) >= today)
  const openAlerts = alerts.filter((a) => a.status === "open")

  const recentTx = transactions.slice(0, 50)
  const avgFraudProb =
    recentTx.length > 0
      ? recentTx.reduce((sum, t) => sum + t.fraudProbability, 0) / recentTx.length
      : 0

  const flaggedToday = todayTx.filter((t) => t.isFraud).length
  const flagRate = todayTx.length > 0 ? (flaggedToday / todayTx.length) * 100 : 0

  const cards = [
    {
      label: "Transactions Today",
      value: todayTx.length.toLocaleString(),
      subtext: `${transactions.length} total processed`,
      icon: CreditCard,
      trend: "+12.5%",
      trendUp: true,
      color: "text-primary",
      bgColor: "bg-primary/8",
      borderColor: "border-primary/15",
      glowColor: "shadow-primary/5",
    },
    {
      label: "Open Alerts",
      value: openAlerts.length.toString(),
      subtext: `${alerts.length} total alerts`,
      icon: AlertTriangle,
      trend: openAlerts.length > 3 ? "+2 new" : "Stable",
      trendUp: openAlerts.length > 3,
      color: "text-destructive",
      bgColor: "bg-destructive/8",
      borderColor: "border-destructive/15",
      glowColor: "shadow-destructive/5",
    },
    {
      label: "Avg Fraud Score",
      value: `${(avgFraudProb * 100).toFixed(1)}%`,
      subtext: "Last 50 transactions",
      icon: Activity,
      trend: avgFraudProb > 0.2 ? "Above normal" : "Normal range",
      trendUp: avgFraudProb > 0.2,
      color: "text-warning",
      bgColor: "bg-warning/8",
      borderColor: "border-warning/15",
      glowColor: "shadow-warning/5",
    },
    {
      label: "Flag Rate",
      value: `${flagRate.toFixed(1)}%`,
      subtext: `${flaggedToday} flagged today`,
      icon: TrendingUp,
      trend: "-3.2%",
      trendUp: false,
      color: "text-success",
      bgColor: "bg-success/8",
      borderColor: "border-success/15",
      glowColor: "shadow-success/5",
    },
  ]

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {cards.map((card) => (
        <div
          key={card.label}
          className={cn(
            "group relative overflow-hidden rounded-xl border bg-card p-5 transition-all duration-300 hover:shadow-lg",
            card.borderColor,
            card.glowColor
          )}
        >
          {/* Subtle gradient overlay on hover */}
          <div className={cn(
            "pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100",
            card.bgColor
          )} />

          <div className="relative flex items-start justify-between">
            <div className="flex flex-col gap-1.5">
              <span className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                {card.label}
              </span>
              <span className="text-3xl font-bold tracking-tight text-foreground">
                {card.value}
              </span>
              <div className="flex items-center gap-2">
                <span className={cn(
                  "flex items-center gap-0.5 text-[11px] font-medium",
                  card.trendUp ? "text-destructive" : "text-success"
                )}>
                  {card.trendUp ? (
                    <ArrowUpRight className="size-3" />
                  ) : (
                    <ArrowDownRight className="size-3" />
                  )}
                  {card.trend}
                </span>
                <span className="text-[11px] text-muted-foreground">{card.subtext}</span>
              </div>
            </div>
            <div className={cn(
              "flex size-10 items-center justify-center rounded-xl transition-transform duration-300 group-hover:scale-110",
              card.bgColor
            )}>
              <card.icon className={cn("size-5", card.color)} />
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}
