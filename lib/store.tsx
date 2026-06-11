import React, { createContext, useContext, useState, useCallback, useEffect, ReactNode } from 'react';
import { CardData, TransactionData } from './cardLogic';
import { supabase } from './supabase';

export interface ProfileData {
  country: string;
  language: string;
  monthly_net_income: number;
  salary_day_1: number;
  salary_day_2: number | null;
  budget_mode: 'strict' | 'flexible';
  education_reminders: boolean;
  onboarding_completed: boolean;
  setup_completed: boolean;
}

export interface ObligationData {
  id: string;
  name: string;
  amount: number;
  due_day: number;
  category: string;
}

export interface CategoryBudget {
  id: string;
  category: string;
  monthly_limit: number;
}

export interface StatementRecord {
  id: string;
  card_id: string;
  cycle_month: number;
  cycle_year: number;
  statement_amount: number;
  minimum_payment: number;
  tracked_total: number;
  mismatch_amount: number;
  corte_date: string;
  pago_date: string;
}

export interface PaymentRecord {
  id: string;
  card_id: string;
  amount_paid: number;
  date_paid: string;
  was_full_payment: boolean;
  was_before_corte: boolean;
  statement_record_id: string | null;
}

export interface CardPolicy {
  id: string;
  bank: string;
  card_name: string;
  country: string;
  network: string;
  annual_fee: number;
  interest_rate_min: number;
  interest_rate_max: number;
  rewards_type: string;
  rewards_details: Record<string, unknown>;
  benefits: Record<string, unknown>;
  currency: string;
  corte_day_default: number | null;
  pago_day_default: number | null;
  supports_installments: boolean;
  installment_options: number[];
  category_bonuses: Record<string, number>;
  contactless: boolean;
  virtual_card: boolean;
  foreign_tx_fee: number;
  source_url: string;
  is_active: boolean;
  last_updated: string;
}

function uuid(): string {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    return (c === 'x' ? r : (r & 0x3) | 0x8).toString(16);
  });
}

const DEMO_CARDS: CardData[] = [
  {
    id: 'card-1',
    nickname: 'BBVA Azul',
    bank: 'BBVA',
    network: 'visa',
    credit_limit: 45000,
    corte_day: 15,
    pago_day: 5,
    annual_fee: 850,
    interest_rate: 36.5,
    rewards_type: 'cashback',
    category_bonuses: { food: 3, groceries: 2 },
    supports_installments: true,
    current_statement_balance: 12350,
    current_minimum_payment: 1850,
    is_active: true,
    color: '#0C6B58',
  },
  {
    id: 'card-2',
    nickname: 'Banorte Oro',
    bank: 'Banorte',
    network: 'mastercard',
    credit_limit: 30000,
    corte_day: 22,
    pago_day: 12,
    annual_fee: 0,
    interest_rate: 42,
    rewards_type: 'points',
    category_bonuses: { gas: 2, travel: 3 },
    supports_installments: true,
    current_statement_balance: 5400,
    current_minimum_payment: 810,
    is_active: true,
    color: '#DC2626',
  },
  {
    id: 'card-3',
    nickname: 'Amex Gold',
    bank: 'American Express',
    network: 'amex',
    credit_limit: 80000,
    corte_day: 1,
    pago_day: 20,
    annual_fee: 3200,
    interest_rate: 28,
    rewards_type: 'miles',
    category_bonuses: { travel: 5, food: 3, entertainment: 2 },
    supports_installments: false,
    current_statement_balance: 22800,
    current_minimum_payment: 3420,
    is_active: true,
    color: '#CA8A04',
  },
];

const today = new Date();
const y = today.getFullYear();
const m = today.getMonth();

function d(offset: number): string {
  const dt = new Date(y, m, today.getDate() + offset);
  return dt.toISOString().split('T')[0];
}

