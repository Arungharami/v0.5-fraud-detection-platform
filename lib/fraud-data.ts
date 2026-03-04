// Types
export interface Transaction {
  id: string
  cardId: string
  amount: number
  currency: string
  time: Date
  location: string
  merchantCategory: string
  fraudProbability: number
  isFraud: boolean
  status: "pending" | "scored" | "flagged"
}

export interface FraudPrediction {
  transactionId: string
  fraudProbability: number
  isFraud: boolean
  modelVersion: string
  explanations: Record<string, number>
  createdAt: Date
}

export interface Alert {
  id: string
  transactionId: string
  transaction?: Transaction
  fraudProbability: number
  status: "open" | "reviewed" | "dismissed"
  assignedTo: string | null
  notes: string[]
  createdAt: Date
  updatedAt: Date
}

export interface User {
  id: string
  displayName: string
  email: string
  role: "admin" | "analyst"
  avatar?: string
}

export interface Settings {
  fraudThreshold: number
}

// Demo users
export const demoUsers: User[] = [
  { id: "u1", displayName: "Sarah Chen", email: "sarah.chen@sentinelpay.io", role: "admin", avatar: "SC" },
  { id: "u2", displayName: "Marcus Rivera", email: "m.rivera@sentinelpay.io", role: "analyst", avatar: "MR" },
  { id: "u3", displayName: "Aisha Patel", email: "a.patel@sentinelpay.io", role: "analyst", avatar: "AP" },
]

// Merchant categories
const merchantCategories = [
  "Electronics", "Grocery", "Restaurant", "Gas Station", "Online Retail",
  "Travel", "Entertainment", "Healthcare", "ATM Withdrawal", "Wire Transfer",
  "Jewelry", "Luxury Goods", "Digital Services", "Subscription",
]

// Locations
const locations = [
  "New York, US", "London, UK", "Tokyo, JP", "Berlin, DE", "Sydney, AU",
  "Toronto, CA", "Singapore, SG", "Dubai, AE", "Paris, FR", "Mumbai, IN",
  "Lagos, NG", "Sao Paulo, BR", "Hong Kong, HK", "Seoul, KR", "Amsterdam, NL",
]

// Feature names for XAI
const featureNames = [
  "transaction_amount", "time_since_last_tx", "distance_from_home",
  "merchant_risk_score", "velocity_1h", "velocity_24h",
  "amount_deviation", "foreign_transaction", "device_fingerprint_match",
  "card_present", "recurring_merchant", "pca_component_1",
  "pca_component_2", "pca_component_3",
]

function maskCardId(raw: string): string {
  return `****-****-****-${raw.slice(-4)}`
}

function randomBetween(min: number, max: number): number {
  return Math.random() * (max - min) + min
}

function generateCardNumber(): string {
  const digits = Array.from({ length: 16 }, () => Math.floor(Math.random() * 10)).join("")
  return maskCardId(digits)
}

function generateExplanations(fraudProb: number): Record<string, number> {
  const explanations: Record<string, number> = {}
  const shuffled = [...featureNames].sort(() => Math.random() - 0.5)
  const count = 8 + Math.floor(Math.random() * 4)

  for (let i = 0; i < count && i < shuffled.length; i++) {
    const direction = Math.random() < (fraudProb > 0.5 ? 0.7 : 0.3) ? 1 : -1
    explanations[shuffled[i]] = parseFloat((direction * randomBetween(0.01, 0.35)).toFixed(3))
  }
  return explanations
}

let txCounter = 1000

export function generateTransaction(): Transaction {
  txCounter++
  const isFraud = Math.random() < 0.12
  const fraudProbability = isFraud
    ? parseFloat(randomBetween(0.65, 0.99).toFixed(3))
    : parseFloat(randomBetween(0.01, 0.45).toFixed(3))

  const amount = isFraud
    ? parseFloat(randomBetween(500, 15000).toFixed(2))
    : parseFloat(randomBetween(5, 800).toFixed(2))

  return {
    id: `TX-${txCounter}`,
    cardId: generateCardNumber(),
    amount,
    currency: "USD",
    time: new Date(Date.now() - Math.floor(Math.random() * 3600000)),
    location: locations[Math.floor(Math.random() * locations.length)],
    merchantCategory: merchantCategories[Math.floor(Math.random() * merchantCategories.length)],
    fraudProbability,
    isFraud,
    status: isFraud ? "flagged" : "scored",
  }
}

export function generatePrediction(tx: Transaction): FraudPrediction {
  return {
    transactionId: tx.id,
    fraudProbability: tx.fraudProbability,
    isFraud: tx.isFraud,
    modelVersion: "LSTM-v2.4.1",
    explanations: generateExplanations(tx.fraudProbability),
    createdAt: new Date(),
  }
}

export function generateAlert(tx: Transaction): Alert {
  return {
    id: `ALT-${tx.id.replace("TX-", "")}`,
    transactionId: tx.id,
    transaction: tx,
    fraudProbability: tx.fraudProbability,
    status: "open",
    assignedTo: null,
    notes: [],
    createdAt: new Date(tx.time),
    updatedAt: new Date(tx.time),
  }
}

// Generate initial dataset
export function generateInitialData(count: number = 50) {
  const transactions: Transaction[] = []
  const predictions: FraudPrediction[] = []
  const alerts: Alert[] = []

  for (let i = 0; i < count; i++) {
    const tx = generateTransaction()
    tx.time = new Date(Date.now() - (count - i) * 120000) // spread over time
    transactions.push(tx)
    predictions.push(generatePrediction(tx))
    if (tx.fraudProbability >= 0.6) {
      const alert = generateAlert(tx)
      // randomly assign some
      if (Math.random() < 0.4) {
        alert.assignedTo = demoUsers[Math.floor(Math.random() * demoUsers.length)].id
      }
      // randomly review some
      if (Math.random() < 0.3) {
        alert.status = "reviewed"
        alert.notes.push("Verified with cardholder - confirmed legitimate purchase.")
      } else if (Math.random() < 0.15) {
        alert.status = "dismissed"
        alert.notes.push("False positive - recurring subscription detected.")
      }
      alerts.push(alert)
    }
  }

  return { transactions, predictions, alerts }
}

// Time-series data for analytics
export function generateTimeSeriesData(hours: number = 24) {
  const data = []
  const now = new Date()
  for (let i = hours; i >= 0; i--) {
    const time = new Date(now.getTime() - i * 3600000)
    const total = Math.floor(randomBetween(80, 200))
    const fraudulent = Math.floor(randomBetween(5, 25))
    data.push({
      time: time.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" }),
      legitimate: total - fraudulent,
      fraudulent,
      total,
    })
  }
  return data
}

// Distribution data for analytics
export function generateDistributionData() {
  const buckets = [
    "0.0-0.1", "0.1-0.2", "0.2-0.3", "0.3-0.4", "0.4-0.5",
    "0.5-0.6", "0.6-0.7", "0.7-0.8", "0.8-0.9", "0.9-1.0",
  ]
  return buckets.map((range) => {
    const base = parseFloat(range.split("-")[0])
    const count = base < 0.5
      ? Math.floor(randomBetween(100, 400))
      : Math.floor(randomBetween(10, 80))
    return { range, count }
  })
}

export function getRiskLevel(probability: number): "low" | "medium" | "high" {
  if (probability < 0.3) return "low"
  if (probability < 0.6) return "medium"
  return "high"
}

export function formatCurrency(amount: number, currency: string = "USD"): string {
  return new Intl.NumberFormat("en-US", { style: "currency", currency }).format(amount)
}
