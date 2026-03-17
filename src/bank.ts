import { BankAccount } from './account';
import { AccountType, Currency, Result, ok, err } from './types';

// ── Bank class — manages multiple accounts ────────────────────────────────────

export class Bank {
  private _accounts = new Map<string, BankAccount>();
  private readonly _name: string;

  constructor(name: string) {
    this._name = name;
  }

  // ── Account management ────────────────────────────────────────────────────────

  openAccount(
    owner: string,
    type: AccountType,
    initialDeposit: number,
    currency: Currency = 'KES',
  ): Result<BankAccount> {
    try {
      const account = new BankAccount(owner, type, initialDeposit, currency);
      this._accounts.set(account.accountNumber, account);
      return ok(account);
    } catch (e) {
      return err((e as Error).message);
    }
  }

  getAccount(accountNumber: string): Result<BankAccount> {
    const acc = this._accounts.get(accountNumber);
    if (!acc) return err(`Account ${accountNumber} not found`);
    return ok(acc);
  }

  closeAccount(accountNumber: string): Result<number> {
    const result = this.getAccount(accountNumber);
    if (!result.ok) return err(result.error);

    const acc = result.value;
    if (acc.balance > 0) {
      return err(`Cannot close account with remaining balance of ${acc.balance}. Please withdraw all funds first.`);
    }
    this._accounts.delete(accountNumber);
    return ok(0);
  }

  // ── Transfer between accounts ─────────────────────────────────────────────────

  transfer(fromNumber: string, toNumber: string, amount: number): Result<{ from: number; to: number }> {
    const fromRes = this.getAccount(fromNumber);
    const toRes   = this.getAccount(toNumber);

    if (!fromRes.ok) return err(fromRes.error);
    if (!toRes.ok)   return err(toRes.error);

    const from = fromRes.value;
    const to   = toRes.value;

    if (from.currency !== to.currency) {
      return err('Cannot transfer between accounts with different currencies (use exchange service)');
    }

    const withdrawResult = from.withdraw(amount, `Transfer to ${toNumber}`);
    if (!withdrawResult.ok) return err(withdrawResult.error);

    const depositResult = to.deposit(amount, `Transfer from ${fromNumber}`);
    if (!depositResult.ok) {
      // Rollback
      from.deposit(amount, 'Transfer rollback');
      return err(depositResult.error);
    }

    return ok({ from: from.balance, to: to.balance });
  }

  // ── Month-end processing ──────────────────────────────────────────────────────

  processMonthEnd(): void {
    console.log(`\n  Processing month-end interest for ${this._accounts.size} accounts...`);
    let total = 0;
    this._accounts.forEach(acc => {
      const interest = acc.applyMonthlyInterest();
      if (interest > 0) {
        console.log(`  ${acc.accountNumber} (${acc.type}): +${interest.toFixed(2)} interest`);
        total += interest;
      }
    });
    console.log(`  Total interest paid: ${total.toFixed(2)}\n`);
  }

  // ── Reports ───────────────────────────────────────────────────────────────────

  listAccounts(): void {
    const line = '─'.repeat(68);
    console.log(`\n  ${this._name} — All Accounts`);
    console.log(`  ${line}`);
    console.log(`  ${'Account'.padEnd(14)} ${'Owner'.padEnd(18)} ${'Type'.padEnd(10)} ${'Currency'.padEnd(9)} ${'Balance'.padStart(14)}`);
    console.log(`  ${'-'.repeat(65)}`);
    this._accounts.forEach(acc => {
      const s = acc.getSummary();
      console.log(
        `  ${s.accountNumber.padEnd(14)} ${acc.owner.padEnd(18)} ${s.type.padEnd(10)} ${s.currency.padEnd(9)} ${s.balance.toFixed(2).padStart(14)}`
      );
    });
    const total = [...this._accounts.values()].reduce((sum, a) => sum + a.balance, 0);
    console.log(`  ${line}`);
    console.log(`  Total deposits under management: ${total.toFixed(2)}\n`);
  }

  get accountCount(): number { return this._accounts.size; }
  get name(): string         { return this._name; }
}
