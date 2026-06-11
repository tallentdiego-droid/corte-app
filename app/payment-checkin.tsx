import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
} from 'react-native';
import { useRouter } from 'expo-router';
import { colors, spacing, radius, font, fontSize } from '@/lib/theme';
import { useApp } from '@/lib/store';
import { formatCurrency, getNextDate, daysUntil } from '@/lib/cardLogic';
import { X, CircleCheck as CheckCircle, TriangleAlert as AlertTriangle, Info } from 'lucide-react-native';

export default function PaymentCheckinScreen() {
  const router = useRouter();
  const { cards, addPayment } = useApp();

  const [selectedCard, setSelectedCard] = useState(cards[0]?.id ?? '');
  const [amountPaid, setAmountPaid] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const card = cards.find((c) => c.id === selectedCard);

  const handleSubmit = () => {
    if (!card) return;
    const amt = parseFloat(amountPaid) || 0;
    if (amt <= 0) return;

    const now = new Date();
    const nextCorte = getNextDate(card.corte_day);
    const isBefore = now < nextCorte;

    addPayment({
      card_id: card.id,
      amount_paid: amt,
      date_paid: now.toISOString().split('T')[0],
      was_full_payment: amt >= card.current_statement_balance,
      was_before_corte: isBefore,
      statement_record_id: null,
    });

    setSubmitted(true);
  };

  const paidAmount = parseFloat(amountPaid) || 0;
  const isFullPayment = card ? paidAmount >= card.current_statement_balance : false;
  const isPartial = card ? paidAmount > 0 && paidAmount < card.current_statement_balance : false;

  const now = new Date();
  const isBeforeCorte = card ? now < getNextDate(card.corte_day) : false;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <X size={24} color={colors.text} />
        </TouchableOpacity>
        <Text style={styles.title}>Payment Check-in</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={styles.description}>
          Record a payment to track whether you paid in full and on time.
          This helps maintain your discipline score.
        </Text>

        <Text style={styles.label}>Select Card</Text>
        <View style={styles.cardPicker}>
          {cards.map((c) => (
            <TouchableOpacity
              key={c.id}
              style={[
                styles.cardChip,
                selectedCard === c.id && { backgroundColor: c.color, borderColor: c.color },
              ]}
              onPress={() => {
                setSelectedCard(c.id);
                setSubmitted(false);
              }}
            >
              <Text
                style={[styles.cardChipText, selectedCard === c.id && { color: '#FFF' }]}
              >
                {c.nickname}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {card && (
          <View style={styles.dueBox}>
            <View style={styles.dueRow}>
              <Text style={styles.dueLabel}>Statement balance</Text>
              <Text style={styles.dueValue}>
                {formatCurrency(card.current_statement_balance)}
              </Text>
            </View>
            <View style={styles.dueRow}>
              <Text style={styles.dueLabel}>Minimum payment</Text>
              <Text style={styles.dueValue}>
                {formatCurrency(card.current_minimum_payment)}
              </Text>
            </View>
          </View>
        )}

        {!submitted && (
          <>
            <Text style={styles.label}>Amount Paid</Text>
            <TextInput
              style={styles.input}
              value={amountPaid}
              onChangeText={setAmountPaid}
              placeholder="0.00"
              placeholderTextColor={colors.textTertiary}
              keyboardType="decimal-pad"
            />

            {card && amountPaid !== '' && (
              <View style={styles.previewBox}>
                {isFullPayment ? (
                  <Text style={[styles.previewText, { color: colors.success }]}>
                    Full payment - you will avoid interest.
                  </Text>
                ) : isPartial ? (
                  <Text style={[styles.previewText, { color: colors.warning }]}>
                    Partial payment - you may be charged interest on the remaining{' '}
                    {formatCurrency(card.current_statement_balance - paidAmount)}.
                  </Text>
                ) : null}
              </View>
            )}

            <TouchableOpacity
              style={styles.submitButton}
              onPress={handleSubmit}
              activeOpacity={0.8}
            >
              <Text style={styles.submitButtonText}>Record Payment</Text>
            </TouchableOpacity>
          </>
        )}

        {submitted && (
          <View style={styles.resultSection}>
            {isFullPayment ? (
              <View style={styles.successCard}>
                <CheckCircle size={32} color={colors.success} />
                <Text style={styles.successTitle}>Full Payment Recorded</Text>
                <Text style={styles.successBody}>
                  Excellent! By paying the full statement balance, you avoid interest
                  charges. This is the most important habit for healthy credit card use.
                </Text>
              </View>
            ) : (
              <View style={styles.partialCard}>
                <AlertTriangle size={32} color={colors.warning} />
                <Text style={styles.partialTitle}>Partial Payment</Text>
                <Text style={styles.partialBody}>
                  You paid {formatCurrency(paidAmount)} out of{' '}
                  {formatCurrency(card?.current_statement_balance ?? 0)}. The remaining{' '}
                  {formatCurrency((card?.current_statement_balance ?? 0) - paidAmount)} may
                  accrue interest. Try to pay the rest before the due date if possible.
                </Text>
              </View>
            )}

            {isBeforeCorte && (
              <View style={styles.infoCard}>
                <Info size={18} color={colors.accent} />
                <Text style={styles.infoText}>
                  This payment was made before your corte date. Payments before corte
                  reduce your current balance but the timing of when it is best to pay
                  depends on your specific situation.
                </Text>
              </View>
            )}

            <TouchableOpacity
              style={styles.doneButton}
              onPress={() => router.back()}
              activeOpacity={0.8}
            >
              <Text style={styles.doneButtonText}>Done</Text>
            </TouchableOpacity>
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
    marginBottom: spacing.xxl,
  },
  label: {
    fontFamily: font.medium,
    fontSize: fontSize.sm,
    color: colors.textSecondary,
    marginBottom: spacing.sm,
    marginTop: spacing.lg,
  },
  cardPicker: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  cardChip: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderRadius: radius.full,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  cardChipText: { fontFamily: font.medium, fontSize: fontSize.sm, color: colors.text },
  dueBox: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    padding: spacing.lg,
    marginTop: spacing.xl,
    borderWidth: 1,
    borderColor: colors.borderLight,
  },
  dueRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: spacing.xs,
  },
  dueLabel: { fontFamily: font.regular, fontSize: fontSize.md, color: colors.textSecondary },
  dueValue: { fontFamily: font.semibold, fontSize: fontSize.md, color: colors.text },
  input: {
    fontFamily: font.bold,
    fontSize: fontSize.xxl,
    color: colors.text,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
  },
  previewBox: {
    marginTop: spacing.md,
    padding: spacing.md,
    borderRadius: radius.md,
    backgroundColor: colors.surfaceAlt,
  },
  previewText: { fontFamily: font.medium, fontSize: fontSize.sm, lineHeight: 20 },
  submitButton: {
    backgroundColor: colors.primary,
    height: 56,
    borderRadius: radius.lg,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: spacing.xxl,
  },
  submitButtonText: { fontFamily: font.semibold, fontSize: fontSize.lg, color: colors.textInverse },
  resultSection: { marginTop: spacing.xxl },
  successCard: {
    backgroundColor: colors.successLight,
    borderRadius: radius.xl,
    padding: spacing.xxl,
    alignItems: 'center',
    marginBottom: spacing.xl,
  },
  successTitle: { fontFamily: font.bold, fontSize: fontSize.xl, color: colors.successDark, marginTop: spacing.md },
  successBody: {
    fontFamily: font.regular,
    fontSize: fontSize.md,
    color: colors.successDark,
    textAlign: 'center',
    lineHeight: 22,
    marginTop: spacing.md,
  },
  partialCard: {
    backgroundColor: colors.warningLight,
    borderRadius: radius.xl,
    padding: spacing.xxl,
    alignItems: 'center',
    marginBottom: spacing.xl,
  },
  partialTitle: { fontFamily: font.bold, fontSize: fontSize.xl, color: colors.warningDark, marginTop: spacing.md },
  partialBody: {
    fontFamily: font.regular,
    fontSize: fontSize.md,
    color: colors.warningDark,
    textAlign: 'center',
    lineHeight: 22,
    marginTop: spacing.md,
  },
  infoCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.md,
    backgroundColor: colors.accentLight,
    padding: spacing.lg,
    borderRadius: radius.md,
    marginBottom: spacing.xl,
  },
  infoText: { fontFamily: font.regular, fontSize: fontSize.sm, color: colors.accent, flex: 1, lineHeight: 20 },
  doneButton: {
    backgroundColor: colors.primary,
    height: 56,
    borderRadius: radius.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  doneButtonText: { fontFamily: font.semibold, fontSize: fontSize.lg, color: colors.textInverse },
});
