import { addPaise, percentage, toRupees } from '../utils/decimal.utils.js';
import { BUDGET_THRESHOLDS } from '../constants/index.js';

/**
 * Central financial calculation engine.
 * All formulas live here — never duplicated in controllers.
 * All amounts are in paise (integers).
 */

// ── Income ─────────────────────────────────────────────────────────────────

export function calcTotalIncome(transactions) {
  return transactions
    .filter((t) => t.type === 'income')
    .reduce((s, t) => s + t.amount, 0);
}

export function calcReceivedIncome(transactions) {
  return transactions
    .filter((t) => t.type === 'income' && t.status !== 'expected')
    .reduce((s, t) => s + t.amount, 0);
}

export function calcExpectedIncome(transactions) {
  return transactions
    .filter((t) => t.type === 'income' && t.status === 'expected')
    .reduce((s, t) => s + t.amount, 0);
}

// ── Expenses ────────────────────────────────────────────────────────────────

export function calcTotalExpenses(transactions) {
  return transactions
    .filter((t) => t.type === 'expense')
    .reduce((s, t) => s + t.amount, 0);
}

export function calcExpensesByCategory(transactions) {
  const map = {};
  for (const t of transactions) {
    if (t.type !== 'expense') continue;
    const key = t.categoryId?.toString() || 'uncategorised';
    map[key] = (map[key] || 0) + t.amount;
  }
  return map;
}

export function calcDebtPayments(transactions) {
  return transactions
    .filter((t) => t.type === 'loan-payment')
    .reduce((s, t) => s + t.amount, 0);
}

export function calcSavingsContributions(transactions) {
  return transactions
    .filter((t) => t.type === 'savings')
    .reduce((s, t) => s + t.amount, 0);
}

export function calcInvestmentContributions(transactions) {
  return transactions
    .filter((t) => t.type === 'investment')
    .reduce((s, t) => s + t.amount, 0);
}

// ── Budget ──────────────────────────────────────────────────────────────────

export function calcBudgetAllocation(allocation, actualSpent, rolledOver = 0) {
  const planned = allocation.plannedAmount + rolledOver;
  const remaining = planned - actualSpent;
  const utilization = percentage(actualSpent, planned);
  const status = getBudgetStatus(utilization);
  return { planned, actualSpent, remaining, utilization, status };
}

export function getBudgetStatus(utilization) {
  if (utilization > 100) return 'overspent';
  if (utilization >= BUDGET_THRESHOLDS.NEAR_LIMIT) return 'near-limit';
  if (utilization >= BUDGET_THRESHOLDS.MONITOR) return 'monitor';
  return 'normal';
}

export function calcUnallocated(totalIncome, totalAllocations) {
  return totalIncome - totalAllocations;
}

export function calcRollover(allocation, actualSpent, mode) {
  if (mode === 'none') return 0;
  const available = (allocation.plannedAmount || 0) + (allocation.rolledOverAmount || 0);
  const unused = available - actualSpent;
  if (mode === 'positive') return Math.max(0, unused);
  if (mode === 'full') return unused; // may be negative (overspent carry)
  return 0;
}

export function calcBudgetTotals(allocations) {
  return allocations.reduce((s, a) => s + (a.plannedAmount || 0), 0);
}

// ── Cash flow ───────────────────────────────────────────────────────────────

export function calcCashFlow(openingBalance, inflow, outflow) {
  return {
    openingBalance,
    inflow,
    outflow,
    closingBalance: openingBalance + inflow - outflow,
  };
}

// ── Loan ────────────────────────────────────────────────────────────────────

export function calcLoanSummary(loan, txSums) {
  const principalRepaid = txSums['principal-repayment'] || 0;
  const prepayment = txSums['prepayment'] || 0;
  const interestPaid = txSums['interest-paid'] || 0;
  const interestCharged = txSums['interest-charged'] || 0;
  const moratoriumInterest = txSums['moratorium-interest'] || 0;
  const fees = txSums['fee'] || 0;

  const totalPaid = principalRepaid + prepayment + interestPaid;
  const totalPayable = loan.principalOutstanding + loan.unpaidInterest;

  return {
    principalOutstanding: loan.principalOutstanding,
    unpaidInterest: loan.unpaidInterest,
    totalPayable,
    principalRepaid,
    prepayment,
    interestPaid,
    interestCharged,
    moratoriumInterest,
    fees,
    totalPaid,
  };
}

