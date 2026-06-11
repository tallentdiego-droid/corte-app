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
import {
  getCycleTotal,
  getInstallmentFutureLoad,
  canAffordPurchase,
  formatCurrency,
} from '@/lib/cardLogic';
import { X, ShieldCheck, ShieldAlert, TriangleAlert as AlertTriangle, CircleCheck as CheckCircle } from 'lucide-react-native';

export default function CanIAffordScreen() {
  const router = useRouter();
  const { cards, transactions, obligations, profile } = useApp();

  const [amount, setAmount] = useState('');
  const [selectedCard, setSelectedCard] = useState(cards[0]?.id ?? '');
  const [result, setResult] = useState<ReturnType<typeof canAffordPurchase> | null>(null);

  const handleCheck = () => {
    const amt = parseFloat(amount);
    if (!amt || amt <= 0 || !selectedCard) return;

    const card = cards.find((c) => c.id === selectedCard);
    if (!card) return;

    const totalObligations = obligations.reduce((s, o) => s + o.amount, 0);
    const cycleTotal = getCycleTotal(transactions, card.id, card.corte_day);
    const installmentLoads = getInstallmentFutureLoad(transactions);

    setResult(
      canAffordPurchase(
        amt,
        profile.monthly_net_income,
        totalObligations,
        cycleTotal,
        installmentLoads[0] ?? 0,
        card.current_statement_balance
      )
    );
  };

  const icon =
    result?.level === 'safe' ? <CheckCircle size={40} color={colors.success} /> :
    result?.level === 'ok' ? <ShieldCheck size={40} color={colors.accent} /> :
    result?.level === 'warning' ? <AlertTriangle size={40} color={colors.warning} /> :
    result?.level === 'danger' ? <ShieldAlert size={40} color={colors.error} /> : null;

  const bgColor =
    result?.level === 'safe' ? colors.successLight :
    result?.level === 'ok' ? colors.accentLight :
    result?.level === 'warning' ? colors.warningLight :
    colors.errorLight;

  const textColor =
    result?.level === 'safe' ? colors.successDark :
    result?.level === 'ok' ? colors.accent :
    result?.level === 'warning' ? colors.warningDark :
    colors.errorDark;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <X size={24} color={colors.text} />
        </TouchableOpacity>
        <Text style={styles.title}>Can I Afford This?</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={styles.description}>
          Enter a planned purchase and we will tell you if it is safe based on
          your income, obligations, and current card usage.
        </Text>

        <Text style={styles.label}>Purchase Amount</Text>
        <TextInput
          style={styles.amountInput}
          value={amount}
          onChangeText={(t) => {
            setAmount(t);
            setResult(null);
          }}
          placeholder="0.00"
          placeholderTextColor={colors.textTertiary}
          keyboardType="decimal-pad"
          autoFocus
        />

        <Text style={styles.label}>On which card?</Text>
        <View style={styles.cardPicker}>
          {cards.map((card) => (
            <TouchableOpacity
              key={card.id}
              style={[
                styles.cardChip,
                selectedCard === card.id && {
                  backgroundColor: card.color,
                  borderColor: card.color,
                },
              ]}
              onPress={() => {
                setSelectedCard(card.id);
                setResult(null);
              }}
            >
              <Text
                style={[
                  styles.cardChipText,
                  selectedCard === card.id && { color: '#FFF' },
                ]}
              >
                {card.nickname}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <TouchableOpacity
          style={styles.checkButton}
          onPress={handleCheck}
          activeOpacity={0.8}
        >
          <Text style={styles.checkButtonText}>Check</Text>
        </TouchableOpacity>

        {result && (
          <View style={[styles.resultCard, { backgroundColor: bgColor }]}>
            {icon}
            <Text style={[styles.resultLevel, { color: textColor }]}>
              {result.level === 'safe'
                ? 'Safe to Buy'
                : result.level === 'ok'
                ? 'Proceed with Caution'
                : result.level === 'warning'
                ? 'Think Twice'
                : 'Risky Purchase'}
            </Text>
            <Text style={[styles.resultMessage, { color: textColor }]}>
              {result.message}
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
    marginBottom: spacing.xxl,
  },
  label: {
    fontFamily: font.medium,
    fontSize: fontSize.sm,
    color: colors.textSecondary,
    marginBottom: spacing.sm,
    marginTop: spacing.lg,
  },
  amountInput: {
    fontFamily: font.bold,
    fontSize: fontSize.hero,
    color: colors.text,
    padding: 0,
    borderBottomWidth: 2,
    borderBottomColor: colors.primary,
    paddingBottom: spacing.sm,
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
  checkButton: {
    backgroundColor: colors.primary,
    height: 56,
    borderRadius: radius.lg,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: spacing.xxl,
  },
  checkButtonText: { fontFamily: font.semibold, fontSize: fontSize.lg, color: colors.textInverse },
  resultCard: {
    borderRadius: radius.xl,
    padding: spacing.xxl,
    marginTop: spacing.xxl,
    alignItems: 'center',
  },
  resultLevel: {
    fontFamily: font.bold,
    fontSize: fontSize.xl,
    marginTop: spacing.lg,
    marginBottom: spacing.md,
  },
  resultMessage: {
    fontFamily: font.regular,
    fontSize: fontSize.md,
    textAlign: 'center',
    lineHeight: 22,
  },
});
