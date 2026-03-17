import { v4 as uuidv4 } from 'uuid';
import {
  AccountType, Currency, Transaction, TransactionType,
  AccountSummary, Result, InterestRates, ok, err,
} from './types';

// ── Constants ─────────────────────────────────────────────────────────────────

const INTEREST_RATES: InterestRates = {
  Checking: 0.01,   // 1% p.a.
  Savings:  0.07,   // 7% p.a.
  Business: 0.03,   // 3% p.a.
};

const WITHDRAWAL_FEES: Record<AccountType, number> = {
  Checking: 0,
  Savings:  50,    // KES 50 fee per withdrawal
  Business: 100,
};

// ── Account class ─────────────────────────────────────────────────────────────

export class BankAccount {
  private readonly _accountNumber: string;
  private readonly _type: AccountType;
  private readonly _currency: Currency;
  private readonly _createdAt: Date;
  private _balance: number;
  private _transactions: Transaction[] = [];
  private _frozen: boolean = false;

  constructor(
    private readonly _owner: string,
    type: AccountType,
    initialDeposit: number,
    currency: Currency = 'KES',
  ) {
    if (initialDeposit < 0) throw new Error('Initial deposit cannot be negative');
    this._accountNumber = `ACC-${uuidv4().split('-')[0].toUpperCase()}`;
    this._type     = type;
    this._currency = currency;
    this._balance  = initialDeposit;
    this._createdAt = new Date();

    if (initialDeposit > 0) {
      this._logTransaction('deposit', initialDeposit, 'Initial deposit');
    }
  }

  // ── Getters ─────────────────────────────────────────────────────────────────

  get accountNumber(): string { return this._accountNumber; }
  get owner(): string         { return this._owner; }
  get type(): AccountType     { return this._type; }
  get currency(): Currency    { return this._currency; }
  get balance(): number       { return this._balance; }
  get isFrozen(): boolean     { return this._frozen; }

  // ── Operations ───────────────────────────────────────────────────────────────

  deposit(amount: number, description = 'Deposit'): Result<number> {
    if (this._frozen) return err('Account is frozen');
    if (amount <= 0)  return err('Deposit amount must be positive');
    if (amount > 10_000_000) return err('Amount exceeds single transaction limit');

    this._balance += amount;
    this._logTransaction('deposit', amount, description);
    return ok(this._balance);
  }

  withdraw(amount: number, description = 'Withdrawal'): Result<number> {
    if (this._frozen) return err('Account is frozen');
    if (amount <= 0)  return err('Withdrawal amount must be positive');

    const fee = WITHDRAWAL_FEES[this._type];
    const total = amount + fee;

    if (total > this._balance) {
      return err(`Insufficient funds. Balance: ${this._fmt(this._balance)}, Required: ${this._fmt(total)} (incl. ${this._fmt(fee)} fee)`);
    }

    this._balance -= total;
    this._logTransaction('withdrawal', amount, description);
    if (fee > 0) this._logTransaction('fee', fee, `Withdrawal fee`);
    return ok(this._balance);
  }

  applyMonthlyInterest(): number {
    if (this._frozen || this._balance <= 0) return 0;
    const annual = INTEREST_RATES[this._type];
    const monthly = (this._balance * annual) / 12;
    this._balance += monthly;
    this._logTransaction('interest', monthly, `Monthly interest (${(annual * 100).toFixed(1)}% p.a.)`);
    return monthly;
  }

  freeze(): void  { this._frozen = true; }
  unfreeze(): void { this._frozen = false; }

  // ── Info ─────────────────────────────────────────────────────────────────────

  getTransactions(limit?: number): Transaction[] {
    const sorted = [...this._transactions].reverse();
    return limit ? sorted.slice(0, limit) : sorted;
  }

  getSummary(): AccountSummary {
    return {
      accountNumber:    this._accountNumber,
      type:             this._type,
      currency:         this._currency,
      balance:          this._balance,
      transactionCount: this._transactions.length,
      createdAt:        this._createdAt,
    };
  }

  printStatement(): void {
    const line = '─'.repeat(60);
    console.log(`\n${line}`);
    console.log(`  ACCOUNT STATEMENT — ${this._owner}`);
    console.log(`  Account : ${this._accountNumber} (${this._type})`);
    console.log(`  Balance : ${this._fmt(this._balance)}`);
    console.log(line);
    console.log(`  ${'Date'.padEnd(12)} ${'Type'.padEnd(12)} ${'Amount'.padStart(12)} ${'Balance'.padStart(12)}`);
    console.log(`  ${'-'.repeat(52)}`);
    this._transactions.forEach(t => {
      const date = t.timestamp.toLocaleDateString('en-KE');
      const sign = ['withdrawal', 'fee'].includes(t.type) ? '-' : '+';
      console.log(
        `  ${date.padEnd(12)} ${t.type.padEnd(12)} ${(sign + this._fmt(t.amount)).padStart(12)} ${this._fmt(t.balanceAfter).padStart(12)}`
      );
    });
    console.log(line + '\n');
  }

  // ── Private ───────────────────────────────────────────────────────────────────

  private _logTransaction(type: TransactionType, amount: number, description: string): void {
    this._transactions.push({
      id:           uuidv4(),
      type,
      amount,
      currency:     this._currency,
      description,
      timestamp:    new Date(),
      balanceAfter: this._balance,
    });
  }

  private _fmt(n: number): string {
    return `${this._currency} ${n.toLocaleString('en-KE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  }
}
