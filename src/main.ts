import { Bank } from './bank';

// ── Demo: Strathmore Savings Bank ─────────────────────────────────────────────

const bank = new Bank('Strathmore Savings Bank');

console.log('\n' + '═'.repeat(60));
console.log('  STRATHMORE SAVINGS BANK — TypeScript Demo');
console.log('═'.repeat(60));

// 1. Open accounts
console.log('\n── 1. Opening Accounts ────────────────────────────────');

const aliceRes = bank.openAccount('Alice Wanjiku',  'Savings',  50_000, 'KES');
const bobRes   = bank.openAccount('Bob Otieno',     'Checking', 25_000, 'KES');
const corpRes  = bank.openAccount('TechCorp Kenya', 'Business', 500_000, 'KES');

if (!aliceRes.ok || !bobRes.ok || !corpRes.ok) {
  console.error('Failed to open accounts');
  process.exit(1);
}

const alice = aliceRes.value;
const bob   = bobRes.value;
const corp  = corpRes.value;

console.log(`  Opened: ${alice.accountNumber} — ${alice.owner} (${alice.type})`);
console.log(`  Opened: ${bob.accountNumber}   — ${bob.owner} (${bob.type})`);
console.log(`  Opened: ${corp.accountNumber}  — ${corp.owner} (${corp.type})`);

// 2. Deposits & Withdrawals
console.log('\n── 2. Transactions ────────────────────────────────────');

const dep1 = alice.deposit(30_000, 'Salary — March 2026');
console.log(`  Alice deposit KES 30,000: ${dep1.ok ? `Balance → ${dep1.value.toLocaleString()}` : dep1.error}`);

const dep2 = bob.deposit(15_000, 'Freelance payment');
console.log(`  Bob deposit KES 15,000: ${dep2.ok ? `Balance → ${dep2.value.toLocaleString()}` : dep2.error}`);

const wd1 = bob.withdraw(5_000, 'Rent payment');
console.log(`  Bob withdraw KES 5,000: ${wd1.ok ? `Balance → ${wd1.value.toLocaleString()}` : wd1.error}`);

// Failed withdrawal
const wd2 = bob.withdraw(999_999, 'Attempt overspend');
console.log(`  Bob withdraw KES 999,999: ${wd2.ok ? 'Success' : `REJECTED — ${wd2.error}`}`);

// 3. Transfer
console.log('\n── 3. Transfer ────────────────────────────────────────');

const transfer = bank.transfer(corp.accountNumber, alice.accountNumber, 100_000);
if (transfer.ok) {
  console.log(`  Transferred KES 100,000: Corp → Alice`);
  console.log(`  Corp balance: ${transfer.value.from.toLocaleString()}`);
  console.log(`  Alice balance: ${transfer.value.to.toLocaleString()}`);
} else {
  console.log(`  Transfer failed: ${transfer.error}`);
}

// 4. Account freeze
console.log('\n── 4. Freeze / Unfreeze ───────────────────────────────');
bob.freeze();
const frozenWd = bob.withdraw(1_000, 'Should fail');
console.log(`  Bob withdraw while frozen: ${frozenWd.ok ? 'Success' : `REJECTED — ${frozenWd.error}`}`);
bob.unfreeze();
console.log(`  Bob account unfrozen`);

// 5. Month-end interest
console.log('\n── 5. Month-End Processing ────────────────────────────');
bank.processMonthEnd();

// 6. List all accounts
console.log('── 6. Account Overview ────────────────────────────────');
bank.listAccounts();

// 7. Statements
alice.printStatement();
bob.printStatement();

// 8. Typed result handling demo
console.log('── 7. Result<T> Type Demo ─────────────────────────────');
const lookupResult = bank.getAccount('ACC-DOESNOTEXIST');
if (!lookupResult.ok) {
  console.log(`  Type-safe error: "${lookupResult.error}"`);
  console.log(`  No exception thrown — handled with Result<T> type\n`);
}

console.log('  Demo complete. TypeScript kept everything type-safe!');
console.log('═'.repeat(60) + '\n');
