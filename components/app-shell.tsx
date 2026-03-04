"use client"

import { useState, type ReactNode } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  LayoutDashboard,
  Bell,
  BarChart3,
  Settings,
  Shield,
  ChevronLeft,
  ChevronRight,
  LogOut,
  Search,
  Command,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { Badge } from "@/components/ui/badge"

const navItems = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard, description: "Overview & monitoring" },
  { href: "/alerts", label: "Alerts", icon: Bell, badgeCount: 0, description: "Fraud case management" },
  { href: "/analytics", label: "Analytics", icon: BarChart3, description: "Reports & insights" },
  { href: "/admin", label: "Settings", icon: Settings, description: "Configuration" },
]

interface AppShellProps {
  children: ReactNode
  openAlertCount?: number
}

export function AppShell({ children, openAlertCount = 0 }: AppShellProps) {
  const [collapsed, setCollapsed] = useState(false)
  const pathname = usePathname()

  return (
    <TooltipProvider delayDuration={0}>
      <div className="flex h-screen overflow-hidden bg-background">
        {/* Sidebar */}
        <aside
          className={cn(
            "flex h-full flex-col border-r border-sidebar-border/60 bg-sidebar transition-all duration-300 ease-in-out",
            collapsed ? "w-[68px]" : "w-[240px]"
          )}
        >
          {/* Logo area */}
          <div className="flex h-16 items-center gap-3 border-b border-sidebar-border/60 px-4">
            <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary/90 shadow-lg shadow-primary/20">
              <Shield className="size-[18px] text-primary-foreground" />
            </div>
            {!collapsed && (
              <div className="flex flex-col">
                <span className="text-[13px] font-semibold text-sidebar-foreground tracking-tight">
                  SentinelPay
                </span>
                <span className="text-[10px] text-muted-foreground leading-none">
                  Fraud Detection
                </span>
              </div>
            )}
          </div>

          {/* Search hint */}
          {!collapsed && (
            <div className="mx-3 mt-3">
              <div className="flex items-center gap-2 rounded-lg border border-sidebar-border/60 bg-sidebar-accent/50 px-3 py-2 text-muted-foreground">
                <Search className="size-3.5" />
                <span className="flex-1 text-xs">Search...</span>
                <kbd className="flex items-center gap-0.5 rounded border border-sidebar-border/80 bg-sidebar px-1.5 py-0.5 text-[10px] font-mono text-muted-foreground">
                  <Command className="size-2.5" />K
                </kbd>
              </div>
            </div>
          )}

          {/* Nav */}
          <nav className="flex flex-1 flex-col gap-0.5 p-3 pt-3">
            {!collapsed && (
              <span className="mb-1 px-3 text-[10px] font-medium uppercase tracking-widest text-muted-foreground/60">
                Navigation
              </span>
            )}
            {navItems.map((item) => {
              const isActive = pathname === item.href
              const showBadge = item.href === "/alerts" && openAlertCount > 0
              return (
                <Tooltip key={item.href}>
                  <TooltipTrigger asChild>
                    <Link
                      href={item.href}
                      className={cn(
                        "group relative flex items-center gap-3 rounded-lg px-3 py-2.5 text-[13px] font-medium transition-all duration-200",
                        isActive
                          ? "bg-primary/10 text-primary shadow-sm"
                          : "text-muted-foreground hover:bg-sidebar-accent/80 hover:text-sidebar-foreground"
                      )}
                    >
                      {isActive && (
                        <div className="absolute left-0 top-1/2 h-5 w-[3px] -translate-y-1/2 rounded-r-full bg-primary" />
                      )}
                      <item.icon className={cn(
                        "size-[18px] shrink-0 transition-colors",
                        isActive ? "text-primary" : "text-muted-foreground group-hover:text-sidebar-foreground"
                      )} />
                      {!collapsed && <span className="flex-1">{item.label}</span>}
                      {showBadge && !collapsed && (
                        <Badge
                          className="h-5 min-w-5 justify-center rounded-full border-0 bg-destructive/90 px-1.5 text-[10px] font-semibold text-destructive-foreground"
                        >
                          {openAlertCount}
                        </Badge>
                      )}
                      {showBadge && collapsed && (
                        <span className="absolute right-2 top-2 size-2 rounded-full bg-destructive shadow-lg shadow-destructive/30" />
                      )}
                    </Link>
                  </TooltipTrigger>
                  {collapsed && (
                    <TooltipContent side="right" className="font-medium">
                      <div className="flex flex-col gap-0.5">
                        <span>{item.label}</span>
                        {showBadge && (
                          <span className="text-[10px] text-muted-foreground">
                            {openAlertCount} open alerts
                          </span>
                        )}
                      </div>
                    </TooltipContent>
                  )}
                </Tooltip>
              )
            })}
          </nav>

          {/* Bottom section */}
          <div className="border-t border-sidebar-border/60 p-3">
            <div
              className={cn(
                "flex items-center gap-3 rounded-lg p-2 transition-colors hover:bg-sidebar-accent/60",
                collapsed && "justify-center p-1.5"
              )}
            >
              <Avatar className="size-8 ring-2 ring-sidebar-border/60">
                <AvatarFallback className="bg-primary/15 text-primary text-xs font-semibold">
                  SC
                </AvatarFallback>
              </Avatar>
              {!collapsed && (
                <div className="flex flex-1 flex-col">
                  <span className="text-[13px] font-medium text-sidebar-foreground">Sarah Chen</span>
                  <span className="text-[10px] text-muted-foreground">Admin</span>
                </div>
              )}
              {!collapsed && (
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Link href="/login">
                      <Button variant="ghost" size="icon" className="size-8 text-muted-foreground hover:text-foreground hover:bg-sidebar-accent">
                        <LogOut className="size-4" />
                        <span className="sr-only">Log out</span>
                      </Button>
                    </Link>
                  </TooltipTrigger>
                  <TooltipContent>Log out</TooltipContent>
                </Tooltip>
              )}
            </div>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setCollapsed(!collapsed)}
              className="mt-1.5 h-8 w-full text-muted-foreground hover:text-foreground hover:bg-sidebar-accent"
            >
              {collapsed ? <ChevronRight className="size-4" /> : <ChevronLeft className="size-4" />}
              <span className="sr-only">{collapsed ? "Expand sidebar" : "Collapse sidebar"}</span>
            </Button>
          </div>
        </aside>

        {/* Main content */}
        <main className="flex flex-1 flex-col overflow-hidden">
          {children}
        </main>
      </div>
    </TooltipProvider>
  )
}
