# Banking System — TypeScript

A type-safe banking system built with TypeScript demonstrating OOP, generics, union types, mapped types, and the Result pattern for error handling without exceptions.

## Features

- Open Checking, Savings, and Business accounts
- Deposits, withdrawals (with per-type fees), and account-to-account transfers
- Automatic rollback if transfer deposit fails
- Freeze/unfreeze accounts
- Monthly interest calculation (type-specific rates)
- Full transaction history with balance tracking
- Formatted account statements
- Bank-level overview with total assets
- `Result<T>` type for type-safe error handling (no try/catch needed)

## Tech Stack

- **TypeScript 5** — strict mode, all type-safety features enabled
- **ts-node** — run TypeScript directly without compiling
- **uuid** — unique transaction and account IDs
- **Node.js** — runtime

## How to Run

```bash
npm install
npm start
```

To compile to JavaScript:
```bash
npm run build
npm run run:js
```

## Project Structure

```
src/
├── types.ts    # Interfaces, union types, generic Result<T>, mapped types
├── account.ts  # BankAccount class — all account operations
├── bank.ts     # Bank class — manages accounts, transfers, reports
└── main.ts     # Demo: full banking simulation
```

## TypeScript Concepts Demonstrated

| Concept | Where Used |
|---------|-----------|
| `interface` | `Transaction`, `AccountSummary` |
| Union types | `AccountType`, `TransactionType`, `Currency` |
| Generic types | `Result<T, E>` for type-safe error handling |
| Mapped types | `Record<AccountType, number>` for rates/fees |
| `private readonly` | Encapsulation in `BankAccount` |
| Getters | `balance`, `owner`, `accountNumber` |
| `Map<K, V>` | Account registry in `Bank` class |
| Strict null checks | All Results handled before using `.value` |
| Discriminated unions | `Result` type with `ok: true/false` |

## Interest Rates

| Account Type | Annual Rate |
|-------------|-------------|
| Savings | 7.0% |
| Business | 3.0% |
| Checking | 1.0% |

## What I Learned

- TypeScript `strict` mode catches bugs at compile time
- Discriminated union types (`Result<T>`) are safer than throwing exceptions
- Generic classes and functions for reusable type-safe code
- `private readonly` vs `private` — enforcing immutability
- Mapped types: `Record<K, V>` for typed key-value configs
