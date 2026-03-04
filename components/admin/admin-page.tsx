"use client"

import { useState } from "react"
import { Save, Users, Sliders, Shield, Brain, Bell, CheckCircle2, Cog } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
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
    setTimeout(() => setSaved(false), 2500)
  }

  return (
    <AppShell openAlertCount={openAlertCount}>
      <div className="flex flex-col overflow-hidden h-full">
        <header className="flex items-center justify-between border-b border-border/40 px-6 lg:px-8 py-4">
          <div className="flex items-center gap-4">
            <div className="flex flex-col gap-0.5">
              <h1 className="text-xl font-semibold tracking-tight text-foreground">
                Settings
              </h1>
              <p className="text-xs text-muted-foreground flex items-center gap-1.5">
                <Cog className="size-3" />
                Platform configuration & team management
              </p>
            </div>
          </div>
          <Badge className="text-xs bg-primary/10 text-primary border-primary/20 font-semibold rounded-full px-3 gap-1.5">
            <Shield className="size-3" />
            Admin
          </Badge>
        </header>

        <div className="flex-1 overflow-y-auto">
          <div className="flex flex-col gap-6 p-6 lg:p-8 max-w-3xl">
            {/* Fraud Threshold */}
            <Card className="border-border/50 bg-card/80 overflow-hidden">
              <CardHeader className="pb-3 px-6 pt-5">
                <div className="flex items-center gap-3">
                  <div className="flex size-9 items-center justify-center rounded-xl bg-primary/10">
                    <Sliders className="size-4 text-primary" />
                  </div>
                  <div>
                    <CardTitle className="text-sm font-semibold text-foreground">
                      Fraud Detection Threshold
                    </CardTitle>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      Transactions above this threshold automatically generate alerts
                    </p>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="flex flex-col gap-5 px-6 pb-5">
                <div className="flex flex-col gap-4 rounded-xl border border-border/40 p-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-muted-foreground">Current Threshold</span>
                    <span className="text-xl font-bold font-mono tabular-nums text-foreground">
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
                    <span>10% (More sensitive)</span>
                    <span>95% (Less sensitive)</span>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Button
                    size="sm"
                    onClick={handleSaveThreshold}
                    className="gap-2 text-xs h-9 px-5 font-medium shadow-lg shadow-primary/15"
                  >
                    {saved ? <CheckCircle2 className="size-3.5" /> : <Save className="size-3.5" />}
                    {saved ? "Saved" : "Save Changes"}
                  </Button>
                  {saved && (
                    <span className="text-xs text-success font-medium animate-in fade-in">
                      Threshold updated successfully
                    </span>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Notification Settings */}
            <Card className="border-border/50 bg-card/80 overflow-hidden">
              <CardHeader className="pb-3 px-6 pt-5">
                <div className="flex items-center gap-3">
                  <div className="flex size-9 items-center justify-center rounded-xl bg-warning/10">
                    <Bell className="size-4 text-warning" />
                  </div>
                  <div>
                    <CardTitle className="text-sm font-semibold text-foreground">
                      Notifications
                    </CardTitle>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      Configure how you receive alerts
                    </p>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="flex flex-col gap-0 px-6 pb-5">
                <div className="flex items-center justify-between rounded-lg p-3 hover:bg-muted/15 transition-colors">
                  <div className="flex flex-col gap-0.5">
                    <span className="text-sm font-medium text-foreground">Email Alerts</span>
                    <span className="text-xs text-muted-foreground">
                      Send email notifications for new high-risk alerts
                    </span>
                  </div>
                  <Switch checked={emailAlerts} onCheckedChange={setEmailAlerts} />
                </div>
                <Separator className="bg-border/30 my-1" />
                <div className="flex items-center justify-between rounded-lg p-3 hover:bg-muted/15 transition-colors">
                  <div className="flex flex-col gap-0.5">
                    <span className="text-sm font-medium text-foreground">Auto-Assign Alerts</span>
                    <span className="text-xs text-muted-foreground">
                      Automatically assign new alerts using round-robin
                    </span>
                  </div>
                  <Switch checked={autoAssign} onCheckedChange={setAutoAssign} />
                </div>
              </CardContent>
            </Card>

            {/* Model Info */}
            <Card className="border-border/50 bg-card/80 overflow-hidden">
              <CardHeader className="pb-3 px-6 pt-5">
                <div className="flex items-center gap-3">
                  <div className="flex size-9 items-center justify-center rounded-xl bg-chart-5/10">
                    <Brain className="size-4 text-chart-5" />
                  </div>
                  <div>
                    <CardTitle className="text-sm font-semibold text-foreground">
                      Model Configuration
                    </CardTitle>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      Active LSTM model details
                    </p>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="px-6 pb-5">
                <div className="grid gap-3 sm:grid-cols-2">
                  {[
                    { label: "Model Type", value: "LSTM (Long Short-Term Memory)" },
                    { label: "Version", value: "LSTM-v2.4.1" },
                    { label: "Last Trained", value: "Feb 28, 2026" },
                    { label: "Training Dataset", value: "2.4M transactions" },
                    { label: "Feature Count", value: "14 features" },
                    { label: "Latency (p95)", value: "12ms" },
                  ].map((item) => (
                    <div key={item.label} className="flex flex-col gap-0.5 rounded-lg bg-muted/20 p-3">
                      <span className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
                        {item.label}
                      </span>
                      <span className="text-sm font-medium text-foreground">{item.value}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Team Members */}
            <Card className="border-border/50 bg-card/80 overflow-hidden">
              <CardHeader className="pb-3 px-6 pt-5">
                <div className="flex items-center gap-3">
                  <div className="flex size-9 items-center justify-center rounded-xl bg-success/10">
                    <Users className="size-4 text-success" />
                  </div>
                  <div>
                    <CardTitle className="text-sm font-semibold text-foreground">
                      Team Members
                    </CardTitle>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {demoUsers.length} members with platform access
                    </p>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="px-6 pb-5">
                <div className="flex flex-col gap-2">
                  {demoUsers.map((user) => (
                    <div
                      key={user.id}
                      className="flex items-center gap-3 rounded-xl border border-border/30 p-3.5 transition-colors hover:bg-muted/15"
                    >
                      <Avatar className="size-9 ring-2 ring-border/40">
                        <AvatarFallback className="bg-primary/12 text-primary text-xs font-semibold">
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
                        className={cn(
                          "text-[10px] font-semibold uppercase tracking-wider border-0 rounded-md",
                          user.role === "admin"
                            ? "bg-primary/12 text-primary"
                            : "bg-muted/60 text-muted-foreground"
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
