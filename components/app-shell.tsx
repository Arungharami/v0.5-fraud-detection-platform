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
  User,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { Badge } from "@/components/ui/badge"

const navItems = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard },
  { href: "/alerts", label: "Alerts", icon: Bell, badgeCount: 0 },
  { href: "/analytics", label: "Analytics", icon: BarChart3 },
  { href: "/admin", label: "Settings", icon: Settings },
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
            "flex h-full flex-col border-r border-sidebar-border bg-sidebar transition-all duration-300",
            collapsed ? "w-16" : "w-60"
          )}
        >
          {/* Logo area */}
          <div className="flex h-14 items-center gap-2 border-b border-sidebar-border px-4">
            <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary">
              <Shield className="size-4 text-primary-foreground" />
            </div>
            {!collapsed && (
              <span className="text-sm font-semibold text-sidebar-foreground tracking-tight">
                SentinelPay
              </span>
            )}
          </div>

          {/* Nav */}
          <nav className="flex flex-1 flex-col gap-1 p-2">
            {navItems.map((item) => {
              const isActive = pathname === item.href
              const showBadge = item.href === "/alerts" && openAlertCount > 0
              return (
                <Tooltip key={item.href}>
                  <TooltipTrigger asChild>
                    <Link
                      href={item.href}
                      className={cn(
                        "group relative flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors",
                        isActive
                          ? "bg-sidebar-accent text-sidebar-primary"
                          : "text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-foreground"
                      )}
                    >
                      <item.icon className="size-4 shrink-0" />
                      {!collapsed && <span>{item.label}</span>}
                      {showBadge && !collapsed && (
                        <Badge
                          variant="destructive"
                          className="ml-auto h-5 min-w-5 justify-center rounded-full px-1.5 text-[10px]"
                        >
                          {openAlertCount}
                        </Badge>
                      )}
                      {showBadge && collapsed && (
                        <span className="absolute right-1.5 top-1.5 size-2 rounded-full bg-destructive" />
                      )}
                    </Link>
                  </TooltipTrigger>
                  {collapsed && (
                    <TooltipContent side="right" className="font-medium">
                      {item.label}
                      {showBadge && ` (${openAlertCount})`}
                    </TooltipContent>
                  )}
                </Tooltip>
              )
            })}
          </nav>

          {/* Bottom section */}
          <div className="border-t border-sidebar-border p-2">
            <div className={cn("flex items-center gap-3 rounded-md px-3 py-2", collapsed && "justify-center px-0")}>
              <Avatar className="size-7">
                <AvatarFallback className="bg-primary/20 text-primary text-xs">
                  SC
                </AvatarFallback>
              </Avatar>
              {!collapsed && (
                <div className="flex flex-1 flex-col">
                  <span className="text-xs font-medium text-sidebar-foreground">Sarah Chen</span>
                  <span className="text-[10px] text-muted-foreground">Admin</span>
                </div>
              )}
              {!collapsed && (
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Link href="/login">
                      <Button variant="ghost" size="icon" className="size-7 text-muted-foreground hover:text-foreground">
                        <LogOut className="size-3.5" />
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
              className="mt-1 w-full text-muted-foreground hover:text-foreground"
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
