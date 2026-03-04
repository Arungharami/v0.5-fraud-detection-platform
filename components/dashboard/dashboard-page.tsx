"use client"

import { useState, useEffect } from "react"
import { Plus, RefreshCw, Zap, Clock } from "lucide-react"
import { Button } from "@/components/ui/button"
import { KpiCards } from "./kpi-cards"
import { TransactionTable } from "./transaction-table"
import { TransactionDetail } from "./transaction-detail"
import { LiveIndicator } from "./live-indicator"
import { AppShell } from "@/components/app-shell"
import { useTransactions, useAlerts, usePredictions, addTransaction } from "@/lib/store"
import type { Transaction } from "@/lib/fraud-data"

export function DashboardPage() {
  const transactions = useTransactions()
  const alerts = useAlerts()
  const predictions = usePredictions()
  const [selectedTx, setSelectedTx] = useState<Transaction | null>(null)
  const [isSimulating, setIsSimulating] = useState(false)

  const openAlertCount = alerts.filter((a) => a.status === "open").length

  useEffect(() => {
    if (!isSimulating) return
    const interval = setInterval(() => {
      addTransaction()
    }, 2000)
    return () => clearInterval(interval)
  }, [isSimulating])

  const selectedPrediction = selectedTx
    ? predictions.find((p) => p.transactionId === selectedTx.id) ?? null
    : null

  return (
    <AppShell openAlertCount={openAlertCount}>
      <div className="flex flex-col overflow-hidden h-full">
        {/* Header */}
        <header className="flex items-center justify-between border-b border-border/40 px-6 lg:px-8 py-4">
          <div className="flex items-center gap-4">
            <div className="flex flex-col gap-0.5">
              <h1 className="text-xl font-semibold tracking-tight text-foreground">
                Dashboard
              </h1>
              <p className="text-xs text-muted-foreground flex items-center gap-1.5">
                <Clock className="size-3" />
                Real-time transaction monitoring
              </p>
            </div>
            <LiveIndicator />
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant={isSimulating ? "destructive" : "outline"}
              size="sm"
              onClick={() => setIsSimulating(!isSimulating)}
              className={cn(
                "gap-2 text-xs h-9 px-4 font-medium transition-all duration-200",
                isSimulating && "shadow-lg shadow-destructive/20",
                !isSimulating && "border-border/60 hover:bg-accent"
              )}
            >
              <RefreshCw className={`size-3.5 ${isSimulating ? "animate-spin" : ""}`} />
              {isSimulating ? "Stop Simulation" : "Simulate Live Feed"}
            </Button>
            <Button
              size="sm"
              onClick={() => addTransaction()}
              className="gap-2 text-xs h-9 px-4 font-medium shadow-lg shadow-primary/15"
            >
              <Plus className="size-3.5" />
              New Transaction
            </Button>
          </div>
        </header>

        {/* Content */}
        <div className="flex-1 overflow-y-auto">
          <div className="flex flex-col gap-6 p-6 lg:p-8">
            <KpiCards transactions={transactions} alerts={alerts} />

            {/* Transaction list section */}
            <div className="flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Zap className="size-4 text-primary" />
                  <h2 className="text-sm font-semibold text-foreground">
                    Recent Transactions
                  </h2>
                </div>
              </div>
              <TransactionTable
                transactions={transactions}
                onViewTransaction={setSelectedTx}
              />
            </div>
          </div>
        </div>
      </div>

      <TransactionDetail
        transaction={selectedTx}
        prediction={selectedPrediction}
        open={!!selectedTx}
        onClose={() => setSelectedTx(null)}
      />
    </AppShell>
  )
}

function cn(...classes: (string | boolean | undefined)[]) {
  return classes.filter(Boolean).join(" ")
}
