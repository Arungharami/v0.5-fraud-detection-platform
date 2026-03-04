"use client"

import { useState } from "react"
import { Save, Users, Sliders, Shield, Database, Brain } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { Slider } from "@/components/ui/slider"
import { Switch } from "@/components/ui/switch"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { AppShell } from "@/components/app-shell"
import { useSettings, useAlerts, updateThreshold } from "@/lib/store"
import { demoUsers } from "@/lib/fraud-data"
import { cn } from "@/lib/utils"

export function AdminPage() {
  const settings = useSettings()
  const alerts = useAlerts()
  const openAlertCount = alerts.filter((a) => a.status === "open").length
  const [threshold, setThreshold] = useState(settings.fraudThreshold)
  const [saved, setSaved] = useState(false)
  const [emailAlerts, setEmailAlerts] = useState(true)
  const [autoAssign, setAutoAssign] = useState(false)

  function handleSaveThreshold() {
    updateThreshold(threshold)
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  return (
    <AppShell openAlertCount={openAlertCount}>
      <div className="flex flex-col overflow-hidden h-full">
        <header className="flex items-center justify-between border-b border-border/50 px-6 py-3">
          <h1 className="text-lg font-semibold tracking-tight text-foreground">
            Settings
          </h1>
          <Badge variant="secondary" className="text-xs gap-1">
            <Shield className="size-3" />
            Admin
          </Badge>
        </header>

        <div className="flex-1 overflow-y-auto p-6">
          <div className="flex flex-col gap-6 max-w-3xl">
            {/* Fraud Threshold */}
            <Card className="border-border/50 bg-card">
              <CardHeader className="pb-3">
                <div className="flex items-center gap-2">
                  <Sliders className="size-4 text-primary" />
                  <CardTitle className="text-sm font-medium text-foreground">
                    Fraud Detection Threshold
                  </CardTitle>
                </div>
                <p className="text-xs text-muted-foreground">
                  Transactions with a fraud probability above this threshold will automatically generate alerts.
                </p>
              </CardHeader>
              <CardContent className="flex flex-col gap-4">
                <div className="flex flex-col gap-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-muted-foreground">Threshold</span>
                    <span className="text-sm font-mono font-bold text-foreground">
                      {(threshold * 100).toFixed(0)}%
                    </span>
                  </div>
                  <Slider
                    value={[threshold]}
                    onValueChange={([v]) => setThreshold(v)}
                    min={0.1}
                    max={0.95}
                    step={0.05}
                    className="w-full"
                  />
                  <div className="flex justify-between text-[10px] text-muted-foreground">
                    <span>10% (More alerts)</span>
                    <span>95% (Fewer alerts)</span>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    size="sm"
                    onClick={handleSaveThreshold}
                    className="gap-1.5 text-xs"
                  >
                    <Save className="size-3" />
                    Save Threshold
                  </Button>
                  {saved && (
                    <span className="text-xs text-success font-medium">
                      Saved successfully
                    </span>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Notification Settings */}
            <Card className="border-border/50 bg-card">
              <CardHeader className="pb-3">
                <div className="flex items-center gap-2">
                  <Bell className="size-4 text-primary" />
                  <CardTitle className="text-sm font-medium text-foreground">
                    Notifications
                  </CardTitle>
                </div>
              </CardHeader>
              <CardContent className="flex flex-col gap-4">
                <div className="flex items-center justify-between">
                  <div className="flex flex-col gap-0.5">
                    <span className="text-sm text-foreground">Email Alerts</span>
                    <span className="text-xs text-muted-foreground">
                      Send email notifications for new high-risk alerts
                    </span>
                  </div>
                  <Switch checked={emailAlerts} onCheckedChange={setEmailAlerts} />
                </div>
                <Separator className="bg-border/50" />
                <div className="flex items-center justify-between">
                  <div className="flex flex-col gap-0.5">
                    <span className="text-sm text-foreground">Auto-Assign Alerts</span>
                    <span className="text-xs text-muted-foreground">
                      Automatically assign new alerts using round-robin
                    </span>
                  </div>
                  <Switch checked={autoAssign} onCheckedChange={setAutoAssign} />
                </div>
              </CardContent>
            </Card>

            {/* Model Info */}
            <Card className="border-border/50 bg-card">
              <CardHeader className="pb-3">
                <div className="flex items-center gap-2">
                  <Brain className="size-4 text-primary" />
                  <CardTitle className="text-sm font-medium text-foreground">
                    Model Configuration
                  </CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid gap-4 sm:grid-cols-2">
                  {[
                    { label: "Model Type", value: "LSTM (Long Short-Term Memory)" },
                    { label: "Version", value: "LSTM-v2.4.1" },
                    { label: "Last Trained", value: "Feb 28, 2026" },
                    { label: "Training Dataset", value: "2.4M transactions" },
                    { label: "Feature Count", value: "14 features" },
                    { label: "Latency (p95)", value: "12ms" },
                  ].map((item) => (
                    <div key={item.label} className="flex flex-col gap-0.5">
                      <span className="text-[10px] uppercase tracking-wider text-muted-foreground">
                        {item.label}
                      </span>
                      <span className="text-sm text-foreground">{item.value}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Team Members */}
            <Card className="border-border/50 bg-card">
              <CardHeader className="pb-3">
                <div className="flex items-center gap-2">
                  <Users className="size-4 text-primary" />
                  <CardTitle className="text-sm font-medium text-foreground">
                    Team Members
                  </CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex flex-col gap-3">
                  {demoUsers.map((user) => (
                    <div
                      key={user.id}
                      className="flex items-center gap-3 rounded-lg bg-muted/30 p-3"
                    >
                      <Avatar className="size-8">
                        <AvatarFallback className="bg-primary/20 text-primary text-xs">
                          {user.avatar}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex flex-1 flex-col">
                        <span className="text-sm font-medium text-foreground">
                          {user.displayName}
                        </span>
                        <span className="text-xs text-muted-foreground">
                          {user.email}
                        </span>
                      </div>
                      <Badge
                        variant="secondary"
                        className={cn(
                          "text-[10px] uppercase tracking-wide",
                          user.role === "admin" && "bg-primary/15 text-primary border-0"
                        )}
                      >
                        {user.role}
                      </Badge>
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

function Bell(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" />
      <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" />
    </svg>
  )
}