const DEMO_TRANSACTIONS: TransactionData[] = [
  { id: uuid(), card_id: 'card-1', amount: 850, merchant: 'Uber Eats', date: d(-1), category: 'food', note: '', is_installment: false, installment_count: 1, installment_number: 1, installment_monthly_amount: 0, installment_has_interest: false, parent_transaction_id: null },
  { id: uuid(), card_id: 'card-1', amount: 2300, merchant: 'Walmart', date: d(-3), category: 'groceries', note: 'Weekly groceries', is_installment: false, installment_count: 1, installment_number: 1, installment_monthly_amount: 0, installment_has_interest: false, parent_transaction_id: null },
  { id: uuid(), card_id: 'card-1', amount: 450, merchant: 'Netflix', date: d(-5), category: 'subscriptions', note: '', is_installment: false, installment_count: 1, installment_number: 1, installment_monthly_amount: 0, installment_has_interest: false, parent_transaction_id: null },
  { id: uuid(), card_id: 'card-1', amount: 1200, merchant: 'Shell', date: d(-2), category: 'gas', note: '', is_installment: false, installment_count: 1, installment_number: 1, installment_monthly_amount: 0, installment_has_interest: false, parent_transaction_id: null },
  { id: uuid(), card_id: 'card-1', amount: 6500, merchant: 'Liverpool', date: d(-7), category: 'shopping', note: 'Running shoes', is_installment: true, installment_count: 6, installment_number: 1, installment_monthly_amount: 1083, installment_has_interest: false, parent_transaction_id: null },
  { id: uuid(), card_id: 'card-2', amount: 350, merchant: 'DiDi', date: d(-1), category: 'transport', note: '', is_installment: false, installment_count: 1, installment_number: 1, installment_monthly_amount: 0, installment_has_interest: false, parent_transaction_id: null },
  { id: uuid(), card_id: 'card-2', amount: 1800, merchant: 'Pemex', date: d(-4), category: 'gas', note: 'Full tank', is_installment: false, installment_count: 1, installment_number: 1, installment_monthly_amount: 0, installment_has_interest: false, parent_transaction_id: null },
  { id: uuid(), card_id: 'card-2', amount: 550, merchant: 'Spotify', date: d(-6), category: 'subscriptions', note: '', is_installment: false, installment_count: 1, installment_number: 1, installment_monthly_amount: 0, installment_has_interest: false, parent_transaction_id: null },
  { id: uuid(), card_id: 'card-3', amount: 4500, merchant: 'Aeromexico', date: d(-10), category: 'travel', note: 'GDL flight', is_installment: false, installment_count: 1, installment_number: 1, installment_monthly_amount: 0, installment_has_interest: false, parent_transaction_id: null },
  { id: uuid(), card_id: 'card-3', amount: 2200, merchant: 'Sonora Grill', date: d(-2), category: 'food', note: 'Team dinner', is_installment: false, installment_count: 1, installment_number: 1, installment_monthly_amount: 0, installment_has_interest: false, parent_transaction_id: null },
  { id: uuid(), card_id: 'card-3', amount: 15000, merchant: 'Best Buy', date: d(-14), category: 'shopping', note: 'New monitor', is_installment: true, installment_count: 12, installment_number: 1, installment_monthly_amount: 1250, installment_has_interest: false, parent_transaction_id: null },
  { id: uuid(), card_id: 'card-3', amount: 890, merchant: 'Cinepolis', date: d(-3), category: 'entertainment', note: '', is_installment: false, installment_count: 1, installment_number: 1, installment_monthly_amount: 0, installment_has_interest: false, parent_transaction_id: null },
];

const DEMO_OBLIGATIONS: ObligationData[] = [
  { id: uuid(), name: 'Rent', amount: 12000, due_day: 1, category: 'housing' },
  { id: uuid(), name: 'Internet', amount: 800, due_day: 10, category: 'utilities' },
  { id: uuid(), name: 'Phone Plan', amount: 599, due_day: 15, category: 'utilities' },
  { id: uuid(), name: 'Gym', amount: 899, due_day: 1, category: 'health' },
];

const DEMO_BUDGETS: CategoryBudget[] = [
  { id: uuid(), category: 'food', monthly_limit: 5000 },
  { id: uuid(), category: 'groceries', monthly_limit: 4000 },
  { id: uuid(), category: 'transport', monthly_limit: 2000 },
  { id: uuid(), category: 'entertainment', monthly_limit: 2000 },
  { id: uuid(), category: 'shopping', monthly_limit: 5000 },
  { id: uuid(), category: 'subscriptions', monthly_limit: 1500 },
  { id: uuid(), category: 'gas', monthly_limit: 3000 },
  { id: uuid(), category: 'travel', monthly_limit: 5000 },
];

const DEMO_PROFILE: ProfileData = {
  country: 'MX',
  language: 'es',
  monthly_net_income: 45000,
  salary_day_1: 15,
  salary_day_2: 30,
  budget_mode: 'flexible',
  education_reminders: true,
  onboarding_completed: false,
  setup_completed: false,
};

interface AppState {
  profile: ProfileData;
  cards: CardData[];
  transactions: TransactionData[];
  obligations: ObligationData[];
  budgets: CategoryBudget[];
  statements: StatementRecord[];
  payments: PaymentRecord[];
  cardPolicies: CardPolicy[];
  cardPoliciesLoading: boolean;
  policyCountries: string[];
  updateProfile: (p: Partial<ProfileData>) => void;
  addCard: (c: Omit<CardData, 'id'>) => void;
  updateCard: (id: string, c: Partial<CardData>) => void;
  deleteCard: (id: string) => void;
  addTransaction: (t: Omit<TransactionData, 'id'>) => void;
  deleteTransaction: (id: string) => void;
  addObligation: (o: Omit<ObligationData, 'id'>) => void;
  deleteObligation: (id: string) => void;
  addBudget: (b: Omit<CategoryBudget, 'id'>) => void;
  updateBudget: (id: string, b: Partial<CategoryBudget>) => void;
  addStatement: (s: Omit<StatementRecord, 'id'>) => void;
  addPayment: (p: Omit<PaymentRecord, 'id'>) => void;
  loadPoliciesForCountry: (country: string) => Promise<void>;
  getBanksForCountry: (country: string) => string[];
  getCardsForBank: (country: string, bank: string) => CardPolicy[];
}

