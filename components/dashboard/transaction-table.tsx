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
import { Search, ChevronLeft, ChevronRight } from "lucide-react"
import {
  type Transaction,
  getRiskLevel,
  formatCurrency,
} from "@/lib/fraud-data"

interface TransactionTableProps {
  transactions: Transaction[]
  onViewTransaction?: (tx: Transaction) => void
}

const PAGE_SIZE = 15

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
    <div className="flex flex-col gap-3">
      <div className="flex items-center gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search transactions..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value)
              setPage(0)
            }}
            className="pl-9 bg-input/50"
          />
        </div>
        <span className="text-xs text-muted-foreground">
          {filtered.length} transactions
        </span>
      </div>

      <div className="rounded-lg border border-border/50 bg-card">
        <Table>
          <TableHeader>
            <TableRow className="hover:bg-transparent border-border/50">
              <TableHead className="text-xs text-muted-foreground font-medium">Time</TableHead>
              <TableHead className="text-xs text-muted-foreground font-medium">ID</TableHead>
              <TableHead className="text-xs text-muted-foreground font-medium">Card</TableHead>
              <TableHead className="text-xs text-muted-foreground font-medium">Amount</TableHead>
              <TableHead className="text-xs text-muted-foreground font-medium">Location</TableHead>
              <TableHead className="text-xs text-muted-foreground font-medium">Category</TableHead>
              <TableHead className="text-xs text-muted-foreground font-medium">Risk Score</TableHead>
              <TableHead className="text-xs text-muted-foreground font-medium">Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {paginated.map((tx) => {
              const risk = getRiskLevel(tx.fraudProbability)
              return (
                <TableRow
                  key={tx.id}
                  className="cursor-pointer border-border/30 hover:bg-accent/50"
                  onClick={() => onViewTransaction?.(tx)}
                >
                  <TableCell className="text-xs text-muted-foreground font-mono">
                    {new Date(tx.time).toLocaleTimeString("en-US", {
                      hour: "2-digit",
                      minute: "2-digit",
                      second: "2-digit",
                    })}
                  </TableCell>
                  <TableCell className="text-xs font-mono text-foreground">
                    {tx.id}
                  </TableCell>
                  <TableCell className="text-xs font-mono text-muted-foreground">
                    {tx.cardId}
                  </TableCell>
                  <TableCell className="text-xs font-medium text-foreground">
                    {formatCurrency(tx.amount, tx.currency)}
                  </TableCell>
                  <TableCell className="text-xs text-muted-foreground">
                    {tx.location}
                  </TableCell>
                  <TableCell className="text-xs text-muted-foreground">
                    {tx.merchantCategory}
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <div className="h-1.5 w-16 overflow-hidden rounded-full bg-muted">
                        <div
                          className={cn(
                            "h-full rounded-full transition-all",
                            risk === "low" && "bg-success",
                            risk === "medium" && "bg-warning",
                            risk === "high" && "bg-destructive"
                          )}
                          style={{ width: `${tx.fraudProbability * 100}%` }}
                        />
                      </div>
                      <span
                        className={cn(
                          "text-xs font-mono font-medium",
                          risk === "low" && "text-success",
                          risk === "medium" && "text-warning",
                          risk === "high" && "text-destructive"
                        )}
                      >
                        {(tx.fraudProbability * 100).toFixed(0)}%
                      </span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant={risk === "high" ? "destructive" : "secondary"}
                      className={cn(
                        "text-[10px] uppercase tracking-wide",
                        risk === "low" && "bg-success/15 text-success border-0",
                        risk === "medium" && "bg-warning/15 text-warning border-0",
                        risk === "high" && "bg-destructive/15 text-destructive border-0"
                      )}
                    >
                      {risk}
                    </Badge>
                  </TableCell>
                </TableRow>
              )
            })}
          </TableBody>
        </Table>
      </div>

      {totalPages > 1 && (
        <div className="flex items-center justify-between">
          <span className="text-xs text-muted-foreground">
            Page {page + 1} of {totalPages}
          </span>
          <div className="flex items-center gap-1">
            <Button
              variant="ghost"
              size="icon"
              className="size-7"
              onClick={() => setPage(Math.max(0, page - 1))}
              disabled={page === 0}
            >
              <ChevronLeft className="size-3.5" />
              <span className="sr-only">Previous page</span>
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="size-7"
              onClick={() => setPage(Math.min(totalPages - 1, page + 1))}
              disabled={page >= totalPages - 1}
            >
              <ChevronRight className="size-3.5" />
              <span className="sr-only">Next page</span>
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}
