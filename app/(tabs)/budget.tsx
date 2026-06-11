import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
} from 'react-native';
import { colors, spacing, radius, font, fontSize } from '@/lib/theme';
import { useApp } from '@/lib/store';
import { formatCurrency } from '@/lib/cardLogic';
import { getCategoryLabel, CATEGORIES } from '@/lib/categories';
import { ChartPie as PieChart, TrendingDown, TrendingUp, TriangleAlert as AlertTriangle } from 'lucide-react-native';

export default function BudgetScreen() {
  const { budgets, transactions, profile } = useApp();

  const now = new Date();
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1)
    .toISOString()
    .split('T')[0];

  const monthTransactions = transactions.filter((t) => t.date >= monthStart);

  const spendByCategory: Record<string, number> = {};
  monthTransactions.forEach((t) => {
    spendByCategory[t.category] = (spendByCategory[t.category] ?? 0) + t.amount;
  });

  const totalSpent = Object.values(spendByCategory).reduce((s, v) => s + v, 0);

  const categoryData = budgets
    .map((b) => {
      const spent = spendByCategory[b.category] ?? 0;
      const pct = b.monthly_limit > 0 ? Math.round((spent / b.monthly_limit) * 100) : 0;
      const over = spent > b.monthly_limit;
      return { ...b, spent, pct, over };
    })
    .sort((a, b) => b.pct - a.pct);

  const categoryColors = [
    colors.primary, colors.accent, colors.success, colors.warning,
    colors.error, colors.gold, '#6366F1', '#EC4899',
  ];

  if (budgets.length === 0) {
    return (
      <View style={styles.container}>
        <View style={styles.emptyState}>
          <PieChart size={48} color={colors.textTertiary} />
          <Text style={styles.emptyTitle}>No budgets set yet</Text>
          <Text style={styles.emptyBody}>
            Category budgets help you understand where your money goes each month.
            They are set up during your initial profile setup and can be adjusted anytime.
          </Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.title}>Budget</Text>
        <Text style={styles.subtitle}>Monthly spending by category</Text>

        <View style={styles.summaryCard}>
          <View style={styles.summaryRow}>
            <View style={styles.summaryCol}>
              <Text style={styles.summaryLabel}>Total Spent</Text>
              <Text style={styles.summaryValue}>{formatCurrency(totalSpent)}</Text>
            </View>
            <View style={styles.summaryDivider} />
            <View style={styles.summaryCol}>
              <Text style={styles.summaryLabel}>Total Budget</Text>
              <Text style={styles.summaryValue}>
                {formatCurrency(budgets.reduce((s, b) => s + b.monthly_limit, 0))}
              </Text>
            </View>
          </View>
          <View style={styles.overallBar}>
            <View
              style={[
                styles.overallFill,
                {
                  width: `${Math.min(
                    (totalSpent /
                      budgets.reduce((s, b) => s + b.monthly_limit, 0)) *
                      100,
                    100
                  )}%`,
                  backgroundColor:
                    totalSpent >
                    budgets.reduce((s, b) => s + b.monthly_limit, 0)
                      ? colors.error
                      : colors.primary,
                },
              ]}
            />
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Categories</Text>
          {categoryData.map((cat, i) => (
            <View key={cat.id} style={styles.catRow}>
              <View style={styles.catHeader}>
                <View style={styles.catLeft}>
                  <View
                    style={[
                      styles.catDot,
                      { backgroundColor: categoryColors[i % categoryColors.length] },
                    ]}
                  />
                  <Text style={styles.catName}>
                    {getCategoryLabel(cat.category)}
                  </Text>
                </View>
                <View style={styles.catRight}>
                  <Text
                    style={[
                      styles.catSpent,
                      cat.over && { color: colors.error },
                    ]}
                  >
                    {formatCurrency(cat.spent)}
                  </Text>
                  <Text style={styles.catLimit}>
                    / {formatCurrency(cat.monthly_limit)}
                  </Text>
                </View>
              </View>
              <View style={styles.catBar}>
                <View
                  style={[
                    styles.catFill,
                    {
                      width: `${Math.min(cat.pct, 100)}%`,
                      backgroundColor: cat.over
                        ? colors.error
                        : cat.pct > 75
                        ? colors.warning
                        : categoryColors[i % categoryColors.length],
                    },
                  ]}
                />
              </View>
              {cat.over && (
                <View style={styles.overWarning}>
                  <AlertTriangle size={12} color={colors.error} />
                  <Text style={styles.overText}>
                    Over budget by {formatCurrency(cat.spent - cat.monthly_limit)}
                  </Text>
                </View>
              )}
            </View>
          ))}
        </View>

        <View style={styles.breakdownCard}>
          <Text style={styles.breakdownTitle}>Spending Breakdown</Text>
          {Object.entries(spendByCategory)
            .sort(([, a], [, b]) => b - a)
            .map(([cat, amount]) => (
              <View key={cat} style={styles.breakdownRow}>
                <Text style={styles.breakdownCat}>
                  {getCategoryLabel(cat)}
                </Text>
                <View style={styles.breakdownRight}>
                  <Text style={styles.breakdownAmount}>
                    {formatCurrency(amount)}
                  </Text>
                  <Text style={styles.breakdownPct}>
                    {totalSpent > 0 ? Math.round((amount / totalSpent) * 100) : 0}%
                  </Text>
                </View>
              </View>
            ))}
        </View>

        <View style={{ height: 20 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  scroll: { paddingHorizontal: spacing.xl, paddingTop: 60, paddingBottom: 20 },
  title: { fontFamily: font.bold, fontSize: fontSize.xxl, color: colors.text },
  subtitle: {
    fontFamily: font.regular,
    fontSize: fontSize.sm,
    color: colors.textSecondary,
    marginTop: 2,
    marginBottom: spacing.xxl,
  },
  summaryCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    padding: spacing.xxl,
    marginBottom: spacing.xxl,
    borderWidth: 1,
    borderColor: colors.borderLight,
  },
  summaryRow: { flexDirection: 'row', marginBottom: spacing.lg },
  summaryCol: { flex: 1, alignItems: 'center' },
  summaryDivider: { width: 1, backgroundColor: colors.border },
  summaryLabel: {
    fontFamily: font.regular,
    fontSize: fontSize.xs,
    color: colors.textTertiary,
    marginBottom: 2,
  },
  summaryValue: { fontFamily: font.bold, fontSize: fontSize.xl, color: colors.text },
  overallBar: {
    height: 6,
    backgroundColor: colors.surfaceAlt,
    borderRadius: 3,
  },
  overallFill: { height: 6, borderRadius: 3 },
  section: { marginBottom: spacing.xxl },
  sectionTitle: {
    fontFamily: font.semibold,
    fontSize: fontSize.lg,
    color: colors.text,
    marginBottom: spacing.md,
  },
  catRow: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    padding: spacing.lg,
    marginBottom: spacing.sm,
    borderWidth: 1,
    borderColor: colors.borderLight,
  },
  catHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  catLeft: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  catDot: { width: 10, height: 10, borderRadius: 5 },
  catName: { fontFamily: font.medium, fontSize: fontSize.md, color: colors.text },
  catRight: { flexDirection: 'row', alignItems: 'baseline', gap: 4 },
  catSpent: { fontFamily: font.semibold, fontSize: fontSize.md, color: colors.text },
  catLimit: { fontFamily: font.regular, fontSize: fontSize.sm, color: colors.textTertiary },
  catBar: { height: 4, backgroundColor: colors.surfaceAlt, borderRadius: 2 },
  catFill: { height: 4, borderRadius: 2 },
  overWarning: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    marginTop: spacing.sm,
  },
  overText: { fontFamily: font.medium, fontSize: fontSize.xs, color: colors.error },
  breakdownCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.xl,
    borderWidth: 1,
    borderColor: colors.borderLight,
  },
  breakdownTitle: {
    fontFamily: font.semibold,
    fontSize: fontSize.md,
    color: colors.text,
    marginBottom: spacing.md,
  },
  breakdownRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderLight,
  },
  breakdownCat: { fontFamily: font.regular, fontSize: fontSize.md, color: colors.text },
  breakdownRight: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  breakdownAmount: { fontFamily: font.semibold, fontSize: fontSize.md, color: colors.text },
  breakdownPct: { fontFamily: font.regular, fontSize: fontSize.sm, color: colors.textTertiary, width: 36, textAlign: 'right' },
  emptyState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.xxxl,
  },
  emptyTitle: {
    fontFamily: font.semibold,
    fontSize: fontSize.lg,
    color: colors.text,
    marginTop: spacing.lg,
    marginBottom: spacing.sm,
  },
  emptyBody: {
    fontFamily: font.regular,
    fontSize: fontSize.sm,
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: 20,
  },
});
