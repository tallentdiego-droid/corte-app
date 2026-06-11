import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { useRouter } from 'expo-router';
import { colors, spacing, radius, font, fontSize } from '@/lib/theme';
import { useApp } from '@/lib/store';
import {
  getCycleTotal,
  getUtilization,
  getInstallmentFutureLoad,
  formatCurrency,
  calculateDisciplineScore,
} from '@/lib/cardLogic';
import { getCategoryLabel } from '@/lib/categories';
import { Lightbulb, TriangleAlert as AlertTriangle, TrendingUp, Award, BookOpen, Shield, Gift, CreditCard, ChevronRight, DollarSign } from 'lucide-react-native';

type Tab = 'insights' | 'rewards' | 'education' | 'review';

const EDUCATION_TOPICS = [
  {
    title: 'Fecha de Corte Explained',
    body: 'Your statement closing date is when the bank takes a snapshot of your balance. Everything you charged before this date becomes your statement balance. After corte, a new cycle begins and new charges go toward the next statement.',
  },
  {
    title: 'Fecha de Pago Explained',
    body: 'This is your payment deadline. Pay the full statement balance by this date to avoid interest. You typically have 15-20 days between corte and pago. This window is your grace period.',
  },
  {
    title: 'How Interest Works',
    body: 'If you do not pay the full statement balance, interest is charged on the ENTIRE balance from the date of each purchase, not just the unpaid portion. Rates of 30-50% APR are common in LATAM.',
  },
  {
    title: 'The Minimum Payment Trap',
    body: 'The minimum payment is designed to keep you in debt as long as possible. A $10,000 balance at 40% APR with only minimum payments takes over 10 years and costs 3x the original amount.',
  },
  {
    title: 'Installments and Future Cash Flow',
    body: 'Every installment purchase locks a portion of your future income. Before buying in installments, calculate how much of your monthly income is already committed to existing installment obligations.',
  },
  {
    title: 'Credit Utilization',
    body: 'Try to keep your utilization below 30% of each card limit. High utilization signals financial stress and can affect your credit score. It also means less safety margin for emergencies.',
  },
  {
    title: 'When to Use Which Card',
    body: 'Use cards with category bonuses for matching purchases. Use the card with the most days until corte if you want maximum float time. Spread usage to keep utilization low across all cards.',
  },
  {
    title: 'Common Mistakes',
    body: 'Paying only minimums, not tracking statement dates, ignoring installment load, treating credit limits as available money, and making purchases right before corte without having cash to pay.',
  },
];

