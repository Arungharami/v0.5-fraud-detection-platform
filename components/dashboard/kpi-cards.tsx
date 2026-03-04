"use client"

import { Activity, AlertTriangle, CreditCard, TrendingUp } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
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
      subtext: `${transactions.length} total`,
      icon: CreditCard,
      color: "text-chart-1",
      bgColor: "bg-chart-1/10",
    },
    {
      label: "Open Alerts",
      value: openAlerts.length.toString(),
      subtext: `${alerts.length} total alerts`,
      icon: AlertTriangle,
      color: "text-destructive",
      bgColor: "bg-destructive/10",
    },
    {
      label: "Avg Fraud Probability",
      value: `${(avgFraudProb * 100).toFixed(1)}%`,
      subtext: "Last 50 transactions",
      icon: Activity,
      color: "text-warning",
      bgColor: "bg-warning/10",
    },
    {
      label: "Flag Rate",
      value: `${flagRate.toFixed(1)}%`,
      subtext: `${flaggedToday} flagged today`,
      icon: TrendingUp,
      color: "text-success",
      bgColor: "bg-success/10",
    },
  ]

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {cards.map((card) => (
        <Card key={card.label} className="border-border/50 bg-card">
          <CardContent className="p-4">
            <div className="flex items-start justify-between">
              <div className="flex flex-col gap-1">
                <span className="text-xs font-medium text-muted-foreground">
                  {card.label}
                </span>
                <span className="text-2xl font-bold tracking-tight text-foreground">
                  {card.value}
                </span>
                <span className="text-xs text-muted-foreground">{card.subtext}</span>
              </div>
              <div className={cn("flex size-9 items-center justify-center rounded-lg", card.bgColor)}>
                <card.icon className={cn("size-4", card.color)} />
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
