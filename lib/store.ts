"use client"

import { useSyncExternalStore } from "react"
import {
  type Transaction,
  type Alert,
  type FraudPrediction,
  type Settings,
  generateInitialData,
  generateTransaction,
  generatePrediction,
  generateAlert,
} from "./fraud-data"

interface Store {
  transactions: Transaction[]
  alerts: Alert[]
  predictions: FraudPrediction[]
  settings: Settings
}

const emptyStore: Store = {
  transactions: [],
  alerts: [],
  predictions: [],
  settings: { fraudThreshold: 0.6 },
}

let store: Store | null = null
let listeners: Set<() => void> = new Set()

function getStore(): Store {
  if (!store) {
    if (typeof window === "undefined") return emptyStore
    const { transactions, predictions, alerts } = generateInitialData(60)
    store = {
      transactions,
      predictions,
      alerts,
      settings: { fraudThreshold: 0.6 },
    }
  }
  return store
}

function emitChange() {
  listeners.forEach((l) => l())
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

// Actions
export function addTransaction() {
  const s = getStore()
  const tx = generateTransaction()
  const pred = generatePrediction(tx)
  s.transactions = [tx, ...s.transactions]
  s.predictions = [pred, ...s.predictions]
  if (tx.fraudProbability >= s.settings.fraudThreshold) {
    const alert = generateAlert(tx)
    s.alerts = [alert, ...s.alerts]
  }
  emitChange()
  return tx
}

export function updateAlertStatus(alertId: string, status: Alert["status"]) {
  const s = getStore()
  s.alerts = s.alerts.map((a) =>
    a.id === alertId ? { ...a, status, updatedAt: new Date() } : a
  )
  emitChange()
}

export function assignAlert(alertId: string, userId: string | null) {
  const s = getStore()
  s.alerts = s.alerts.map((a) =>
    a.id === alertId ? { ...a, assignedTo: userId, updatedAt: new Date() } : a
  )
  emitChange()
}

export function addAlertNote(alertId: string, note: string) {
  const s = getStore()
  s.alerts = s.alerts.map((a) =>
    a.id === alertId
      ? { ...a, notes: [...a.notes, note], updatedAt: new Date() }
      : a
  )
  emitChange()
}

export function updateThreshold(threshold: number) {
  const s = getStore()
  s.settings = { ...s.settings, fraudThreshold: threshold }
  emitChange()
}

// Hooks
export function useTransactions(): Transaction[] {
  return useSyncExternalStore(
    subscribe,
    () => getStore().transactions,
    () => emptyStore.transactions
  )
}

export function useAlerts(): Alert[] {
  return useSyncExternalStore(
    subscribe,
    () => getStore().alerts,
    () => emptyStore.alerts
  )
}

export function usePredictions(): FraudPrediction[] {
  return useSyncExternalStore(
    subscribe,
    () => getStore().predictions,
    () => emptyStore.predictions
  )
}

export function useSettings(): Settings {
  return useSyncExternalStore(
    subscribe,
    () => getStore().settings,
    () => emptyStore.settings
  )
}

export function useAlert(alertId: string): Alert | undefined {
  const alerts = useAlerts()
  return alerts.find((a) => a.id === alertId)
}

export function usePrediction(transactionId: string): FraudPrediction | undefined {
  const predictions = usePredictions()
  return predictions.find((p) => p.transactionId === transactionId)
}