export default function InsightsScreen() {
  const router = useRouter();
  const { cards, transactions, obligations, budgets, profile } = useApp();
  const [activeTab, setActiveTab] = useState<Tab>('insights');

  const totalObligations = obligations.reduce((s, o) => s + o.amount, 0);
  const installmentLoads = getInstallmentFutureLoad(transactions);

  const insights: { icon: React.ReactNode; text: string; level: 'info' | 'warning' | 'error' | 'success' }[] = [];

  cards.forEach((card) => {
    const cycleTotal = getCycleTotal(transactions, card.id, card.corte_day);
    const util = getUtilization(cycleTotal, card.credit_limit);

    if (util >= 50) {
      insights.push({
        icon: <AlertTriangle size={18} color={colors.warning} />,
        text: `${card.nickname} is at ${util}% utilization. Try to stay under 30% for each card.`,
        level: util >= 75 ? 'error' : 'warning',
      });
    }

    if (card.annual_fee > 0) {
      const totalRewards = transactions
        .filter((t) => t.card_id === card.id)
        .reduce((s, t) => s + t.amount * 0.01, 0);
      if (totalRewards < card.annual_fee / 12) {
        insights.push({
          icon: <DollarSign size={18} color={colors.warning} />,
          text: `${card.nickname} annual fee is ${formatCurrency(card.annual_fee)}. Your rewards are not covering the cost this month. Consider using it more or evaluating if it is worth keeping.`,
          level: 'warning',
        });
      }
    }
  });

  if (installmentLoads[0] > profile.monthly_net_income * 0.3) {
    insights.push({
      icon: <AlertTriangle size={18} color={colors.error} />,
      text: `Your installment commitments are ${formatCurrency(installmentLoads[0])} this month, which is over 30% of your income. Be cautious about new installment purchases.`,
      level: 'error',
    });
  }

  const now = new Date();
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1).toISOString().split('T')[0];
  const monthTxns = transactions.filter((t) => t.date >= monthStart);
  const spendByCategory: Record<string, number> = {};
  monthTxns.forEach((t) => {
    spendByCategory[t.category] = (spendByCategory[t.category] ?? 0) + t.amount;
  });

  budgets.forEach((b) => {
    const spent = spendByCategory[b.category] ?? 0;
    if (spent > b.monthly_limit) {
      insights.push({
        icon: <TrendingUp size={18} color={colors.error} />,
        text: `${getCategoryLabel(b.category)} spending is ${formatCurrency(spent)}, over your ${formatCurrency(b.monthly_limit)} budget.`,
        level: 'error',
      });
    }
  });

  if (insights.length === 0) {
    insights.push({
      icon: <Shield size={18} color={colors.success} />,
      text: 'Everything looks good! You are staying within safe ranges across all your cards.',
      level: 'success',
    });
  }

  const totalCycleRewards = cards.reduce((total, card) => {
    return total + transactions
      .filter((t) => t.card_id === card.id)
      .reduce((s, t) => s + t.amount * (card.rewards_type === 'cashback' ? 0.01 : card.rewards_type === 'none' ? 0 : 0.005), 0);
  }, 0);

  const disciplineScore = calculateDisciplineScore(
    true, true,
    profile.monthly_net_income - totalObligations - installmentLoads[0] > 0,
    true, true,
    installmentLoads[0] < profile.monthly_net_income * 0.2
  );

  const tabs: { key: Tab; label: string }[] = [
    { key: 'insights', label: 'Insights' },
    { key: 'rewards', label: 'Rewards' },
    { key: 'education', label: 'Learn' },
    { key: 'review', label: 'Review' },
  ];

  return (
    <View style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.title}>Insights</Text>
        <Text style={styles.subtitle}>Learn, optimize, and improve</Text>

        <View style={styles.tabBar}>
          {tabs.map((tab) => (
            <TouchableOpacity
              key={tab.key}
              style={[styles.tab, activeTab === tab.key && styles.activeTab]}
              onPress={() => setActiveTab(tab.key)}
            >
              <Text
                style={[
                  styles.tabText,
                  activeTab === tab.key && styles.activeTabText,
                ]}
              >
                {tab.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {activeTab === 'insights' && (
          <View>
            <Text style={styles.sectionTitle}>Current Analysis</Text>
            {insights.map((ins, i) => (
              <View
                key={i}
                style={[
                  styles.insightCard,
                  {
                    backgroundColor:
                      ins.level === 'error'
                        ? colors.errorLight
                        : ins.level === 'warning'
                        ? colors.warningLight
                        : ins.level === 'success'
                        ? colors.successLight
                        : colors.accentLight,
                  },
                ]}
              >
                {ins.icon}
                <Text
                  style={[
                    styles.insightText,
                    {
                      color:
                        ins.level === 'error'
                          ? colors.errorDark
                          : ins.level === 'warning'
                          ? colors.warningDark
                          : ins.level === 'success'
                          ? colors.successDark
                          : colors.accent,
                    },
                  ]}
                >
                  {ins.text}
                </Text>
              </View>
            ))}

            <View style={styles.installmentSection}>
              <Text style={styles.sectionTitle}>Installment Load (Next 6 Months)</Text>
              {installmentLoads.map((load, i) => {
                const month = new Date(now.getFullYear(), now.getMonth() + i, 1);
                const monthName = month.toLocaleDateString('en', { month: 'short', year: 'numeric' });
                const pct = profile.monthly_net_income > 0
                  ? Math.round((load / profile.monthly_net_income) * 100)
                  : 0;
                return (
                  <View key={i} style={styles.loadRow}>
                    <Text style={styles.loadMonth}>{monthName}</Text>
                    <View style={styles.loadBarContainer}>
                      <View
                        style={[
                          styles.loadBar,
                          {
                            width: `${Math.min(pct, 100)}%`,
                            backgroundColor: pct > 30 ? colors.error : pct > 15 ? colors.warning : colors.primary,
                          },
                        ]}
                      />
                    </View>
                    <Text style={styles.loadAmount}>{formatCurrency(load)}</Text>
                  </View>
                );
              })}
            </View>
          </View>
        )}

        {activeTab === 'rewards' && (
          <View>
            <View style={styles.rewardsSummary}>
              <Gift size={28} color={colors.gold} />
              <Text style={styles.rewardsTotal}>
                ~{formatCurrency(totalCycleRewards)}
              </Text>
              <Text style={styles.rewardsLabel}>Estimated rewards this month</Text>
            </View>

            {cards.map((card) => {
              const cardRewards = transactions
                .filter((t) => t.card_id === card.id)
                .reduce(
                  (s, t) =>
                    s +
                    t.amount *
                      (card.rewards_type === 'cashback'
                        ? 0.01
                        : card.rewards_type === 'none'
                        ? 0
                        : 0.005),
                  0
                );
              const annualFeeMonthly = card.annual_fee / 12;
              const netValue = cardRewards - annualFeeMonthly;

              return (
                <View key={card.id} style={styles.rewardCard}>
                  <View style={styles.rewardCardHeader}>
                    <View style={[styles.rewardDot, { backgroundColor: card.color }]} />
                    <Text style={styles.rewardCardName}>{card.nickname}</Text>
                    <Text style={styles.rewardType}>
                      {card.rewards_type.toUpperCase()}
                    </Text>
                  </View>
                  <View style={styles.rewardStats}>
                    <View style={styles.rewardStat}>
                      <Text style={styles.rewardStatLabel}>Earned</Text>
                      <Text style={styles.rewardStatValue}>
                        {formatCurrency(cardRewards)}
                      </Text>
                    </View>
                    <View style={styles.rewardStat}>
                      <Text style={styles.rewardStatLabel}>Fee/mo</Text>
                      <Text style={styles.rewardStatValue}>
                        {formatCurrency(annualFeeMonthly)}
                      </Text>
                    </View>
                    <View style={styles.rewardStat}>
                      <Text style={styles.rewardStatLabel}>Net</Text>
                      <Text
                        style={[
                          styles.rewardStatValue,
                          { color: netValue >= 0 ? colors.success : colors.error },
                        ]}
                      >
                        {formatCurrency(netValue)}
                      </Text>
                    </View>
                  </View>
                  {Object.entries(card.category_bonuses).length > 0 && (
                    <View style={styles.bonusRow}>
                      <Text style={styles.bonusLabel}>Bonus categories: </Text>
                      <Text style={styles.bonusText}>
                        {Object.entries(card.category_bonuses)
                          .map(([cat, pct]) => `${getCategoryLabel(cat)} ${pct}x`)
                          .join(', ')}
                      </Text>
                    </View>
                  )}
                </View>
              );
            })}
          </View>
        )}

        {activeTab === 'education' && (
          <View>
            <Text style={styles.sectionTitle}>Credit Card Education</Text>
            <Text style={styles.eduSubtitle}>
              Short lessons to build your financial knowledge
            </Text>
            {EDUCATION_TOPICS.map((topic, i) => (
              <View key={i} style={styles.eduCard}>
                <View style={styles.eduHeader}>
                  <BookOpen size={18} color={colors.primary} />
                  <Text style={styles.eduTitle}>{topic.title}</Text>
                </View>
                <Text style={styles.eduBody}>{topic.body}</Text>
              </View>
            ))}
          </View>
        )}

        {activeTab === 'review' && (
          <View>
            <Text style={styles.sectionTitle}>Monthly Review</Text>

            <View style={styles.reviewScoreCard}>
              <Shield size={32} color={colors.primary} />
              <Text style={styles.reviewScore}>{disciplineScore}</Text>
              <Text style={styles.reviewScoreLabel}>Discipline Score</Text>
            </View>

            <View style={styles.reviewCard}>
              <Text style={styles.reviewTitle}>What you did well</Text>
              <View style={styles.reviewItem}>
                <View style={[styles.reviewDot, { backgroundColor: colors.success }]} />
                <Text style={styles.reviewText}>Tracked transactions consistently</Text>
              </View>
              <View style={styles.reviewItem}>
                <View style={[styles.reviewDot, { backgroundColor: colors.success }]} />
                <Text style={styles.reviewText}>
                  Spent {formatCurrency(monthTxns.reduce((s, t) => s + t.amount, 0))} across {cards.length} cards
                </Text>
              </View>
              {installmentLoads[0] < profile.monthly_net_income * 0.2 && (
                <View style={styles.reviewItem}>
                  <View style={[styles.reviewDot, { backgroundColor: colors.success }]} />
                  <Text style={styles.reviewText}>Installment load under control</Text>
                </View>
              )}
            </View>

            <View style={styles.reviewCard}>
              <Text style={styles.reviewTitle}>Areas to improve</Text>
              {insights.filter((i) => i.level === 'warning' || i.level === 'error').length === 0 ? (
                <Text style={styles.reviewText}>
                  No major issues detected this month. Keep up the good work.
                </Text>
              ) : (
                insights
                  .filter((i) => i.level === 'warning' || i.level === 'error')
                  .map((ins, i) => (
                    <View key={i} style={styles.reviewItem}>
                      <View style={[styles.reviewDot, { backgroundColor: colors.warning }]} />
                      <Text style={styles.reviewText}>{ins.text}</Text>
                    </View>
                  ))
              )}
            </View>

            <View style={styles.reviewCard}>
              <Text style={styles.reviewTitle}>Estimated Rewards</Text>
              <Text style={[styles.reviewText, { fontFamily: font.semibold, fontSize: fontSize.lg }]}>
                {formatCurrency(totalCycleRewards)}
              </Text>
              <Text style={styles.reviewSubtext}>
                Across all {cards.length} cards this month
              </Text>
            </View>
          </View>
        )}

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
    marginBottom: spacing.xl,
  },
  tabBar: {
    flexDirection: 'row',
    backgroundColor: colors.surfaceAlt,
    borderRadius: radius.md,
    padding: 4,
    marginBottom: spacing.xxl,
  },
  tab: {
    flex: 1,
    paddingVertical: spacing.sm,
    alignItems: 'center',
    borderRadius: radius.sm,
  },
  activeTab: { backgroundColor: colors.surface },
  tabText: { fontFamily: font.medium, fontSize: fontSize.sm, color: colors.textTertiary },
  activeTabText: { color: colors.text },
  sectionTitle: {
    fontFamily: font.semibold,
    fontSize: fontSize.lg,
    color: colors.text,
    marginBottom: spacing.md,
  },
  insightCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.md,
    padding: spacing.lg,
    borderRadius: radius.md,
    marginBottom: spacing.sm,
  },
  insightText: { fontFamily: font.regular, fontSize: fontSize.sm, flex: 1, lineHeight: 20 },
  installmentSection: { marginTop: spacing.xxl },
  loadRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.sm,
    gap: spacing.md,
  },
  loadMonth: { fontFamily: font.medium, fontSize: fontSize.sm, color: colors.textSecondary, width: 64 },
  loadBarContainer: {
    flex: 1,
    height: 8,
    backgroundColor: colors.surfaceAlt,
    borderRadius: 4,
  },
  loadBar: { height: 8, borderRadius: 4 },
  loadAmount: { fontFamily: font.semibold, fontSize: fontSize.sm, color: colors.text, width: 72, textAlign: 'right' },
  rewardsSummary: {
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    padding: spacing.xxl,
    marginBottom: spacing.xl,
    borderWidth: 1,
    borderColor: colors.borderLight,
  },
  rewardsTotal: {
    fontFamily: font.bold,
    fontSize: fontSize.xxxl,
    color: colors.gold,
    marginTop: spacing.md,
  },
  rewardsLabel: {
    fontFamily: font.regular,
    fontSize: fontSize.sm,
    color: colors.textSecondary,
    marginTop: spacing.xs,
  },
  rewardCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.lg,
    marginBottom: spacing.md,
    borderWidth: 1,
    borderColor: colors.borderLight,
  },
  rewardCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  rewardDot: { width: 10, height: 10, borderRadius: 5 },
  rewardCardName: { fontFamily: font.semibold, fontSize: fontSize.md, color: colors.text, flex: 1 },
  rewardType: {
    fontFamily: font.bold,
    fontSize: fontSize.xs,
    color: colors.textTertiary,
    backgroundColor: colors.surfaceAlt,
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    borderRadius: radius.sm,
  },
  rewardStats: { flexDirection: 'row', marginBottom: spacing.sm },
  rewardStat: { flex: 1 },
  rewardStatLabel: { fontFamily: font.regular, fontSize: fontSize.xs, color: colors.textTertiary, marginBottom: 2 },
  rewardStatValue: { fontFamily: font.semibold, fontSize: fontSize.md, color: colors.text },
  bonusRow: { flexDirection: 'row', flexWrap: 'wrap', marginTop: spacing.xs },
  bonusLabel: { fontFamily: font.regular, fontSize: fontSize.xs, color: colors.textTertiary },
  bonusText: { fontFamily: font.medium, fontSize: fontSize.xs, color: colors.primary },
  eduSubtitle: {
    fontFamily: font.regular,
    fontSize: fontSize.sm,
    color: colors.textSecondary,
    marginBottom: spacing.lg,
  },
  eduCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.lg,
    marginBottom: spacing.md,
    borderWidth: 1,
    borderColor: colors.borderLight,
  },
  eduHeader: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, marginBottom: spacing.md },
  eduTitle: { fontFamily: font.semibold, fontSize: fontSize.md, color: colors.text },
  eduBody: { fontFamily: font.regular, fontSize: fontSize.sm, color: colors.textSecondary, lineHeight: 20 },
  reviewScoreCard: {
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    padding: spacing.xxl,
    marginBottom: spacing.xl,
    borderWidth: 1,
    borderColor: colors.borderLight,
  },
  reviewScore: { fontFamily: font.bold, fontSize: 56, color: colors.primary, marginTop: spacing.md },
  reviewScoreLabel: { fontFamily: font.regular, fontSize: fontSize.sm, color: colors.textSecondary },
  reviewCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.lg,
    marginBottom: spacing.md,
    borderWidth: 1,
    borderColor: colors.borderLight,
  },
  reviewTitle: {
    fontFamily: font.semibold,
    fontSize: fontSize.md,
    color: colors.text,
    marginBottom: spacing.md,
  },
  reviewItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
    marginBottom: spacing.sm,
  },
  reviewDot: { width: 8, height: 8, borderRadius: 4, marginTop: 6 },
  reviewText: { fontFamily: font.regular, fontSize: fontSize.sm, color: colors.textSecondary, flex: 1, lineHeight: 20 },
  reviewSubtext: { fontFamily: font.regular, fontSize: fontSize.xs, color: colors.textTertiary, marginTop: spacing.xs },
});