export function calcEMI(principal, annualRate, months) {
  if (!annualRate || annualRate === 0) return Math.round(principal / months);
  const r = annualRate / 1200; // monthly rate
  const emi = (principal * r * Math.pow(1 + r, months)) / (Math.pow(1 + r, months) - 1);
  return Math.round(emi);
}

export function calcLoanPayoffMonths(principal, annualRate, monthlyPayment) {
  if (!monthlyPayment || monthlyPayment <= 0) return null;
  if (!annualRate || annualRate === 0) return Math.ceil(principal / monthlyPayment);
  const r = annualRate / 1200;
  if (monthlyPayment <= principal * r) return null; // payment insufficient
  const n = -Math.log(1 - (principal * r) / monthlyPayment) / Math.log(1 + r);
  return Math.ceil(n);
}

export function calcAmortization(principal, annualRate, months, startDate = new Date()) {
  const r = annualRate / 1200;
  const emi = calcEMI(principal, annualRate, months);
  const schedule = [];
  let balance = principal;
  const date = new Date(startDate);

  for (let i = 1; i <= months && balance > 0; i++) {
    const interest = Math.round(balance * r);
    const principalPart = Math.min(emi - interest, balance);
    balance -= principalPart;
    schedule.push({
      installment: i,
      date: new Date(date),
      emi,
      principalPart,
      interestPart: interest,
      balance: Math.max(0, balance),
    });
    date.setMonth(date.getMonth() + 1);
  }
  return schedule;
}

// ── Investments ─────────────────────────────────────────────────────────────

export function calcInvestmentPL(amountInvested, currentValuation) {
  const pnl = currentValuation - amountInvested;
  const pnlPct = percentage(pnl, amountInvested);
  return { pnl, pnlPct, isProfit: pnl >= 0 };
}

// ── Net worth ───────────────────────────────────────────────────────────────

export function calcNetWorth(assets, liabilities) {
  const totalAssets = addPaise(...assets);
  const totalLiabilities = addPaise(...liabilities);
  return { totalAssets, totalLiabilities, netWorth: totalAssets - totalLiabilities };
}

// ── Savings ─────────────────────────────────────────────────────────────────

export function calcSavingsRate(netSavings, totalIncome) {
  return percentage(netSavings, totalIncome);
}

export function calcGoalProgress(currentAmount, targetAmount, monthlyContribution, targetDate) {
  const progressPct = percentage(currentAmount, targetAmount);
  const remaining = Math.max(0, targetAmount - currentAmount);
  let monthsToTarget = null;
  if (monthlyContribution > 0) {
    monthsToTarget = Math.ceil(remaining / monthlyContribution);
  }
  return { progressPct, remaining, monthsToTarget };
}

// ── Forecasting ─────────────────────────────────────────────────────────────

export function forecastNextMonth(historicalTotals) {
  if (!historicalTotals.length) return { income: 0, expenses: 0 };
  const avg = (arr) => arr.reduce((s, v) => s + v, 0) / arr.length;
  return {
    income: Math.round(avg(historicalTotals.map((m) => m.income))),
    expenses: Math.round(avg(historicalTotals.map((m) => m.expenses))),
  };
}

export function calcEmergencyFundCoverage(emergencyFundBalance, avgMonthlyExpenses) {
  if (!avgMonthlyExpenses || avgMonthlyExpenses === 0) return null;
  return parseFloat((emergencyFundBalance / avgMonthlyExpenses).toFixed(1));
}

// ── Serialization ───────────────────────────────────────────────────────────

/** Convert a paise-keyed summary object to rupees for API responses */
export function paiseMapToRupees(map) {
  return Object.fromEntries(
    Object.entries(map).map(([k, v]) => [k, toRupees(v)])
  );
}
