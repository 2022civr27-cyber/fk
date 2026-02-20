// ===============================
// 🔹 Transaction Types
// ===============================

export enum TransactionType {
  CASH_OUT = "CASH_OUT",
  TRANSFER = "TRANSFER",
  PAYMENT = "PAYMENT",
  CASH_IN = "CASH_IN",
  DEBIT = "DEBIT",
}

// ===============================
// 🔹 Transaction Data Interface
// ===============================

export interface TransactionData {
  id: string;
  timestamp: Date;

  amount: number;
  type: TransactionType;

  oldbalanceOrg: number;
  newbalanceOrig: number;
  oldbalanceDest: number;
  newbalanceDest: number;

  // 🔹 Behavioral Features
  hour: number;
  device: number;
  location: number;
  frequency: number;
}

// ===============================
// 🔹 Optional AI Source Links
// ===============================

export interface GroundingLink {
  uri: string;
  title: string;
}

// ===============================
// 🔹 Prediction Result
// ===============================

export interface PredictionResult {
  // Backend prediction: "Fraud ❌" | "Not Fraud ✅"
  prediction: string;

  // Main frontend probability (0 - 1)
  probability: number;

  // Raw backend probability (0 - 100)
  ml_probability?: number;

  // Backend risk score
  risk_score: number;

  // Gemini AI explanation
  reasoning?: string;

  // Optional external links
  sources?: GroundingLink[];

  // AI Risk breakdown
  riskMetrics?: {
    velocity: number;
    anomaly: number;
    behavioral: number;
  };
}

// ===============================
// 🔹 History Storage
// ===============================

export interface HistoryItem {
  data: TransactionData;
  result: PredictionResult;
}

// ===============================
// 🔹 Chat Messages
// ===============================

export interface ChatMessage {
  role: "user" | "model";
  text: string;
}
