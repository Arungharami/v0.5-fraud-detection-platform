"use client"

import { useState, useEffect, useCallback } from "react"
import { Plus, RefreshCw } from "lucide-react"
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

  // Auto-simulate transactions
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
        <header className="flex items-center justify-between border-b border-border/50 px-6 py-3">
          <div className="flex items-center gap-4">
            <h1 className="text-lg font-semibold tracking-tight text-foreground">
              Dashboard
            </h1>
            <LiveIndicator />
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant={isSimulating ? "destructive" : "secondary"}
              size="sm"
              onClick={() => setIsSimulating(!isSimulating)}
              className="gap-1.5 text-xs"
            >
              <RefreshCw className={`size-3 ${isSimulating ? "animate-spin" : ""}`} />
              {isSimulating ? "Stop Simulation" : "Start Simulation"}
            </Button>
            <Button
              size="sm"
              onClick={() => addTransaction()}
              className="gap-1.5 text-xs"
            >
              <Plus className="size-3" />
              New Transaction
            </Button>
          </div>
        </header>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6">
          <div className="flex flex-col gap-6">
            <KpiCards transactions={transactions} alerts={alerts} />
            <div className="flex flex-col gap-2">
              <h2 className="text-sm font-medium text-muted-foreground">
                Recent Transactions
              </h2>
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
