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
  ShieldAlert,
  Send,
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
import { Card, CardContent } from "@/components/ui/card"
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
    const updatedAlert = alerts.find((a) => a.id === selectedAlert.id)
    if (updatedAlert) setSelectedAlert({ ...updatedAlert, notes: [...updatedAlert.notes, noteText.trim()] })
  }

  return (
    <AppShell openAlertCount={openAlertCount}>
      <div className="flex flex-col overflow-hidden h-full">
        {/* Header */}
        <header className="flex items-center justify-between border-b border-border/40 px-6 lg:px-8 py-4">
          <div className="flex items-center gap-4">
            <div className="flex flex-col gap-0.5">
              <h1 className="text-xl font-semibold tracking-tight text-foreground">
                Alerts
              </h1>
              <p className="text-xs text-muted-foreground flex items-center gap-1.5">
                <ShieldAlert className="size-3" />
                Fraud case management & investigation
              </p>
            </div>
            {statusCounts.open > 0 && (
              <Badge className="gap-1.5 text-xs bg-destructive/10 text-destructive border-destructive/20 font-semibold rounded-full px-3">
                <AlertTriangle className="size-3" />
                {statusCounts.open} open
              </Badge>
            )}
          </div>
        </header>

        {/* Content */}
        <div className="flex-1 overflow-y-auto">
          <div className="flex flex-col gap-6 p-6 lg:p-8">
            {/* Status cards */}
            <div className="grid gap-4 sm:grid-cols-3">
              {[
                { label: "Open", desc: "Needs attention", value: statusCounts.open, icon: Clock, color: "text-warning", bg: "bg-warning/8", border: "border-warning/15" },
                { label: "Reviewed", desc: "Investigated", value: statusCounts.reviewed, icon: CheckCircle2, color: "text-success", bg: "bg-success/8", border: "border-success/15" },
                { label: "Dismissed", desc: "False positives", value: statusCounts.dismissed, icon: XCircle, color: "text-muted-foreground", bg: "bg-muted/40", border: "border-border/60" },
              ].map((s) => (
                <Card key={s.label} className={cn("overflow-hidden border", s.border)}>
                  <CardContent className="flex items-center gap-4 p-5">
                    <div className={cn("flex size-11 items-center justify-center rounded-xl", s.bg)}>
                      <s.icon className={cn("size-5", s.color)} />
                    </div>
                    <div className="flex flex-col">
                      <p className="text-2xl font-bold tracking-tight text-foreground">{s.value}</p>
                      <p className="text-xs font-medium text-muted-foreground">{s.label}</p>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            {/* Filters */}
            <div className="flex items-center gap-3 rounded-xl border border-border/40 bg-card/50 p-3">
              <Filter className="size-4 text-muted-foreground/60" />
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-40 h-9 bg-secondary/50 border-border/60 text-xs">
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
                <SelectTrigger className="w-40 h-9 bg-secondary/50 border-border/60 text-xs">
                  <SelectValue placeholder="Risk Level" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Risk Levels</SelectItem>
                  <SelectItem value="high">High Risk</SelectItem>
                  <SelectItem value="medium">Medium Risk</SelectItem>
                  <SelectItem value="low">Low Risk</SelectItem>
                </SelectContent>
              </Select>
              <span className="text-xs text-muted-foreground ml-auto tabular-nums">
                <span className="font-medium text-foreground">{filtered.length}</span> alerts
              </span>
            </div>

            {/* Alert table */}
            <div className="rounded-xl border border-border/60 bg-card/50 overflow-hidden">
              <Table>
                <TableHeader>
                  <TableRow className="hover:bg-transparent border-border/40 bg-muted/20">
                    <TableHead className="text-[11px] text-muted-foreground font-semibold uppercase tracking-wider h-10">Alert ID</TableHead>
                    <TableHead className="text-[11px] text-muted-foreground font-semibold uppercase tracking-wider h-10">Transaction</TableHead>
                    <TableHead className="text-[11px] text-muted-foreground font-semibold uppercase tracking-wider h-10">Risk Score</TableHead>
                    <TableHead className="text-[11px] text-muted-foreground font-semibold uppercase tracking-wider h-10">Status</TableHead>
                    <TableHead className="text-[11px] text-muted-foreground font-semibold uppercase tracking-wider h-10">Assigned To</TableHead>
                    <TableHead className="text-[11px] text-muted-foreground font-semibold uppercase tracking-wider h-10">Created</TableHead>
                    <TableHead className="text-[11px] text-muted-foreground font-semibold uppercase tracking-wider h-10 w-10"></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filtered.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={7} className="h-32 text-center">
                        <div className="flex flex-col items-center gap-2 text-muted-foreground">
                          <CheckCircle2 className="size-8 opacity-30" />
                          <p className="text-sm font-medium">All clear</p>
                          <p className="text-xs">No alerts match your current filters</p>
                        </div>
                      </TableCell>
                    </TableRow>
                  ) : (
                    filtered.slice(0, 20).map((alert, i) => {
                      const risk = getRiskLevel(alert.fraudProbability)
                      const assignee = alert.assignedTo
                        ? demoUsers.find((u) => u.id === alert.assignedTo)
                        : null
                      return (
                        <TableRow
                          key={alert.id}
                          className={cn(
                            "border-border/30 cursor-pointer transition-colors duration-150",
                            alert.status === "open" && risk === "high" ? "hover:bg-destructive/5" : "hover:bg-accent/60",
                            i % 2 === 0 ? "bg-transparent" : "bg-muted/5"
                          )}
                          onClick={() => setSelectedAlert(alert)}
                        >
                          <TableCell className="text-xs font-mono font-medium text-foreground py-3">
                            {alert.id}
                          </TableCell>
                          <TableCell className="text-xs font-mono text-muted-foreground py-3">
                            {alert.transactionId}
                          </TableCell>
                          <TableCell className="py-3">
                            <div className="flex items-center gap-2">
                              <div className="h-1.5 w-10 overflow-hidden rounded-full bg-muted/60">
                                <div
                                  className={cn(
                                    "h-full rounded-full",
                                    risk === "high" && "bg-destructive",
                                    risk === "medium" && "bg-warning",
                                    risk === "low" && "bg-success"
                                  )}
                                  style={{ width: `${alert.fraudProbability * 100}%` }}
                                />
                              </div>
                              <span
                                className={cn(
                                  "text-xs font-mono font-semibold tabular-nums",
                                  risk === "high" && "text-destructive",
                                  risk === "medium" && "text-warning",
                                  risk === "low" && "text-success"
                                )}
                              >
                                {(alert.fraudProbability * 100).toFixed(0)}%
                              </span>
                            </div>
                          </TableCell>
                          <TableCell className="py-3">
                            <Badge
                              className={cn(
                                "text-[10px] font-semibold uppercase tracking-wider border-0 rounded-md",
                                alert.status === "open" && "bg-warning/12 text-warning",
                                alert.status === "reviewed" && "bg-success/12 text-success",
                                alert.status === "dismissed" && "bg-muted/60 text-muted-foreground"
                              )}
                            >
                              {alert.status}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-xs text-muted-foreground py-3">
                            {assignee ? (
                              <span className="flex items-center gap-1.5">
                                <span className="flex size-5 items-center justify-center rounded-full bg-primary/15 text-[9px] font-semibold text-primary">
                                  {assignee.avatar}
                                </span>
                                {assignee.displayName}
                              </span>
                            ) : (
                              <span className="text-muted-foreground/50">Unassigned</span>
                            )}
                          </TableCell>
                          <TableCell className="text-xs text-muted-foreground tabular-nums py-3">
                            {new Date(alert.createdAt).toLocaleDateString("en-US", {
                              month: "short",
                              day: "numeric",
                              hour: "2-digit",
                              minute: "2-digit",
                            })}
                          </TableCell>
                          <TableCell className="py-3">
                            <Button
                              variant="ghost"
                              size="icon"
                              className="size-7 text-muted-foreground/40 hover:text-foreground"
                              onClick={(e) => {
                                e.stopPropagation()
                                setSelectedAlert(alert)
                              }}
                            >
                              <Eye className="size-3.5" />
                              <span className="sr-only">View alert details</span>
                            </Button>
                          </TableCell>
                        </TableRow>
                      )
                    })
                  )}
                </TableBody>
              </Table>
            </div>
          </div>
        </div>
      </div>

      {/* Alert detail dialog */}
      <Dialog open={!!selectedAlert} onOpenChange={(v) => !v && setSelectedAlert(null)}>
        <DialogContent className="max-w-2xl bg-card border-border/50 max-h-[85vh] overflow-y-auto p-0">
          <DialogHeader className="p-6 pb-4">
            <DialogTitle className="flex items-center gap-3 text-foreground">
              <span className="font-mono text-base">{selectedAlert?.id}</span>
              {selectedAlert && (
                <Badge
                  className={cn(
                    "text-[10px] font-semibold uppercase tracking-wider border-0 rounded-md",
                    selectedAlert.status === "open" && "bg-warning/12 text-warning",
                    selectedAlert.status === "reviewed" && "bg-success/12 text-success",
                    selectedAlert.status === "dismissed" && "bg-muted/60 text-muted-foreground"
                  )}
                >
                  {selectedAlert.status}
                </Badge>
              )}
            </DialogTitle>
          </DialogHeader>

          {selectedAlert && (
            <div className="flex flex-col gap-5 px-6 pb-6">
              {/* Transaction info */}
              {selectedTx && (
                <div className="grid grid-cols-3 gap-3">
                  {[
                    { label: "Amount", value: formatCurrency(selectedTx.amount) },
                    { label: "Card", value: selectedTx.cardId },
                    { label: "Location", value: selectedTx.location },
                    { label: "Category", value: selectedTx.merchantCategory },
                    { label: "Risk Score", value: `${(selectedAlert.fraudProbability * 100).toFixed(1)}%` },
                    { label: "Model", value: selectedPred?.modelVersion ?? "N/A" },
                  ].map((item) => (
                    <div key={item.label} className="flex flex-col gap-0.5 rounded-lg bg-muted/25 p-3">
                      <span className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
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
                  <span className="text-xs font-semibold text-foreground">
                    Feature Contributions
                  </span>
                  <div className="h-52 rounded-lg bg-muted/15 p-3">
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
              )}

              <Separator className="bg-border/40" />

              {/* Workflow actions */}
              <div className="flex flex-col gap-3">
                <span className="text-xs font-semibold text-foreground">Actions</span>
                <div className="flex flex-wrap items-center gap-2">
                  {selectedAlert.status !== "reviewed" && (
                    <Button
                      size="sm"
                      variant="outline"
                      className="gap-1.5 text-xs h-8 border-success/30 text-success hover:bg-success/10 hover:text-success"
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
                      variant="outline"
                      className="gap-1.5 text-xs h-8 border-border/60 text-muted-foreground hover:text-foreground"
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
                      variant="outline"
                      className="gap-1.5 text-xs h-8 border-warning/30 text-warning hover:bg-warning/10 hover:text-warning"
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
                    <SelectTrigger className="w-48 h-8 text-xs bg-secondary/50 border-border/60">
                      <UserPlus className="size-3 mr-1.5" />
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

              <Separator className="bg-border/40" />

              {/* Notes */}
              <div className="flex flex-col gap-3">
                <span className="text-xs font-semibold text-foreground">
                  Audit Trail ({selectedAlert.notes.length})
                </span>
                {selectedAlert.notes.length > 0 && (
                  <div className="flex flex-col gap-2">
                    {selectedAlert.notes.map((note, i) => (
                      <div
                        key={i}
                        className="flex gap-3 rounded-lg bg-muted/25 px-3 py-2.5"
                      >
                        <div className="flex size-6 shrink-0 items-center justify-center rounded-full bg-primary/15 text-[9px] font-semibold text-primary mt-0.5">
                          SC
                        </div>
                        <p className="text-xs text-foreground leading-relaxed">{note}</p>
                      </div>
                    ))}
                  </div>
                )}
                <div className="flex gap-2">
                  <Textarea
                    placeholder="Add a note to the audit trail..."
                    value={noteText}
                    onChange={(e) => setNoteText(e.target.value)}
                    className="min-h-20 bg-secondary/50 text-xs border-border/60 resize-none placeholder:text-muted-foreground/40"
                  />
                </div>
                <Button
                  size="sm"
                  onClick={handleAddNote}
                  disabled={!noteText.trim()}
                  className="gap-1.5 text-xs self-end h-8 px-4 shadow-lg shadow-primary/15"
                >
                  <Send className="size-3" />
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
