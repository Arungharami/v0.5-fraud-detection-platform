"use client"

import { useMemo } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { AppShell } from "@/components/app-shell"
import { useTransactions, useAlerts } from "@/lib/store"
import { generateTimeSeriesData, generateDistributionData } from "@/lib/fraud-data"
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  Legend,
  PieChart,
  Pie,
  Cell,
} from "recharts"

const CHART_COLORS = {
  primary: "var(--color-chart-1)",
  success: "var(--color-success)",
  destructive: "var(--color-destructive)",
  warning: "var(--color-warning)",
  muted: "var(--color-muted-foreground)",
}

const tooltipStyle = {
  contentStyle: {
    background: "var(--color-popover)",
    border: "1px solid var(--color-border)",
    borderRadius: "6px",
    fontSize: "11px",
    color: "var(--color-popover-foreground)",
  },
}

export function AnalyticsPage() {
  const transactions = useTransactions()
  const alerts = useAlerts()
  const openAlertCount = alerts.filter((a) => a.status === "open").length

  const timeSeriesData = useMemo(() => generateTimeSeriesData(24), [])
  const distributionData = useMemo(() => generateDistributionData(), [])

  // Merchant category breakdown
  const categoryData = useMemo(() => {
    const counts: Record<string, { total: number; fraud: number }> = {}
    transactions.forEach((tx) => {
      if (!counts[tx.merchantCategory]) {
        counts[tx.merchantCategory] = { total: 0, fraud: 0 }
      }
      counts[tx.merchantCategory].total++
      if (tx.isFraud) counts[tx.merchantCategory].fraud++
    })
    return Object.entries(counts)
      .map(([category, data]) => ({
        category,
        ...data,
        fraudRate: data.total > 0 ? ((data.fraud / data.total) * 100).toFixed(1) : "0.0",
      }))
      .sort((a, b) => b.fraud - a.fraud)
      .slice(0, 8)
  }, [transactions])

  // Alert status pie
  const alertStatusData = useMemo(() => {
    const open = alerts.filter((a) => a.status === "open").length
    const reviewed = alerts.filter((a) => a.status === "reviewed").length
    const dismissed = alerts.filter((a) => a.status === "dismissed").length
    return [
      { name: "Open", value: open, color: "var(--color-warning)" },
      { name: "Reviewed", value: reviewed, color: "var(--color-success)" },
      { name: "Dismissed", value: dismissed, color: "var(--color-muted-foreground)" },
    ]
  }, [alerts])

  // Model performance metrics
  const modelMetrics = [
    { label: "Precision", value: "94.2%", description: "True positives / predicted positives" },
    { label: "Recall", value: "91.7%", description: "True positives / actual positives" },
    { label: "F1 Score", value: "92.9%", description: "Harmonic mean of precision and recall" },
    { label: "AUC-ROC", value: "0.976", description: "Area under ROC curve" },
  ]

  return (
    <AppShell openAlertCount={openAlertCount}>
      <div className="flex flex-col overflow-hidden h-full">
        <header className="flex items-center justify-between border-b border-border/50 px-6 py-3">
          <div className="flex items-center gap-4">
            <h1 className="text-lg font-semibold tracking-tight text-foreground">
              Analytics
            </h1>
            <Badge variant="secondary" className="text-xs">
              Last 24 hours
            </Badge>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto p-6">
          <div className="flex flex-col gap-6">
            {/* Time series chart */}
            <Card className="border-border/50 bg-card">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-foreground">
                  Transaction Volume
                </CardTitle>
                <p className="text-xs text-muted-foreground">
                  Legitimate vs fraudulent transactions over the last 24 hours
                </p>
              </CardHeader>
              <CardContent>
                <div className="h-72">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={timeSeriesData} margin={{ top: 5, right: 10, left: 0, bottom: 0 }}>
                      <defs>
                        <linearGradient id="colorLegitimate" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor={CHART_COLORS.primary} stopOpacity={0.3} />
                          <stop offset="95%" stopColor={CHART_COLORS.primary} stopOpacity={0} />
                        </linearGradient>
                        <linearGradient id="colorFraudulent" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor={CHART_COLORS.destructive} stopOpacity={0.3} />
                          <stop offset="95%" stopColor={CHART_COLORS.destructive} stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" opacity={0.3} />
                      <XAxis
                        dataKey="time"
                        tick={{ fontSize: 10, fill: CHART_COLORS.muted }}
                        axisLine={false}
                        tickLine={false}
                        interval={3}
                      />
                      <YAxis
                        tick={{ fontSize: 10, fill: CHART_COLORS.muted }}
                        axisLine={false}
                        tickLine={false}
                      />
                      <Tooltip {...tooltipStyle} />
                      <Legend
                        wrapperStyle={{ fontSize: "11px", paddingTop: "8px" }}
                      />
                      <Area
                        type="monotone"
                        dataKey="legitimate"
                        stroke={CHART_COLORS.primary}
                        fill="url(#colorLegitimate)"
                        strokeWidth={2}
                      />
                      <Area
                        type="monotone"
                        dataKey="fraudulent"
                        stroke={CHART_COLORS.destructive}
                        fill="url(#colorFraudulent)"
                        strokeWidth={2}
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            <div className="grid gap-6 lg:grid-cols-2">
              {/* Distribution histogram */}
              <Card className="border-border/50 bg-card">
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium text-foreground">
                    Fraud Probability Distribution
                  </CardTitle>
                  <p className="text-xs text-muted-foreground">
                    Distribution of model confidence scores
                  </p>
                </CardHeader>
                <CardContent>
                  <div className="h-56">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={distributionData} margin={{ top: 5, right: 10, left: 0, bottom: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" opacity={0.3} />
                        <XAxis
                          dataKey="range"
                          tick={{ fontSize: 9, fill: CHART_COLORS.muted }}
                          axisLine={false}
                          tickLine={false}
                        />
                        <YAxis
                          tick={{ fontSize: 10, fill: CHART_COLORS.muted }}
                          axisLine={false}
                          tickLine={false}
                        />
                        <Tooltip {...tooltipStyle} />
                        <Bar dataKey="count" radius={[3, 3, 0, 0]}>
                          {distributionData.map((entry, index) => {
                            const base = parseFloat(entry.range.split("-")[0])
                            const color = base < 0.3
                              ? CHART_COLORS.success
                              : base < 0.6
                                ? CHART_COLORS.warning
                                : CHART_COLORS.destructive
                            return <Cell key={index} fill={color} opacity={0.8} />
                          })}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>

              {/* Alert status pie */}
              <Card className="border-border/50 bg-card">
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium text-foreground">
                    Alert Resolution
                  </CardTitle>
                  <p className="text-xs text-muted-foreground">
                    Breakdown of alert statuses
                  </p>
                </CardHeader>
                <CardContent>
                  <div className="h-56 flex items-center">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={alertStatusData}
                          cx="50%"
                          cy="50%"
                          innerRadius={55}
                          outerRadius={80}
                          paddingAngle={4}
                          dataKey="value"
                        >
                          {alertStatusData.map((entry, index) => (
                            <Cell key={index} fill={entry.color} />
                          ))}
                        </Pie>
                        <Tooltip {...tooltipStyle} />
                        <Legend
                          wrapperStyle={{ fontSize: "11px" }}
                          formatter={(value) => (
                            <span style={{ color: "var(--color-foreground)" }}>{value}</span>
                          )}
                        />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Merchant category breakdown */}
            <Card className="border-border/50 bg-card">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-foreground">
                  Fraud by Merchant Category
                </CardTitle>
                <p className="text-xs text-muted-foreground">
                  Top categories ranked by fraud count
                </p>
              </CardHeader>
              <CardContent>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={categoryData}
                      layout="vertical"
                      margin={{ top: 0, right: 10, left: 0, bottom: 0 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" opacity={0.3} horizontal={false} />
                      <XAxis
                        type="number"
                        tick={{ fontSize: 10, fill: CHART_COLORS.muted }}
                        axisLine={false}
                        tickLine={false}
                      />
                      <YAxis
                        dataKey="category"
                        type="category"
                        width={100}
                        tick={{ fontSize: 10, fill: CHART_COLORS.muted }}
                        axisLine={false}
                        tickLine={false}
                      />
                      <Tooltip {...tooltipStyle} />
                      <Legend wrapperStyle={{ fontSize: "11px" }} />
                      <Bar dataKey="total" name="Total" fill={CHART_COLORS.primary} opacity={0.5} radius={[0, 3, 3, 0]} />
                      <Bar dataKey="fraud" name="Fraudulent" fill={CHART_COLORS.destructive} radius={[0, 3, 3, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            {/* Model performance */}
            <Card className="border-border/50 bg-card">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-foreground">
                  Model Performance — LSTM v2.4.1
                </CardTitle>
                <p className="text-xs text-muted-foreground">
                  Current model evaluation metrics
                </p>
              </CardHeader>
              <CardContent>
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  {modelMetrics.map((m) => (
                    <div key={m.label} className="flex flex-col gap-1 rounded-lg bg-muted/30 p-4">
                      <span className="text-[10px] uppercase tracking-wider text-muted-foreground">
                        {m.label}
                      </span>
                      <span className="text-xl font-bold font-mono text-foreground">{m.value}</span>
                      <span className="text-[10px] text-muted-foreground">{m.description}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </AppShell>
  )
}
