import React from 'react';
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
  getNextDate,
  daysUntil,
  getUtilization,
  getUtilizationLevel,
  formatCurrency,
  getInstallmentFutureLoad,
  calculateDisciplineScore,
} from '@/lib/cardLogic';
import { Plus, TriangleAlert as AlertTriangle, TrendingUp, CreditCard, Calendar, ChevronRight, Shield, Zap, Circle as HelpCircle, DollarSign } from 'lucide-react-native';

export default function HomeScreen() {
  const router = useRouter();
  const { profile, cards, transactions, obligations, budgets } = useApp();

  const totalObligations = obligations.reduce((s, o) => s + o.amount, 0);
  const installmentLoads = getInstallmentFutureLoad(transactions);
  const currentInstallmentLoad = installmentLoads[0] ?? 0;
  const totalStatementsDue = cards.reduce((s, c) => s + c.current_statement_balance, 0);

  const safeRemaining =
    profile.monthly_net_income - totalObligations - currentInstallmentLoad - totalStatementsDue;

  const totalCycleSpend = cards.reduce(
    (s, c) => s + getCycleTotal(transactions, c.id, c.corte_day),
    0
  );

  const warnings: { text: string; level: 'warning' | 'error' }[] = [];

  cards.forEach((card) => {
    const cycleTotal = getCycleTotal(transactions, card.id, card.corte_day);
    const util = getUtilization(cycleTotal, card.credit_limit);
    const nextCorte = getNextDate(card.corte_day);
    const nextPago = getNextDate(card.pago_day);
    const dCorte = daysUntil(nextCorte);
    const dPago = daysUntil(nextPago);

    if (dPago <= 3 && card.current_statement_balance > 0) {
      warnings.push({
        text: `${card.nickname}: Payment due in ${dPago} day${dPago !== 1 ? 's' : ''}`,
        level: 'error',
      });
    }
    if (dCorte <= 3) {
      warnings.push({
        text: `${card.nickname}: Statement closes in ${dCorte} day${dCorte !== 1 ? 's' : ''}`,
        level: 'warning',
      });
    }
    if (util >= 75) {
      warnings.push({
        text: `${card.nickname}: High utilization at ${util}%`,
        level: 'error',
      });
    }
  });

  const disciplineScore = calculateDisciplineScore(true, true, safeRemaining > 0, true, true, currentInstallmentLoad < profile.monthly_net_income * 0.2);

  const totalRewardsEst = totalCycleSpend * 0.01;

  return (
    <View style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>Corte</Text>
            <Text style={styles.subtitle}>Your credit card dashboard</Text>
          </View>
          <TouchableOpacity
            style={styles.addButton}
            onPress={() => router.push('/add-transaction')}
          >
            <Plus size={20} color={colors.textInverse} />
          </TouchableOpacity>
        </View>

        <View style={styles.heroCard}>
          <Text style={styles.heroLabel}>Safe to spend this cycle</Text>
          <Text
            style={[
              styles.heroAmount,
              safeRemaining < 0 && { color: colors.error },
            ]}
          >
            {formatCurrency(Math.max(0, safeRemaining))}
          </Text>
          <View style={styles.heroRow}>
            <View style={styles.heroStat}>
              <Text style={styles.heroStatLabel}>Income</Text>
              <Text style={styles.heroStatValue}>
                {formatCurrency(profile.monthly_net_income)}
              </Text>
            </View>
            <View style={styles.heroDivider} />
            <View style={styles.heroStat}>
              <Text style={styles.heroStatLabel}>Spent</Text>
              <Text style={styles.heroStatValue}>
                {formatCurrency(totalCycleSpend)}
              </Text>
            </View>
            <View style={styles.heroDivider} />
            <View style={styles.heroStat}>
              <Text style={styles.heroStatLabel}>Due</Text>
              <Text style={styles.heroStatValue}>
                {formatCurrency(totalStatementsDue)}
              </Text>
            </View>
          </View>
        </View>

        {warnings.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Alerts</Text>
            {warnings.map((w, i) => (
              <View
                key={i}
                style={[
                  styles.warningCard,
                  {
                    backgroundColor:
                      w.level === 'error' ? colors.errorLight : colors.warningLight,
                  },
                ]}
              >
                <AlertTriangle
                  size={18}
                  color={w.level === 'error' ? colors.error : colors.warning}
                />
                <Text
                  style={[
                    styles.warningText,
                    {
                      color:
                        w.level === 'error' ? colors.errorDark : colors.warningDark,
                    },
                  ]}
                >
                  {w.text}
                </Text>
              </View>
            ))}
          </View>
        )}

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Your Cards</Text>
          {cards.map((card) => {
            const cycleTotal = getCycleTotal(transactions, card.id, card.corte_day);
            const util = getUtilization(cycleTotal, card.credit_limit);
            const level = getUtilizationLevel(util);
            const nextCorte = getNextDate(card.corte_day);
            const dCorte = daysUntil(nextCorte);
            const barColor =
              level === 'safe'
                ? colors.success
                : level === 'moderate'
                ? colors.warning
                : colors.error;
            return (
              <TouchableOpacity
                key={card.id}
                style={styles.cardItem}
                onPress={() =>
                  router.push({ pathname: '/card-detail', params: { id: card.id } })
                }
                activeOpacity={0.7}
              >
                <View style={styles.cardItemHeader}>
                  <View style={styles.cardItemLeft}>
                    <View
                      style={[styles.cardDot, { backgroundColor: card.color }]}
                    />
                    <View>
                      <Text style={styles.cardName}>{card.nickname}</Text>
                      <Text style={styles.cardBank}>{card.bank}</Text>
                    </View>
                  </View>
                  <ChevronRight size={18} color={colors.textTertiary} />
                </View>
                <View style={styles.cardItemStats}>
                  <View style={styles.cardStatCol}>
                    <Text style={styles.cardStatLabel}>Cycle spend</Text>
                    <Text style={styles.cardStatValue}>
                      {formatCurrency(cycleTotal)}
                    </Text>
                  </View>
                  <View style={styles.cardStatCol}>
                    <Text style={styles.cardStatLabel}>Corte in</Text>
                    <Text style={styles.cardStatValue}>{dCorte}d</Text>
                  </View>
                  <View style={styles.cardStatCol}>
                    <Text style={styles.cardStatLabel}>Usage</Text>
                    <Text style={[styles.cardStatValue, { color: barColor }]}>
                      {util}%
                    </Text>
                  </View>
                </View>
                <View style={styles.utilBar}>
                  <View
                    style={[
                      styles.utilFill,
                      {
                        width: `${Math.min(util, 100)}%`,
                        backgroundColor: barColor,
                      },
                    ]}
                  />
                </View>
              </TouchableOpacity>
            );
          })}
          <TouchableOpacity
            style={styles.addCardButton}
            onPress={() => router.push('/add-card')}
          >
            <Plus size={18} color={colors.primary} />
            <Text style={styles.addCardText}>Add a card</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.quickActions}>
          <TouchableOpacity
            style={styles.quickAction}
            onPress={() => router.push('/can-i-afford')}
          >
            <View style={[styles.quickIcon, { backgroundColor: colors.primaryLight }]}>
              <HelpCircle size={22} color={colors.primary} />
            </View>
            <Text style={styles.quickLabel}>Can I Afford?</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.quickAction}
            onPress={() => router.push('/which-card')}
          >
            <View style={[styles.quickIcon, { backgroundColor: colors.accentLight }]}>
              <CreditCard size={22} color={colors.accent} />
            </View>
            <Text style={styles.quickLabel}>Which Card?</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.quickAction}
            onPress={() => router.push('/corte-checkin')}
          >
            <View style={[styles.quickIcon, { backgroundColor: colors.warningLight }]}>
              <Calendar size={22} color={colors.warning} />
            </View>
            <Text style={styles.quickLabel}>Corte Check</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.quickAction}
            onPress={() => router.push('/payment-checkin')}
          >
            <View style={[styles.quickIcon, { backgroundColor: colors.successLight }]}>
              <DollarSign size={22} color={colors.success} />
            </View>
            <Text style={styles.quickLabel}>Pay Check</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.scoreCard}>
          <View style={styles.scoreHeader}>
            <Shield size={24} color={colors.primary} />
            <Text style={styles.scoreTitle}>Discipline Score</Text>
          </View>
          <View style={styles.scoreCircle}>
            <Text style={styles.scoreValue}>{disciplineScore}</Text>
            <Text style={styles.scoreMax}>/100</Text>
          </View>
          <Text style={styles.scoreHint}>
            {disciplineScore >= 80
              ? 'Excellent! You are managing your cards responsibly.'
              : disciplineScore >= 60
              ? 'Good progress. Keep tracking and paying in full.'
              : 'Room for improvement. Focus on paying statements in full.'}
          </Text>
        </View>

        <View style={styles.tipCard}>
          <Zap size={18} color={colors.gold} />
          <Text style={styles.tipText}>
            Estimated rewards this cycle: {formatCurrency(totalRewardsEst)}
          </Text>
        </View>

        {profile.education_reminders && (
          <View style={styles.eduCard}>
            <TrendingUp size={18} color={colors.primary} />
            <Text style={styles.eduText}>
              Remember: pay the full statement balance, not just the minimum.
              This is the single most important habit for avoiding interest.
            </Text>
          </View>
        )}

        <View style={{ height: 20 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  scroll: {
    paddingHorizontal: spacing.xl,
    paddingTop: 60,
    paddingBottom: 20,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.xxl,
  },
  greeting: {
    fontFamily: font.bold,
    fontSize: fontSize.xxl,
    color: colors.text,
  },
  subtitle: {
    fontFamily: font.regular,
    fontSize: fontSize.sm,
    color: colors.textSecondary,
    marginTop: 2,
  },
  addButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    padding: spacing.xxl,
    marginBottom: spacing.xxl,
    borderWidth: 1,
    borderColor: colors.borderLight,
  },
  heroLabel: {
    fontFamily: font.medium,
    fontSize: fontSize.sm,
    color: colors.textSecondary,
    marginBottom: spacing.xs,
  },
  heroAmount: {
    fontFamily: font.bold,
    fontSize: fontSize.hero,
    color: colors.primary,
    marginBottom: spacing.xl,
  },
  heroRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  heroStat: {
    flex: 1,
    alignItems: 'center',
  },
  heroStatLabel: {
    fontFamily: font.regular,
    fontSize: fontSize.xs,
    color: colors.textTertiary,
    marginBottom: 2,
  },
  heroStatValue: {
    fontFamily: font.semibold,
    fontSize: fontSize.md,
    color: colors.text,
  },
  heroDivider: {
    width: 1,
    height: 28,
    backgroundColor: colors.border,
  },
  section: {
    marginBottom: spacing.xxl,
  },
  sectionTitle: {
    fontFamily: font.semibold,
    fontSize: fontSize.lg,
    color: colors.text,
    marginBottom: spacing.md,
  },
  warningCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.md,
    borderRadius: radius.md,
    gap: spacing.md,
    marginBottom: spacing.sm,
  },
  warningText: {
    fontFamily: font.medium,
    fontSize: fontSize.sm,
    flex: 1,
  },
  cardItem: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.lg,
    marginBottom: spacing.md,
    borderWidth: 1,
    borderColor: colors.borderLight,
  },
  cardItemHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.md,
  },
  cardItemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  cardDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  cardName: {
    fontFamily: font.semibold,
    fontSize: fontSize.md,
    color: colors.text,
  },
  cardBank: {
    fontFamily: font.regular,
    fontSize: fontSize.xs,
    color: colors.textTertiary,
  },
  cardItemStats: {
    flexDirection: 'row',
    marginBottom: spacing.md,
  },
  cardStatCol: {
    flex: 1,
  },
  cardStatLabel: {
    fontFamily: font.regular,
    fontSize: fontSize.xs,
    color: colors.textTertiary,
    marginBottom: 2,
  },
  cardStatValue: {
    fontFamily: font.semibold,
    fontSize: fontSize.md,
    color: colors.text,
  },
  utilBar: {
    height: 4,
    backgroundColor: colors.surfaceAlt,
    borderRadius: 2,
  },
  utilFill: {
    height: 4,
    borderRadius: 2,
  },
  addCardButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    padding: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    borderStyle: 'dashed',
  },
  addCardText: {
    fontFamily: font.medium,
    fontSize: fontSize.md,
    color: colors.primary,
  },
  quickActions: {
    flexDirection: 'row',
    gap: spacing.md,
    marginBottom: spacing.xxl,
  },
  quickAction: {
    flex: 1,
    alignItems: 'center',
    gap: spacing.sm,
  },
  quickIcon: {
    width: 48,
    height: 48,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  quickLabel: {
    fontFamily: font.medium,
    fontSize: fontSize.xs,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  scoreCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    padding: spacing.xxl,
    alignItems: 'center',
    marginBottom: spacing.lg,
    borderWidth: 1,
    borderColor: colors.borderLight,
  },
  scoreHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginBottom: spacing.lg,
  },
  scoreTitle: {
    fontFamily: font.semibold,
    fontSize: fontSize.lg,
    color: colors.text,
  },
  scoreCircle: {
    flexDirection: 'row',
    alignItems: 'baseline',
    marginBottom: spacing.md,
  },
  scoreValue: {
    fontFamily: font.bold,
    fontSize: 56,
    color: colors.primary,
  },
  scoreMax: {
    fontFamily: font.regular,
    fontSize: fontSize.xl,
    color: colors.textTertiary,
  },
  scoreHint: {
    fontFamily: font.regular,
    fontSize: fontSize.sm,
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: 20,
  },
  tipCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.goldLight,
    padding: spacing.lg,
    borderRadius: radius.md,
    marginBottom: spacing.lg,
  },
  tipText: {
    fontFamily: font.medium,
    fontSize: fontSize.sm,
    color: colors.gold,
    flex: 1,
  },
  eduCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.md,
    backgroundColor: colors.primaryLight,
    padding: spacing.lg,
    borderRadius: radius.md,
    marginBottom: spacing.lg,
  },
  eduText: {
    fontFamily: font.regular,
    fontSize: fontSize.sm,
    color: colors.primaryDark,
    flex: 1,
    lineHeight: 20,
  },
});
