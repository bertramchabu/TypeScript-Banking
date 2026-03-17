// ── Types & Interfaces ────────────────────────────────────────────────────────

export type AccountType = 'Checking' | 'Savings' | 'Business';
export type TransactionType = 'deposit' | 'withdrawal' | 'transfer' | 'fee' | 'interest';
export type Currency = 'KES' | 'USD' | 'EUR' | 'GBP';

export interface Transaction {
  id: string;
  type: TransactionType;
  amount: number;
  currency: Currency;
  description: string;
  timestamp: Date;
  balanceAfter: number;
}

export interface AccountSummary {
  accountNumber: string;
  type: AccountType;
  currency: Currency;
  balance: number;
  transactionCount: number;
  createdAt: Date;
}

// Generic Result type — avoids throwing for predictable errors
export type Result<T, E = string> =
  | { ok: true;  value: T }
  | { ok: false; error: E };

export function ok<T>(value: T): Result<T> {
  return { ok: true, value };
}

export function err<T>(error: string): Result<T> {
  return { ok: false, error };
}

// Interest rate config — mapped type
export type InterestRates = Record<AccountType, number>;
