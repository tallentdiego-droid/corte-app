export const CATEGORIES = [
  { key: 'food', label: 'Food & Dining', icon: 'UtensilsCrossed' },
  { key: 'groceries', label: 'Groceries', icon: 'ShoppingCart' },
  { key: 'transport', label: 'Transport', icon: 'Car' },
  { key: 'entertainment', label: 'Entertainment', icon: 'Tv' },
  { key: 'shopping', label: 'Shopping', icon: 'ShoppingBag' },
  { key: 'health', label: 'Health', icon: 'Heart' },
  { key: 'education', label: 'Education', icon: 'BookOpen' },
  { key: 'utilities', label: 'Utilities', icon: 'Zap' },
  { key: 'subscriptions', label: 'Subscriptions', icon: 'Repeat' },
  { key: 'travel', label: 'Travel', icon: 'Plane' },
  { key: 'gas', label: 'Gas', icon: 'Fuel' },
  { key: 'other', label: 'Other', icon: 'MoreHorizontal' },
] as const;

export type CategoryKey = (typeof CATEGORIES)[number]['key'];

export function getCategoryLabel(key: string): string {
  return CATEGORIES.find((c) => c.key === key)?.label ?? key;
}
