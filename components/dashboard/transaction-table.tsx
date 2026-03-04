"use client"

import { useState } from "react"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { cn } from "@/lib/utils"
import {
  Search,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  MapPin,
  CreditCard,
} from "lucide-react"
import {
  type Transaction,
  getRiskLevel,
  formatCurrency,
} from "@/lib/fraud-data"

interface TransactionTableProps {
  transactions: Transaction[]
  onViewTransaction?: (tx: Transaction) => void
}

const PAGE_SIZE = 12

export function TransactionTable({ transactions, onViewTransaction }: TransactionTableProps) {
  const [search, setSearch] = useState("")
  const [page, setPage] = useState(0)

  const filtered = transactions.filter(
    (tx) =>
      tx.id.toLowerCase().includes(search.toLowerCase()) ||
      tx.cardId.toLowerCase().includes(search.toLowerCase()) ||
      tx.location.toLowerCase().includes(search.toLowerCase()) ||
      tx.merchantCategory.toLowerCase().includes(search.toLowerCase())
  )

  const totalPages = Math.ceil(filtered.length / PAGE_SIZE)
  const paginated = filtered.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE)

  return (
    <div className="flex flex-col gap-4">
      {/* Search bar */}
      <div className="flex items-center gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground/60" />
          <Input
            placeholder="Search by ID, card, location, or category..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value)
              setPage(0)
            }}
            className="pl-10 h-10 bg-secondary/50 border-border/60 placeholder:text-muted-foreground/40"
          />
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs text-muted-foreground">
            Showing <span className="font-medium text-foreground">{paginated.length}</span> of{" "}
            <span className="font-medium text-foreground">{filtered.length}</span> transactions
          </span>
        </div>
      </div>

      {/* Table */}
      <div className="rounded-xl border border-border/60 bg-card/50 overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="hover:bg-transparent border-border/40 bg-muted/20">
              <TableHead className="text-[11px] text-muted-foreground font-semibold uppercase tracking-wider h-10">Time</TableHead>
              <TableHead className="text-[11px] text-muted-foreground font-semibold uppercase tracking-wider h-10">Transaction</TableHead>
              <TableHead className="text-[11px] text-muted-foreground font-semibold uppercase tracking-wider h-10">Amount</TableHead>
              <TableHead className="text-[11px] text-muted-foreground font-semibold uppercase tracking-wider h-10">Location</TableHead>
              <TableHead className="text-[11px] text-muted-foreground font-semibold uppercase tracking-wider h-10">Category</TableHead>
              <TableHead className="text-[11px] text-muted-foreground font-semibold uppercase tracking-wider h-10">Risk Score</TableHead>
              <TableHead className="text-[11px] text-muted-foreground font-semibold uppercase tracking-wider h-10">Status</TableHead>
              <TableHead className="text-[11px] text-muted-foreground font-semibold uppercase tracking-wider h-10 w-10"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {paginated.length === 0 ? (
              <TableRow>
                <TableCell colSpan={8} className="h-32 text-center">
                  <div className="flex flex-col items-center gap-2 text-muted-foreground">
                    <CreditCard className="size-8 opacity-30" />
                    <p className="text-sm">No transactions found</p>
                    <p className="text-xs">Try adjusting your search or start a simulation</p>
                  </div>
                </TableCell>
              </TableRow>
            ) : (
              paginated.map((tx, i) => {
                const risk = getRiskLevel(tx.fraudProbability)
                return (
                  <TableRow
                    key={tx.id}
                    className={cn(
                      "cursor-pointer border-border/30 transition-colors duration-150",
                      risk === "high" ? "hover:bg-destructive/5" : "hover:bg-accent/60",
                      i % 2 === 0 ? "bg-transparent" : "bg-muted/5"
                    )}
                    onClick={() => onViewTransaction?.(tx)}
                  >
                    <TableCell className="text-xs text-muted-foreground font-mono tabular-nums py-3">
                      {new Date(tx.time).toLocaleTimeString("en-US", {
                        hour: "2-digit",
                        minute: "2-digit",
                        second: "2-digit",
                      })}
                    </TableCell>
                    <TableCell className="py-3">
                      <div className="flex flex-col">
                        <span className="text-xs font-mono font-medium text-foreground">{tx.id}</span>
                        <span className="text-[10px] font-mono text-muted-foreground/60">{tx.cardId}</span>
                      </div>
                    </TableCell>
                    <TableCell className="text-sm font-semibold text-foreground tabular-nums py-3">
                      {formatCurrency(tx.amount, tx.currency)}
                    </TableCell>
                    <TableCell className="py-3">
                      <span className="flex items-center gap-1 text-xs text-muted-foreground">
                        <MapPin className="size-3 shrink-0 opacity-40" />
                        {tx.location}
                      </span>
                    </TableCell>
                    <TableCell className="py-3">
                      <span className="inline-flex items-center rounded-md bg-muted/50 px-2 py-0.5 text-[11px] font-medium text-muted-foreground">
                        {tx.merchantCategory}
                      </span>
                    </TableCell>
                    <TableCell className="py-3">
                      <div className="flex items-center gap-2.5">
                        <div className="h-1.5 w-14 overflow-hidden rounded-full bg-muted/60">
                          <div
                            className={cn(
                              "h-full rounded-full transition-all duration-500",
                              risk === "low" && "bg-success",
                              risk === "medium" && "bg-warning",
                              risk === "high" && "bg-destructive"
                            )}
                            style={{ width: `${tx.fraudProbability * 100}%` }}
                          />
                        </div>
                        <span
                          className={cn(
                            "text-xs font-mono font-semibold tabular-nums",
                            risk === "low" && "text-success",
                            risk === "medium" && "text-warning",
                            risk === "high" && "text-destructive"
                          )}
                        >
                          {(tx.fraudProbability * 100).toFixed(0)}%
                        </span>
                      </div>
                    </TableCell>
                    <TableCell className="py-3">
                      <Badge
                        className={cn(
                          "text-[10px] font-semibold uppercase tracking-wider border-0 rounded-md px-2",
                          risk === "low" && "bg-success/12 text-success",
                          risk === "medium" && "bg-warning/12 text-warning",
                          risk === "high" && "bg-destructive/12 text-destructive"
                        )}
                      >
                        {risk}
                      </Badge>
                    </TableCell>
                    <TableCell className="py-3">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="size-7 text-muted-foreground/40 hover:text-foreground"
                        onClick={(e) => {
                          e.stopPropagation()
                          onViewTransaction?.(tx)
                        }}
                      >
                        <ExternalLink className="size-3.5" />
                        <span className="sr-only">View details</span>
                      </Button>
                    </TableCell>
                  </TableRow>
                )
              })
            )}
          </TableBody>
        </Table>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between px-1">
          <span className="text-xs text-muted-foreground tabular-nums">
            Page <span className="font-medium text-foreground">{page + 1}</span> of{" "}
            <span className="font-medium text-foreground">{totalPages}</span>
          </span>
          <div className="flex items-center gap-1">
            <Button
              variant="outline"
              size="icon"
              className="size-8 border-border/60"
              onClick={() => setPage(Math.max(0, page - 1))}
              disabled={page === 0}
            >
              <ChevronLeft className="size-4" />
              <span className="sr-only">Previous page</span>
            </Button>
            {/* Page numbers */}
            <div className="flex items-center gap-0.5 px-1">
              {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                let pageNum: number
                if (totalPages <= 5) {
                  pageNum = i
                } else if (page < 3) {
                  pageNum = i
                } else if (page > totalPages - 4) {
                  pageNum = totalPages - 5 + i
                } else {
                  pageNum = page - 2 + i
                }
                return (
                  <Button
                    key={pageNum}
                    variant={pageNum === page ? "default" : "ghost"}
                    size="icon"
                    className={cn(
                      "size-8 text-xs",
                      pageNum === page && "bg-primary/15 text-primary hover:bg-primary/20"
                    )}
                    onClick={() => setPage(pageNum)}
                  >
                    {pageNum + 1}
                  </Button>
                )
              })}
            </div>
            <Button
              variant="outline"
              size="icon"
              className="size-8 border-border/60"
              onClick={() => setPage(Math.min(totalPages - 1, page + 1))}
              disabled={page >= totalPages - 1}
            >
              <ChevronRight className="size-4" />
              <span className="sr-only">Next page</span>
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}
