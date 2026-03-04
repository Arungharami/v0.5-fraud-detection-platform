"use client"

import { useState, useMemo } from "react"
import {
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Clock,
  Filter,
  MessageSquare,
  UserPlus,
  Eye,
} from "lucide-react"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Separator } from "@/components/ui/separator"
import { AppShell } from "@/components/app-shell"
import {
  useAlerts,
  usePredictions,
  useTransactions,
  updateAlertStatus,
  assignAlert,
  addAlertNote,
} from "@/lib/store"
import {
  type Alert,
  demoUsers,
  getRiskLevel,
  formatCurrency,
} from "@/lib/fraud-data"
import { cn } from "@/lib/utils"
import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, Cell, Tooltip } from "recharts"

export function AlertsPage() {
  const alerts = useAlerts()
  const predictions = usePredictions()
  const transactions = useTransactions()
  const [statusFilter, setStatusFilter] = useState<string>("all")
  const [riskFilter, setRiskFilter] = useState<string>("all")
  const [selectedAlert, setSelectedAlert] = useState<Alert | null>(null)
  const [noteText, setNoteText] = useState("")

  const openAlertCount = alerts.filter((a) => a.status === "open").length

  const filtered = useMemo(() => {
    return alerts.filter((a) => {
      if (statusFilter !== "all" && a.status !== statusFilter) return false
      if (riskFilter !== "all" && getRiskLevel(a.fraudProbability) !== riskFilter) return false
      return true
    })
  }, [alerts, statusFilter, riskFilter])

  const statusCounts = {
    open: alerts.filter((a) => a.status === "open").length,
    reviewed: alerts.filter((a) => a.status === "reviewed").length,
    dismissed: alerts.filter((a) => a.status === "dismissed").length,
  }

  const selectedTx = selectedAlert
    ? transactions.find((t) => t.id === selectedAlert.transactionId)
    : null
  const selectedPred = selectedAlert
    ? predictions.find((p) => p.transactionId === selectedAlert.transactionId)
    : null

  const explanationData = selectedPred
    ? Object.entries(selectedPred.explanations)
        .map(([feature, value]) => ({
          feature: feature.replace(/_/g, " "),
          value,
          fill: value > 0 ? "var(--color-destructive)" : "var(--color-success)",
        }))
        .sort((a, b) => Math.abs(b.value) - Math.abs(a.value))
        .slice(0, 8)
    : []

  function handleAddNote() {
    if (!selectedAlert || !noteText.trim()) return
    addAlertNote(selectedAlert.id, noteText.trim())
    setNoteText("")
    // Re-select to refresh
    const updatedAlert = alerts.find((a) => a.id === selectedAlert.id)
    if (updatedAlert) setSelectedAlert({ ...updatedAlert, notes: [...updatedAlert.notes, noteText.trim()] })
  }

  return (
    <AppShell openAlertCount={openAlertCount}>
      <div className="flex flex-col overflow-hidden h-full">
        {/* Header */}
        <header className="flex items-center justify-between border-b border-border/50 px-6 py-3">
          <div className="flex items-center gap-4">
            <h1 className="text-lg font-semibold tracking-tight text-foreground">
              Alerts
            </h1>
            <Badge variant="secondary" className="gap-1 text-xs">
              <AlertTriangle className="size-3" />
              {statusCounts.open} open
            </Badge>
          </div>
        </header>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6">
          <div className="flex flex-col gap-6">
            {/* Status cards */}
            <div className="grid gap-4 sm:grid-cols-3">
              {[
                { label: "Open", value: statusCounts.open, icon: Clock, color: "text-warning", bg: "bg-warning/10" },
                { label: "Reviewed", value: statusCounts.reviewed, icon: CheckCircle2, color: "text-success", bg: "bg-success/10" },
                { label: "Dismissed", value: statusCounts.dismissed, icon: XCircle, color: "text-muted-foreground", bg: "bg-muted" },
              ].map((s) => (
                <Card key={s.label} className="border-border/50 bg-card">
                  <CardContent className="flex items-center gap-4 p-4">
                    <div className={cn("flex size-10 items-center justify-center rounded-lg", s.bg)}>
                      <s.icon className={cn("size-5", s.color)} />
                    </div>
                    <div>
                      <p className="text-2xl font-bold text-foreground">{s.value}</p>
                      <p className="text-xs text-muted-foreground">{s.label}</p>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            {/* Filters */}
            <div className="flex items-center gap-3">
              <Filter className="size-4 text-muted-foreground" />
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-36 bg-input/50">
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Statuses</SelectItem>
                  <SelectItem value="open">Open</SelectItem>
                  <SelectItem value="reviewed">Reviewed</SelectItem>
                  <SelectItem value="dismissed">Dismissed</SelectItem>
                </SelectContent>
              </Select>
              <Select value={riskFilter} onValueChange={setRiskFilter}>
                <SelectTrigger className="w-36 bg-input/50">
                  <SelectValue placeholder="Risk" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Risks</SelectItem>
                  <SelectItem value="high">High</SelectItem>
                  <SelectItem value="medium">Medium</SelectItem>
                  <SelectItem value="low">Low</SelectItem>
                </SelectContent>
              </Select>
              <span className="text-xs text-muted-foreground ml-auto">
                {filtered.length} alerts
              </span>
            </div>

            {/* Alert table */}
            <div className="rounded-lg border border-border/50 bg-card">
              <Table>
                <TableHeader>
                  <TableRow className="hover:bg-transparent border-border/50">
                    <TableHead className="text-xs text-muted-foreground font-medium">Alert ID</TableHead>
                    <TableHead className="text-xs text-muted-foreground font-medium">Transaction</TableHead>
                    <TableHead className="text-xs text-muted-foreground font-medium">Risk Score</TableHead>
                    <TableHead className="text-xs text-muted-foreground font-medium">Status</TableHead>
                    <TableHead className="text-xs text-muted-foreground font-medium">Assigned To</TableHead>
                    <TableHead className="text-xs text-muted-foreground font-medium">Created</TableHead>
                    <TableHead className="text-xs text-muted-foreground font-medium">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filtered.slice(0, 20).map((alert) => {
                    const risk = getRiskLevel(alert.fraudProbability)
                    const assignee = alert.assignedTo
                      ? demoUsers.find((u) => u.id === alert.assignedTo)
                      : null
                    return (
                      <TableRow key={alert.id} className="border-border/30">
                        <TableCell className="text-xs font-mono text-foreground">
                          {alert.id}
                        </TableCell>
                        <TableCell className="text-xs font-mono text-muted-foreground">
                          {alert.transactionId}
                        </TableCell>
                        <TableCell>
                          <span
                            className={cn(
                              "text-xs font-mono font-medium",
                              risk === "high" && "text-destructive",
                              risk === "medium" && "text-warning",
                              risk === "low" && "text-success"
                            )}
                          >
                            {(alert.fraudProbability * 100).toFixed(0)}%
                          </span>
                        </TableCell>
                        <TableCell>
                          <Badge
                            className={cn(
                              "text-[10px] uppercase tracking-wide border-0",
                              alert.status === "open" && "bg-warning/15 text-warning",
                              alert.status === "reviewed" && "bg-success/15 text-success",
                              alert.status === "dismissed" && "bg-muted text-muted-foreground"
                            )}
                          >
                            {alert.status}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-xs text-muted-foreground">
                          {assignee ? assignee.displayName : "Unassigned"}
                        </TableCell>
                        <TableCell className="text-xs text-muted-foreground">
                          {new Date(alert.createdAt).toLocaleDateString("en-US", {
                            month: "short",
                            day: "numeric",
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </TableCell>
                        <TableCell>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="size-7"
                            onClick={() => setSelectedAlert(alert)}
                          >
                            <Eye className="size-3.5" />
                            <span className="sr-only">View alert details</span>
                          </Button>
                        </TableCell>
                      </TableRow>
                    )
                  })}
                </TableBody>
              </Table>
            </div>
          </div>
        </div>
      </div>

      {/* Alert detail dialog */}
      <Dialog open={!!selectedAlert} onOpenChange={(v) => !v && setSelectedAlert(null)}>
        <DialogContent className="max-w-2xl bg-card border-border/50 max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-3 text-foreground">
              <span className="font-mono">{selectedAlert?.id}</span>
              {selectedAlert && (
                <Badge
                  className={cn(
                    "text-[10px] uppercase tracking-wide border-0",
                    selectedAlert.status === "open" && "bg-warning/15 text-warning",
                    selectedAlert.status === "reviewed" && "bg-success/15 text-success",
                    selectedAlert.status === "dismissed" && "bg-muted text-muted-foreground"
                  )}
                >
                  {selectedAlert.status}
                </Badge>
              )}
            </DialogTitle>
          </DialogHeader>

          {selectedAlert && (
            <div className="flex flex-col gap-5">
              {/* Transaction info */}
              {selectedTx && (
                <div className="grid grid-cols-3 gap-4">
                  {[
                    { label: "Amount", value: formatCurrency(selectedTx.amount) },
                    { label: "Card", value: selectedTx.cardId },
                    { label: "Location", value: selectedTx.location },
                    { label: "Category", value: selectedTx.merchantCategory },
                    { label: "Risk Score", value: `${(selectedAlert.fraudProbability * 100).toFixed(1)}%` },
                    { label: "Model", value: selectedPred?.modelVersion ?? "N/A" },
                  ].map((item) => (
                    <div key={item.label} className="flex flex-col gap-0.5">
                      <span className="text-[10px] uppercase tracking-wider text-muted-foreground">
                        {item.label}
                      </span>
                      <span className="text-sm font-medium text-foreground">{item.value}</span>
                    </div>
                  ))}
                </div>
              )}

              {/* XAI Chart */}
              {explanationData.length > 0 && (
                <div className="flex flex-col gap-2">
                  <span className="text-xs font-medium text-muted-foreground">
                    Feature Contributions
                  </span>
                  <div className="h-48">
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
                          width={110}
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
              )}

              <Separator className="bg-border/50" />

              {/* Workflow actions */}
              <div className="flex flex-col gap-3">
                <span className="text-xs font-medium text-muted-foreground">Actions</span>
                <div className="flex flex-wrap items-center gap-2">
                  {selectedAlert.status !== "reviewed" && (
                    <Button
                      size="sm"
                      variant="secondary"
                      className="gap-1.5 text-xs"
                      onClick={() => {
                        updateAlertStatus(selectedAlert.id, "reviewed")
                        setSelectedAlert({ ...selectedAlert, status: "reviewed" })
                      }}
                    >
                      <CheckCircle2 className="size-3" />
                      Mark Reviewed
                    </Button>
                  )}
                  {selectedAlert.status !== "dismissed" && (
                    <Button
                      size="sm"
                      variant="secondary"
                      className="gap-1.5 text-xs"
                      onClick={() => {
                        updateAlertStatus(selectedAlert.id, "dismissed")
                        setSelectedAlert({ ...selectedAlert, status: "dismissed" })
                      }}
                    >
                      <XCircle className="size-3" />
                      Dismiss
                    </Button>
                  )}
                  {selectedAlert.status !== "open" && (
                    <Button
                      size="sm"
                      variant="secondary"
                      className="gap-1.5 text-xs"
                      onClick={() => {
                        updateAlertStatus(selectedAlert.id, "open")
                        setSelectedAlert({ ...selectedAlert, status: "open" })
                      }}
                    >
                      <Clock className="size-3" />
                      Reopen
                    </Button>
                  )}
                  <Select
                    value={selectedAlert.assignedTo ?? "unassigned"}
                    onValueChange={(v) => {
                      const userId = v === "unassigned" ? null : v
                      assignAlert(selectedAlert.id, userId)
                      setSelectedAlert({ ...selectedAlert, assignedTo: userId })
                    }}
                  >
                    <SelectTrigger className="w-44 h-8 text-xs bg-input/50">
                      <UserPlus className="size-3 mr-1" />
                      <SelectValue placeholder="Assign to..." />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="unassigned">Unassigned</SelectItem>
                      {demoUsers.map((u) => (
                        <SelectItem key={u.id} value={u.id}>
                          {u.displayName}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <Separator className="bg-border/50" />

              {/* Notes */}
              <div className="flex flex-col gap-3">
                <span className="text-xs font-medium text-muted-foreground">
                  Notes ({selectedAlert.notes.length})
                </span>
                {selectedAlert.notes.length > 0 && (
                  <div className="flex flex-col gap-2">
                    {selectedAlert.notes.map((note, i) => (
                      <div
                        key={i}
                        className="rounded-md bg-muted/50 px-3 py-2 text-xs text-foreground"
                      >
                        {note}
                      </div>
                    ))}
                  </div>
                )}
                <div className="flex gap-2">
                  <Textarea
                    placeholder="Add a note..."
                    value={noteText}
                    onChange={(e) => setNoteText(e.target.value)}
                    className="min-h-16 bg-input/50 text-xs"
                  />
                </div>
                <Button
                  size="sm"
                  onClick={handleAddNote}
                  disabled={!noteText.trim()}
                  className="gap-1.5 text-xs self-end"
                >
                  <MessageSquare className="size-3" />
                  Add Note
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </AppShell>
  )
}
