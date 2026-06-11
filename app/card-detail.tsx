import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { colors, spacing, radius, font, fontSize } from '@/lib/theme';
import { useApp } from '@/lib/store';
import {
  getCycleTotal,
  getCycleTransactions,
  getNextDate,
  daysUntil,
  getUtilization,
  getUtilizationLevel,
  formatCurrency,
  estimateRewards,
  getInstallmentFutureLoad,
} from '@/lib/cardLogic';
import { getCategoryLabel } from '@/lib/categories';
import { ArrowLeft, Calendar, CreditCard, Clock, DollarSign, Gift, TriangleAlert as AlertTriangle, TrendingUp } from 'lucide-react-native';

export default function CardDetailScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { cards, transactions } = useApp();

  const card = cards.find((c) => c.id === id);
  if (!card) {
    return (
      <View style={styles.container}>
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
          <ArrowLeft size={24} color={colors.text} />
        </TouchableOpacity>
        <View style={styles.emptyState}>
          <Text style={styles.emptyTitle}>Card not found</Text>
        </View>
      </View>
    );
  }

  const cycleTxns = getCycleTransactions(transactions, card.id, card.corte_day);
  const cycleTotal = cycleTxns.reduce((s, t) => s + t.amount, 0);
  const util = getUtilization(cycleTotal, card.credit_limit);
  const level = getUtilizationLevel(util);
  const nextCorte = getNextDate(card.corte_day);
  const nextPago = getNextDate(card.pago_day);
  const dCorte = daysUntil(nextCorte);
  const dPago = daysUntil(nextPago);

  const totalRewards = cycleTxns.reduce(
    (s, t) => s + estimateRewards(t.amount, t.category, card),
    0
  );

  const installmentTxns = transactions.filter(
    (t) => t.card_id === card.id && t.is_installment && t.installment_count > 1
  );

  const catSpend: Record<string, number> = {};
  cycleTxns.forEach((t) => {
    catSpend[t.category] = (catSpend[t.category] ?? 0) + t.amount;
  });

  const barColor =
    level === 'safe'
      ? colors.success
      : level === 'moderate'
      ? colors.warning
      : colors.error;

  return (
    <View style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
            <ArrowLeft size={24} color={colors.text} />
          </TouchableOpacity>
        </View>

        <View style={[styles.cardVisual, { backgroundColor: card.color }]}>
          <Text style={styles.cardNickname}>{card.nickname}</Text>
          <Text style={styles.cardBankNet}>
            {card.bank} - {card.network.toUpperCase()}
          </Text>
          <View style={styles.cardChip}>
            <View style={styles.chipRect} />
          </View>
          <Text style={styles.cardLimit}>
            Limit: {formatCurrency(card.credit_limit)}
          </Text>
        </View>

        <View style={styles.statsGrid}>
          <View style={styles.statCard}>
            <Clock size={18} color={colors.warning} />
            <Text style={styles.statValue}>{dCorte}d</Text>
            <Text style={styles.statLabel}>Until corte</Text>
          </View>
          <View style={styles.statCard}>
            <Calendar size={18} color={colors.success} />
            <Text style={styles.statValue}>{dPago}d</Text>
            <Text style={styles.statLabel}>Until pago</Text>
          </View>
          <View style={styles.statCard}>
            <TrendingUp size={18} color={barColor} />
            <Text style={[styles.statValue, { color: barColor }]}>{util}%</Text>
            <Text style={styles.statLabel}>Utilization</Text>
          </View>
          <View style={styles.statCard}>
            <Gift size={18} color={colors.gold} />
            <Text style={styles.statValue}>~{formatCurrency(totalRewards)}</Text>
            <Text style={styles.statLabel}>Rewards</Text>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Current Cycle</Text>
          <View style={styles.cycleCard}>
            <View style={styles.cycleRow}>
              <Text style={styles.cycleLabel}>Cycle spend</Text>
              <Text style={styles.cycleValue}>{formatCurrency(cycleTotal)}</Text>
            </View>
            <View style={styles.utilBar}>
              <View
                style={[
                  styles.utilFill,
                  { width: `${Math.min(util, 100)}%`, backgroundColor: barColor },
                ]}
              />
            </View>
            <View style={styles.cycleRow}>
              <Text style={styles.cycleLabel}>Statement balance</Text>
              <Text style={styles.cycleValue}>
                {formatCurrency(card.current_statement_balance)}
              </Text>
            </View>
            <View style={styles.cycleRow}>
              <Text style={styles.cycleLabel}>Minimum payment</Text>
              <Text style={styles.cycleValue}>
                {formatCurrency(card.current_minimum_payment)}
              </Text>
            </View>
            <View style={styles.cycleRow}>
              <Text style={styles.cycleLabel}>Full payment target</Text>
              <Text style={[styles.cycleValue, { color: colors.primary, fontFamily: font.bold }]}>
                {formatCurrency(card.current_statement_balance)}
              </Text>
            </View>
          </View>
        </View>

        {card.current_statement_balance > 0 && (
          <View style={styles.payAdvice}>
            <DollarSign size={18} color={colors.primaryDark} />
            <Text style={styles.payAdviceText}>
              Pay {formatCurrency(card.current_statement_balance)} by{' '}
              {nextPago.toLocaleDateString('en', { month: 'short', day: 'numeric' })} to
              avoid interest.
            </Text>
          </View>
        )}

        {Object.keys(catSpend).length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Category Breakdown</Text>
            {Object.entries(catSpend)
              .sort(([, a], [, b]) => b - a)
              .map(([cat, amount]) => (
                <View key={cat} style={styles.catRow}>
                  <Text style={styles.catName}>{getCategoryLabel(cat)}</Text>
                  <Text style={styles.catAmount}>{formatCurrency(amount)}</Text>
                </View>
              ))}
          </View>
        )}

        {installmentTxns.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Active Installments</Text>
            {installmentTxns.map((t) => (
              <View key={t.id} style={styles.installmentCard}>
                <View style={styles.installmentHeader}>
                  <Text style={styles.installmentMerchant}>{t.merchant}</Text>
                  <Text style={styles.installmentAmount}>
                    {formatCurrency(t.installment_monthly_amount)}/mo
                  </Text>
                </View>
                <Text style={styles.installmentDetail}>
                  {t.installment_number} of {t.installment_count} payments -{' '}
                  {formatCurrency(t.amount)} total
                </Text>
              </View>
            ))}
          </View>
        )}

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Recent Transactions</Text>
          {cycleTxns.length === 0 ? (
            <View style={styles.emptyTxns}>
              <Text style={styles.emptyTxnText}>
                No transactions this cycle yet. Add your first purchase to start tracking.
              </Text>
            </View>
          ) : (
            cycleTxns
              .sort((a, b) => b.date.localeCompare(a.date))
              .slice(0, 15)
              .map((t) => (
                <View key={t.id} style={styles.txnRow}>
                  <View style={styles.txnInfo}>
                    <Text style={styles.txnMerchant}>{t.merchant}</Text>
                    <Text style={styles.txnMeta}>
                      {getCategoryLabel(t.category)} - {t.date}
                    </Text>
                  </View>
                  <Text style={styles.txnAmount}>{formatCurrency(t.amount)}</Text>
                </View>
              ))
          )}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Card Details</Text>
          <View style={styles.detailCard}>
            {[
              ['Annual fee', formatCurrency(card.annual_fee)],
              ['Interest rate', `${card.interest_rate}%`],
              ['Rewards', card.rewards_type],
              ['Installments', card.supports_installments ? 'Supported' : 'No'],
              ['Corte day', `${card.corte_day}`],
              ['Pago day', `${card.pago_day}`],
            ].map(([label, value]) => (
              <View key={label} style={styles.detailRow}>
                <Text style={styles.detailLabel}>{label}</Text>
                <Text style={styles.detailValue}>{value}</Text>
              </View>
            ))}
          </View>
        </View>

        <View style={{ height: 20 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  scroll: { paddingHorizontal: spacing.xl, paddingTop: 60, paddingBottom: 20 },
  header: { marginBottom: spacing.lg },
  backBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },
  cardVisual: {
    borderRadius: radius.xl,
    padding: spacing.xxl,
    marginBottom: spacing.xxl,
  },
  cardNickname: { fontFamily: font.bold, fontSize: fontSize.xxl, color: '#FFF' },
  cardBankNet: { fontFamily: font.regular, fontSize: fontSize.sm, color: 'rgba(255,255,255,0.7)', marginTop: 2 },
  cardChip: { marginTop: spacing.xl, marginBottom: spacing.md },
  chipRect: { width: 40, height: 28, borderRadius: 6, backgroundColor: 'rgba(255,255,255,0.3)' },
  cardLimit: { fontFamily: font.semibold, fontSize: fontSize.lg, color: '#FFF' },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
    marginBottom: spacing.xxl,
  },
  statCard: {
    width: '47%',
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.lg,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.borderLight,
    gap: spacing.xs,
  },
  statValue: { fontFamily: font.bold, fontSize: fontSize.xl, color: colors.text },
  statLabel: { fontFamily: font.regular, fontSize: fontSize.xs, color: colors.textTertiary },
  section: { marginBottom: spacing.xxl },
  sectionTitle: { fontFamily: font.semibold, fontSize: fontSize.lg, color: colors.text, marginBottom: spacing.md },
  cycleCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.borderLight,
  },
  cycleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing.sm,
  },
  cycleLabel: { fontFamily: font.regular, fontSize: fontSize.md, color: colors.textSecondary },
  cycleValue: { fontFamily: font.semibold, fontSize: fontSize.md, color: colors.text },
  utilBar: { height: 6, backgroundColor: colors.surfaceAlt, borderRadius: 3, marginVertical: spacing.sm },
  utilFill: { height: 6, borderRadius: 3 },
  payAdvice: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.primaryLight,
    padding: spacing.lg,
    borderRadius: radius.md,
    marginBottom: spacing.xxl,
  },
  payAdviceText: { fontFamily: font.medium, fontSize: fontSize.sm, color: colors.primaryDark, flex: 1, lineHeight: 20 },
  catRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderLight,
  },
  catName: { fontFamily: font.regular, fontSize: fontSize.md, color: colors.text },
  catAmount: { fontFamily: font.semibold, fontSize: fontSize.md, color: colors.text },
  installmentCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    padding: spacing.md,
    marginBottom: spacing.sm,
    borderWidth: 1,
    borderColor: colors.borderLight,
  },
  installmentHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: spacing.xs },
  installmentMerchant: { fontFamily: font.semibold, fontSize: fontSize.md, color: colors.text },
  installmentAmount: { fontFamily: font.semibold, fontSize: fontSize.md, color: colors.primary },
  installmentDetail: { fontFamily: font.regular, fontSize: fontSize.sm, color: colors.textSecondary },
  txnRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderLight,
  },
  txnInfo: { flex: 1, marginRight: spacing.md },
  txnMerchant: { fontFamily: font.medium, fontSize: fontSize.md, color: colors.text },
  txnMeta: { fontFamily: font.regular, fontSize: fontSize.xs, color: colors.textTertiary, marginTop: 2 },
  txnAmount: { fontFamily: font.semibold, fontSize: fontSize.md, color: colors.text },
  emptyTxns: { padding: spacing.xl, alignItems: 'center' },
  emptyTxnText: { fontFamily: font.regular, fontSize: fontSize.sm, color: colors.textTertiary, textAlign: 'center' },
  detailCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.borderLight,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderLight,
  },
  detailLabel: { fontFamily: font.regular, fontSize: fontSize.md, color: colors.textSecondary },
  detailValue: { fontFamily: font.semibold, fontSize: fontSize.md, color: colors.text },
  emptyState: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  emptyTitle: { fontFamily: font.semibold, fontSize: fontSize.lg, color: colors.text },
});
