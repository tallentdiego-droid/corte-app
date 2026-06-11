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
import { getCycleTotal, formatCurrency } from '@/lib/cardLogic';
import { X, Check, TriangleAlert as AlertTriangle, CircleCheck as CheckCircle } from 'lucide-react-native';

export default function CorteCheckinScreen() {
  const router = useRouter();
  const { cards, transactions, updateCard, addStatement } = useApp();

  const [selectedCard, setSelectedCard] = useState(cards[0]?.id ?? '');
  const [statementAmount, setStatementAmount] = useState('');
  const [minimumPayment, setMinimumPayment] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const card = cards.find((c) => c.id === selectedCard);
  const trackedTotal = card
    ? getCycleTotal(transactions, card.id, card.corte_day)
    : 0;

  const handleSubmit = () => {
    if (!card) return;
    const stAmt = parseFloat(statementAmount) || 0;
    const minPay = parseFloat(minimumPayment) || 0;

    updateCard(card.id, {
      current_statement_balance: stAmt,
      current_minimum_payment: minPay,
    });

    const now = new Date();
    addStatement({
      card_id: card.id,
      cycle_month: now.getMonth() + 1,
      cycle_year: now.getFullYear(),
      statement_amount: stAmt,
      minimum_payment: minPay,
      tracked_total: trackedTotal,
      mismatch_amount: Math.abs(stAmt - trackedTotal),
      corte_date: now.toISOString().split('T')[0],
      pago_date: '',
    });

    setSubmitted(true);
  };

  const mismatch =
    submitted && statementAmount
      ? Math.abs(parseFloat(statementAmount) - trackedTotal)
      : 0;
  const hasMismatch = mismatch > trackedTotal * 0.05;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <X size={24} color={colors.text} />
        </TouchableOpacity>
        <Text style={styles.title}>Corte Check-in</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={styles.description}>
          When your statement closes, enter the official amounts from your bank.
          We will compare them with what you tracked to detect any missing transactions.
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
          <View style={styles.trackedBox}>
            <Text style={styles.trackedLabel}>Your tracked total</Text>
            <Text style={styles.trackedValue}>{formatCurrency(trackedTotal)}</Text>
          </View>
        )}

        {!submitted && (
          <>
            <Text style={styles.label}>Official Statement Amount</Text>
            <TextInput
              style={styles.input}
              value={statementAmount}
              onChangeText={setStatementAmount}
              placeholder="From your bank statement"
              placeholderTextColor={colors.textTertiary}
              keyboardType="decimal-pad"
            />

            <Text style={styles.label}>Minimum Payment</Text>
            <TextInput
              style={styles.input}
              value={minimumPayment}
              onChangeText={setMinimumPayment}
              placeholder="Minimum due amount"
              placeholderTextColor={colors.textTertiary}
              keyboardType="decimal-pad"
            />

            <TouchableOpacity
              style={styles.submitButton}
              onPress={handleSubmit}
              activeOpacity={0.8}
            >
              <Text style={styles.submitButtonText}>Record Statement</Text>
            </TouchableOpacity>
          </>
        )}

        {submitted && (
          <View style={styles.resultSection}>
            {hasMismatch ? (
              <View style={styles.warningCard}>
                <AlertTriangle size={24} color={colors.warning} />
                <Text style={styles.warningTitle}>Mismatch Detected</Text>
                <Text style={styles.warningBody}>
                  Your tracked total ({formatCurrency(trackedTotal)}) differs from the
                  official statement ({formatCurrency(parseFloat(statementAmount))}) by{' '}
                  {formatCurrency(mismatch)}. You may have untracked transactions.
                </Text>
              </View>
            ) : (
              <View style={styles.matchCard}>
                <CheckCircle size={24} color={colors.success} />
                <Text style={styles.matchTitle}>Amounts Match</Text>
                <Text style={styles.matchBody}>
                  Your tracking is accurate. Great job staying on top of your spending.
                </Text>
              </View>
            )}

            <View style={styles.payReminder}>
              <Text style={styles.payReminderTitle}>Payment Reminder</Text>
              <Text style={styles.payReminderBody}>
                Pay {formatCurrency(parseFloat(statementAmount))} (full statement) by your
                fecha de pago to avoid interest. Paying only the minimum of{' '}
                {formatCurrency(parseFloat(minimumPayment) || 0)} will result in interest charges
                on the remaining balance.
              </Text>
            </View>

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
  trackedBox: {
    backgroundColor: colors.primaryLight,
    borderRadius: radius.md,
    padding: spacing.lg,
    marginTop: spacing.xl,
    alignItems: 'center',
  },
  trackedLabel: { fontFamily: font.regular, fontSize: fontSize.sm, color: colors.primaryDark },
  trackedValue: { fontFamily: font.bold, fontSize: fontSize.xxl, color: colors.primary, marginTop: spacing.xs },
  input: {
    fontFamily: font.regular,
    fontSize: fontSize.md,
    color: colors.text,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
  },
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
  warningCard: {
    backgroundColor: colors.warningLight,
    borderRadius: radius.xl,
    padding: spacing.xxl,
    alignItems: 'center',
    marginBottom: spacing.xl,
  },
  warningTitle: { fontFamily: font.bold, fontSize: fontSize.xl, color: colors.warningDark, marginTop: spacing.md },
  warningBody: {
    fontFamily: font.regular,
    fontSize: fontSize.md,
    color: colors.warningDark,
    textAlign: 'center',
    lineHeight: 22,
    marginTop: spacing.md,
  },
  matchCard: {
    backgroundColor: colors.successLight,
    borderRadius: radius.xl,
    padding: spacing.xxl,
    alignItems: 'center',
    marginBottom: spacing.xl,
  },
  matchTitle: { fontFamily: font.bold, fontSize: fontSize.xl, color: colors.successDark, marginTop: spacing.md },
  matchBody: {
    fontFamily: font.regular,
    fontSize: fontSize.md,
    color: colors.successDark,
    textAlign: 'center',
    lineHeight: 22,
    marginTop: spacing.md,
  },
  payReminder: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.borderLight,
    marginBottom: spacing.xl,
  },
  payReminderTitle: { fontFamily: font.semibold, fontSize: fontSize.md, color: colors.text, marginBottom: spacing.sm },
  payReminderBody: {
    fontFamily: font.regular,
    fontSize: fontSize.sm,
    color: colors.textSecondary,
    lineHeight: 20,
  },
  doneButton: {
    backgroundColor: colors.primary,
    height: 56,
    borderRadius: radius.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  doneButtonText: { fontFamily: font.semibold, fontSize: fontSize.lg, color: colors.textInverse },
});