const AppContext = createContext<AppState | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [profile, setProfile] = useState<ProfileData>(DEMO_PROFILE);
  const [cards, setCards] = useState<CardData[]>(DEMO_CARDS);
  const [transactions, setTransactions] = useState<TransactionData[]>(DEMO_TRANSACTIONS);
  const [obligations, setObligations] = useState<ObligationData[]>(DEMO_OBLIGATIONS);
  const [budgets, setBudgets] = useState<CategoryBudget[]>(DEMO_BUDGETS);
  const [statements, setStatements] = useState<StatementRecord[]>([]);
  const [payments, setPayments] = useState<PaymentRecord[]>([]);
  const [cardPolicies, setCardPolicies] = useState<CardPolicy[]>([]);
  const [cardPoliciesLoading, setCardPoliciesLoading] = useState(false);
  const [policyCountries, setPolicyCountries] = useState<string[]>([]);

  const updateProfile = useCallback((p: Partial<ProfileData>) => {
    setProfile((prev) => ({ ...prev, ...p }));
  }, []);

  const addCard = useCallback((c: Omit<CardData, 'id'>) => {
    setCards((prev) => [...prev, { ...c, id: uuid() }]);
  }, []);

  const updateCard = useCallback((id: string, c: Partial<CardData>) => {
    setCards((prev) => prev.map((card) => (card.id === id ? { ...card, ...c } : card)));
  }, []);

  const deleteCard = useCallback((id: string) => {
    setCards((prev) => prev.filter((c) => c.id !== id));
  }, []);

  const addTransaction = useCallback((t: Omit<TransactionData, 'id'>) => {
    setTransactions((prev) => [...prev, { ...t, id: uuid() }]);
  }, []);

  const deleteTransaction = useCallback((id: string) => {
    setTransactions((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const addObligation = useCallback((o: Omit<ObligationData, 'id'>) => {
    setObligations((prev) => [...prev, { ...o, id: uuid() }]);
  }, []);

  const deleteObligation = useCallback((id: string) => {
    setObligations((prev) => prev.filter((o) => o.id !== id));
  }, []);

  const addBudget = useCallback((b: Omit<CategoryBudget, 'id'>) => {
    setBudgets((prev) => [...prev, { ...b, id: uuid() }]);
  }, []);

  const updateBudget = useCallback((id: string, b: Partial<CategoryBudget>) => {
    setBudgets((prev) => prev.map((budget) => (budget.id === id ? { ...budget, ...b } : budget)));
  }, []);

  const addStatement = useCallback((s: Omit<StatementRecord, 'id'>) => {
    setStatements((prev) => [...prev, { ...s, id: uuid() }]);
  }, []);

  const addPayment = useCallback((p: Omit<PaymentRecord, 'id'>) => {
    setPayments((prev) => [...prev, { ...p, id: uuid() }]);
  }, []);

  useEffect(() => {
    (async () => {
      try {
        const { data } = await supabase
          .from('card_policies')
          .select('country')
          .eq('is_active', true);
        if (data) {
          const unique = [...new Set(data.map((r: { country: string }) => r.country))].sort();
          setPolicyCountries(unique);
        }
      } catch {
        // Fallback countries
        setPolicyCountries(['SV', 'MX', 'GT', 'CR', 'HN', 'PA']);
      }
    })();
  }, []);

  const loadPoliciesForCountry = useCallback(async (country: string) => {
    setCardPoliciesLoading(true);
    try {
      const { data, error } = await supabase
        .from('card_policies')
        .select('*')
        .eq('country', country)
        .eq('is_active', true)
        .order('bank')
        .order('card_name');
      if (!error && data) {
        setCardPolicies(data as CardPolicy[]);
      }
    } catch {
      // keep existing
    } finally {
      setCardPoliciesLoading(false);
    }
  }, []);

  const getBanksForCountry = useCallback((country: string): string[] => {
    const banks = cardPolicies
      .filter((p) => p.country === country)
      .map((p) => p.bank);
    return [...new Set(banks)].sort();
  }, [cardPolicies]);

  const getCardsForBank = useCallback((country: string, bank: string): CardPolicy[] => {
    return cardPolicies.filter((p) => p.country === country && p.bank === bank);
  }, [cardPolicies]);

  return (
    <AppContext.Provider
      value={{
        profile,
        cards,
        transactions,
        obligations,
        budgets,
        statements,
        payments,
        updateProfile,
        addCard,
        updateCard,
        deleteCard,
        addTransaction,
        deleteTransaction,
        addObligation,
        deleteObligation,
        addBudget,
        updateBudget,
        addStatement,
        addPayment,
        cardPolicies,
        cardPoliciesLoading,
        policyCountries,
        loadPoliciesForCountry,
        getBanksForCountry,
        getCardsForBank,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp(): AppState {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
