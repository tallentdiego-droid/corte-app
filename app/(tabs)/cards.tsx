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
  formatCurrency,
  estimateRewards,
} from '@/lib/cardLogic';
import { Plus, Gift, Clock, CreditCard, Wifi } from 'lucide-react-native';

export default function CardsScreen() {
  const router = useRouter();
  const { cards, transactions } = useApp();

  if (cards.length === 0) {
    return (
      <View style={styles.container}>
        <View style={styles.emptyState}>
          <View style={styles.emptyIcon}>
            <CreditCard size={48} color={colors.textTertiary} />
          </View>
          <Text style={styles.emptyTitle}>No cards yet</Text>
          <Text style={styles.emptyBody}>
            Add your first credit card to start tracking your spending, cycles,
            and rewards. Each card gets its own timeline and safety analysis.
          </Text>
          <TouchableOpacity
            style={styles.primaryButton}
            onPress={() => router.push('/add-card')}
          >
            <Plus size={20} color={colors.textInverse} />
            <Text style={styles.primaryButtonText}>Add Your First Card</Text>
          </TouchableOpacity>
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
        <Text style={styles.title}>Your Cards</Text>
        <Text style={styles.subtitle}>
          {cards.length} card{cards.length !== 1 ? 's' : ''} tracked
        </Text>

        {cards.map((card) => {
          const cycleTotal = getCycleTotal(transactions, card.id, card.corte_day);
          const util = getUtilization(cycleTotal, card.credit_limit);
          const nextCorte = getNextDate(card.corte_day);
          const nextPago = getNextDate(card.pago_day);
          const dCorte = daysUntil(nextCorte);
          const dPago = daysUntil(nextPago);
          const rewardsEst = transactions
            .filter((t) => t.card_id === card.id)
            .reduce((s, t) => s + estimateRewards(t.amount, t.category, card), 0);

          return (
            <TouchableOpacity
              key={card.id}
              style={[styles.cardVisual, { backgroundColor: card.color }]}
              onPress={() =>
                router.push({ pathname: '/card-detail', params: { id: card.id } })
              }
              activeOpacity={0.85}
            >
              <View style={styles.cardTop}>
                <Text style={styles.cardNickname}>{card.nickname}</Text>
                <Wifi size={24} color="rgba(255,255,255,0.6)" />
              </View>
              <Text style={styles.cardBank}>{card.bank}</Text>
              <View style={styles.cardChip}>
                <View style={styles.chipRect} />
              </View>
              <View style={styles.cardBottom}>
                <View style={styles.cardStat}>
                  <Text style={styles.cardStatLabel}>Limit</Text>
                  <Text style={styles.cardStatValue}>
                    {formatCurrency(card.credit_limit)}
                  </Text>
                </View>
                <View style={styles.cardStat}>
                  <Text style={styles.cardStatLabel}>Used</Text>
                  <Text style={styles.cardStatValue}>{util}%</Text>
                </View>
                <View style={styles.cardStat}>
                  <Text style={styles.cardStatLabel}>Network</Text>
                  <Text style={styles.cardStatValue}>
                    {card.network.toUpperCase()}
                  </Text>
                </View>
              </View>
              <View style={styles.cardDates}>
                <View style={styles.dateChip}>
                  <Clock size={12} color="rgba(255,255,255,0.8)" />
                  <Text style={styles.dateText}>
                    Corte in {dCorte}d
                  </Text>
                </View>
                <View style={styles.dateChip}>
                  <Clock size={12} color="rgba(255,255,255,0.8)" />
                  <Text style={styles.dateText}>
                    Pago in {dPago}d
                  </Text>
                </View>
                {card.rewards_type !== 'none' && (
                  <View style={styles.dateChip}>
                    <Gift size={12} color="rgba(255,255,255,0.8)" />
                    <Text style={styles.dateText}>
                      ~{formatCurrency(rewardsEst)}
                    </Text>
                  </View>
                )}
              </View>
            </TouchableOpacity>
          );
        })}

        <TouchableOpacity
          style={styles.addButton}
          onPress={() => router.push('/add-card')}
        >
          <Plus size={20} color={colors.primary} />
          <Text style={styles.addText}>Add another card</Text>
        </TouchableOpacity>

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
  title: {
    fontFamily: font.bold,
    fontSize: fontSize.xxl,
    color: colors.text,
  },
  subtitle: {
    fontFamily: font.regular,
    fontSize: fontSize.sm,
    color: colors.textSecondary,
    marginTop: 2,
    marginBottom: spacing.xxl,
  },
  cardVisual: {
    borderRadius: radius.xl,
    padding: spacing.xxl,
    marginBottom: spacing.lg,
    minHeight: 200,
  },
  cardTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  cardNickname: {
    fontFamily: font.bold,
    fontSize: fontSize.xl,
    color: '#FFFFFF',
  },
  cardBank: {
    fontFamily: font.regular,
    fontSize: fontSize.sm,
    color: 'rgba(255,255,255,0.7)',
    marginTop: 2,
  },
  cardChip: {
    marginTop: spacing.xl,
    marginBottom: spacing.lg,
  },
  chipRect: {
    width: 40,
    height: 28,
    borderRadius: 6,
    backgroundColor: 'rgba(255,255,255,0.3)',
  },
  cardBottom: {
    flexDirection: 'row',
    marginBottom: spacing.md,
  },
  cardStat: {
    flex: 1,
  },
  cardStatLabel: {
    fontFamily: font.regular,
    fontSize: fontSize.xs,
    color: 'rgba(255,255,255,0.6)',
    marginBottom: 2,
  },
  cardStatValue: {
    fontFamily: font.semibold,
    fontSize: fontSize.md,
    color: '#FFFFFF',
  },
  cardDates: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  dateChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(255,255,255,0.15)',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: radius.full,
  },
  dateText: {
    fontFamily: font.medium,
    fontSize: fontSize.xs,
    color: 'rgba(255,255,255,0.9)',
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    padding: spacing.lg,
    borderRadius: radius.lg,
    borderWidth: 1.5,
    borderColor: colors.border,
    borderStyle: 'dashed',
  },
  addText: {
    fontFamily: font.medium,
    fontSize: fontSize.md,
    color: colors.primary,
  },
  emptyState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.xxxl,
  },
  emptyIcon: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: colors.surfaceAlt,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.xxl,
  },
  emptyTitle: {
    fontFamily: font.bold,
    fontSize: fontSize.xl,
    color: colors.text,
    marginBottom: spacing.md,
  },
  emptyBody: {
    fontFamily: font.regular,
    fontSize: fontSize.md,
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: spacing.xxl,
  },
  primaryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    backgroundColor: colors.primary,
    height: 52,
    paddingHorizontal: spacing.xxl,
    borderRadius: radius.lg,
  },
  primaryButtonText: {
    fontFamily: font.semibold,
    fontSize: fontSize.md,
    color: colors.textInverse,
  },
});
