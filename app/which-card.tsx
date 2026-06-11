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
import { CATEGORIES, getCategoryLabel } from '@/lib/categories';
import {
  getCycleTotal,
  getUtilization,
  getNextDate,
  daysUntil,
  formatCurrency,
} from '@/lib/cardLogic';
import { X, Award, CreditCard, Clock, Percent, Gift } from 'lucide-react-native';

export default function WhichCardScreen() {
  const router = useRouter();
  const { cards, transactions } = useApp();
  const [selectedCategory, setSelectedCategory] = useState('food');

  const rankedCards = cards
    .map((card) => {
      const cycleTotal = getCycleTotal(transactions, card.id, card.corte_day);
      const util = getUtilization(cycleTotal, card.credit_limit);
      const nextCorte = getNextDate(card.corte_day);
      const dCorte = daysUntil(nextCorte);
      const bonus = card.category_bonuses[selectedCategory] ?? 0;
      const baseReward =
        card.rewards_type === 'cashback' ? 1 : card.rewards_type === 'none' ? 0 : 0.5;
      const totalReward = baseReward + bonus;

      let score = 0;
      score += totalReward * 20;
      score += Math.min(dCorte, 25);
      if (util < 30) score += 15;
      else if (util < 50) score += 8;
      score += card.rewards_type !== 'none' ? 5 : 0;

      return { card, cycleTotal, util, dCorte, bonus, totalReward, score };
    })
    .sort((a, b) => b.score - a.score);

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <X size={24} color={colors.text} />
        </TouchableOpacity>
        <Text style={styles.title}>Which Card?</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.description}>
          Select a spending category and we will recommend the best card based on
          rewards, utilization, and cycle timing.
        </Text>

        <Text style={styles.label}>Category</Text>
        <View style={styles.catGrid}>
          {CATEGORIES.map((cat) => (
            <TouchableOpacity
              key={cat.key}
              style={[
                styles.catChip,
                selectedCategory === cat.key && styles.catChipActive,
              ]}
              onPress={() => setSelectedCategory(cat.key)}
            >
              <Text
                style={[
                  styles.catChipText,
                  selectedCategory === cat.key && styles.catChipTextActive,
                ]}
              >
                {cat.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={styles.sectionTitle}>Recommended Order</Text>

        {rankedCards.map(({ card, util, dCorte, bonus, totalReward }, i) => (
          <View
            key={card.id}
            style={[
              styles.recommendCard,
              i === 0 && styles.topCard,
            ]}
          >
            {i === 0 && (
              <View style={styles.bestBadge}>
                <Award size={14} color={colors.gold} />
                <Text style={styles.bestText}>Best Choice</Text>
              </View>
            )}
            <View style={styles.cardHeader}>
              <View style={[styles.cardDot, { backgroundColor: card.color }]} />
              <Text style={styles.cardName}>{card.nickname}</Text>
              <Text style={styles.rankNumber}>#{i + 1}</Text>
            </View>
            <View style={styles.metrics}>
              <View style={styles.metric}>
                <Gift size={14} color={colors.gold} />
                <Text style={styles.metricText}>
                  {totalReward}% reward{bonus > 0 ? ` (${bonus}% bonus)` : ''}
                </Text>
              </View>
              <View style={styles.metric}>
                <Clock size={14} color={colors.accent} />
                <Text style={styles.metricText}>{dCorte}d to corte</Text>
              </View>
              <View style={styles.metric}>
                <Percent size={14} color={util < 30 ? colors.success : colors.warning} />
                <Text style={styles.metricText}>{util}% used</Text>
              </View>
            </View>
          </View>
        ))}

        {cards.length === 0 && (
          <View style={styles.emptyState}>
            <CreditCard size={40} color={colors.textTertiary} />
            <Text style={styles.emptyTitle}>No cards added yet</Text>
            <Text style={styles.emptyBody}>
              Add your credit cards first, then come back here to get smart
              recommendations for each purchase.
            </Text>
          </View>
        )}

        <View style={{ height: 40 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.xl,
    paddingTop: 60,
    paddingBottom: spacing.lg,
  },
  title: { fontFamily: font.semibold, fontSize: fontSize.lg, color: colors.text },
  scroll: { paddingHorizontal: spacing.xl, paddingBottom: 20 },
  description: {
    fontFamily: font.regular,
    fontSize: fontSize.md,
    color: colors.textSecondary,
    lineHeight: 22,
    marginBottom: spacing.xl,
  },
  label: {
    fontFamily: font.medium,
    fontSize: fontSize.sm,
    color: colors.textSecondary,
    marginBottom: spacing.sm,
  },
  catGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginBottom: spacing.xxl,
  },
  catChip: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.full,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  catChipActive: { backgroundColor: colors.primaryLight, borderColor: colors.primary },
  catChipText: { fontFamily: font.medium, fontSize: fontSize.xs, color: colors.textSecondary },
  catChipTextActive: { color: colors.primary },
  sectionTitle: {
    fontFamily: font.semibold,
    fontSize: fontSize.lg,
    color: colors.text,
    marginBottom: spacing.md,
  },
  recommendCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.lg,
    marginBottom: spacing.md,
    borderWidth: 1,
    borderColor: colors.borderLight,
  },
  topCard: {
    borderColor: colors.gold,
    borderWidth: 2,
  },
  bestBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    backgroundColor: colors.goldLight,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: radius.full,
    alignSelf: 'flex-start',
    marginBottom: spacing.md,
  },
  bestText: { fontFamily: font.semibold, fontSize: fontSize.xs, color: colors.gold },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  cardDot: { width: 12, height: 12, borderRadius: 6 },
  cardName: { fontFamily: font.semibold, fontSize: fontSize.md, color: colors.text, flex: 1 },
  rankNumber: { fontFamily: font.bold, fontSize: fontSize.lg, color: colors.textTertiary },
  metrics: { gap: spacing.sm },
  metric: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  metricText: { fontFamily: font.regular, fontSize: fontSize.sm, color: colors.textSecondary },
  emptyState: { alignItems: 'center', paddingVertical: spacing.xxxxl },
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
    paddingHorizontal: spacing.xl,
  },
});
