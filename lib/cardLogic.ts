export interface CardData {
  id: string;
  nickname: string;
  bank: string;
  network: string;
  credit_limit: number;
  corte_day: number;
  pago_day: number;
  annual_fee: number;
  interest_rate: number;
  rewards_type: string;
  category_bonuses: Record<string, number>;
  supports_installments: boolean;
  current_statement_balance: number;
  current_minimum_payment: number;
  is_active: boolean;
  color: string;
}

export interface TransactionData {
  id: string;
  card_id: string;
  amount: number;
  merchant: string;
  date: string;
  category: string;
  note: string;
  is_installment: boolean;
  installment_count: number;
  installment_number: number;
  installment_monthly_amount: number;
  installment_has_interest: boolean;
  parent_transaction_id: string | null;
}

export function getNextDate(day: number, fromDate?: Date): Date {
  const now = fromDate ?? new Date();
  const thisMonth = new Date(now.getFullYear(), now.getMonth(), day);
  if (thisMonth > now) return thisMonth;
  return new Date(now.getFullYear(), now.getMonth() + 1, day);
}

export function daysUntil(targetDate: Date): number {
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  const diff = targetDate.getTime() - now.getTime();
  return Math.max(0, Math.ceil(diff / (1000 * 60 * 60 * 24)));
}

export function getCycleTransactions(
  transactions: TransactionData[],
  cardId: string,
  corteDay: number
): TransactionData[] {
  const now = new Date();
  const lastCorte = new Date(now.getFullYear(), now.getMonth(), corteDay);
  if (lastCorte > now) {
    lastCorte.setMonth(lastCorte.getMonth() - 1);
  }
  const corteStr = lastCorte.toISOString().split('T')[0];
  return transactions.filter(
    (t) => t.card_id === cardId && t.date > corteStr
  );
}

export function getCycleTotal(
  transactions: TransactionData[],
  cardId: string,
  corteDay: number
): number {
  return getCycleTransactions(transactions, cardId, corteDay).reduce(
    (sum, t) => sum + t.amount,
    0
  );
}

export function getUtilization(cycleTotal: number, limit: number): number {
  if (limit <= 0) return 0;
  return Math.round((cycleTotal / limit) * 100);
}

export function getUtilizationLevel(pct: number): 'safe' | 'moderate' | 'high' | 'danger' {
  if (pct < 30) return 'safe';
  if (pct < 50) return 'moderate';
  if (pct < 75) return 'high';
  return 'danger';
}

export function estimateRewards(
  amount: number,
  category: string,
  card: CardData
): number {
  const baseRate = card.rewards_type === 'cashback' ? 0.01 : card.rewards_type === 'none' ? 0 : 0.005;
  const bonus = card.category_bonuses[category] ?? 0;
  return amount * (baseRate + bonus / 100);
}

export function calculateDisciplineScore(
  trackedConsistently: boolean,
  paidInFull: boolean,
  stayedWithinRange: boolean,
  avoidedInterest: boolean,
  noGaps: boolean,
  controlledInstallments: boolean
): number {
  let score = 0;
  if (trackedConsistently) score += 20;
  if (paidInFull) score += 25;
  if (stayedWithinRange) score += 20;
  if (avoidedInterest) score += 20;
  if (noGaps) score += 10;
  if (controlledInstallments) score += 5;
  return Math.min(100, score);
}

export function getInstallmentFutureLoad(
  transactions: TransactionData[],
  monthsAhead: number = 6
): number[] {
  const loads = Array(monthsAhead).fill(0);
  const now = new Date();

  transactions
    .filter((t) => t.is_installment && t.installment_count > 1)
    .forEach((t) => {
      const tDate = new Date(t.date);
      const remainingMonths = t.installment_count - t.installment_number;
      for (let i = 0; i < Math.min(remainingMonths, monthsAhead); i++) {
        const targetMonth = new Date(tDate);
        targetMonth.setMonth(targetMonth.getMonth() + t.installment_number + i);
        const monthDiff =
          (targetMonth.getFullYear() - now.getFullYear()) * 12 +
          targetMonth.getMonth() -
          now.getMonth();
        if (monthDiff >= 0 && monthDiff < monthsAhead) {
          loads[monthDiff] += t.installment_monthly_amount;
        }
      }
    });

  return loads;
}

export function canAffordPurchase(
  amount: number,
  monthlyIncome: number,
  fixedObligations: number,
  currentCycleTotal: number,
  futureInstallments: number,
  statementDue: number
): { level: 'safe' | 'ok' | 'warning' | 'danger'; message: string } {
  const available = monthlyIncome - fixedObligations - futureInstallments;
  const afterPurchase = currentCycleTotal + amount;
  const totalDue = statementDue + afterPurchase;

  if (totalDue > available * 0.9) {
    return { level: 'danger', message: 'This purchase may make it hard to pay your full statement. Your cash flow is tight this month.' };
  }
  if (totalDue > available * 0.7) {
    return { level: 'warning', message: 'You can likely afford this, but your next statement will be heavy. Watch your spending for the rest of the cycle.' };
  }
  if (afterPurchase > available * 0.5) {
    return { level: 'ok', message: 'This fits within your budget, but you\'re past the halfway mark for safe spending this cycle.' };
  }
  return { level: 'safe', message: 'This purchase is well within your safe spending range.' };
}

export function formatCurrency(amount: number, currency: string = 'USD'): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(amount);
}

export function formatNumber(n: number): string {
  return new Intl.NumberFormat('en-US').format(n);
}
