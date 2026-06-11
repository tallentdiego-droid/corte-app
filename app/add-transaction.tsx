import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Switch,
} from 'react-native';
import { useRouter } from 'expo-router';
import { colors, spacing, radius, font, fontSize } from '@/lib/theme';
import { useApp } from '@/lib/store';
import { CATEGORIES } from '@/lib/categories';
import { X, Check } from 'lucide-react-native';

export default function AddTransactionScreen() {
  const router = useRouter();
  const { cards, addTransaction } = useApp();

  const [amount, setAmount] = useState('');
  const [merchant, setMerchant] = useState('');
  const [selectedCard, setSelectedCard] = useState(cards[0]?.id ?? '');
  const [category, setCategory] = useState('food');
  const [note, setNote] = useState('');
  const [isInstallment, setIsInstallment] = useState(false);
  const [installmentCount, setInstallmentCount] = useState('3');
  const [hasInterest, setHasInterest] = useState(false);
  const [error, setError] = useState('');

  const handleSave = () => {
    const amt = parseFloat(amount);
    if (!amt || amt <= 0) {
      setError('Enter a valid amount');
      return;
    }
    if (!merchant.trim()) {
      setError('Enter a merchant name');
      return;
    }
    if (!selectedCard) {
      setError('Select a card');
      return;
    }

    const count = isInstallment ? parseInt(installmentCount, 10) || 1 : 1;
    const monthlyAmount = isInstallment ? amt / count : 0;

    addTransaction({
      card_id: selectedCard,
      amount: amt,
      merchant: merchant.trim(),
      date: new Date().toISOString().split('T')[0],
      category,
      note: note.trim(),
      is_installment: isInstallment,
      installment_count: count,
      installment_number: 1,
      installment_monthly_amount: monthlyAmount,
      installment_has_interest: hasInterest,
      parent_transaction_id: null,
    });

    router.back();
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <X size={24} color={colors.text} />
        </TouchableOpacity>
        <Text style={styles.title}>Add Transaction</Text>
        <TouchableOpacity onPress={handleSave}>
          <Check size={24} color={colors.primary} />
        </TouchableOpacity>
      </View>

      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {error !== '' && (
          <View style={styles.errorBox}>
            <Text style={styles.errorText}>{error}</Text>
          </View>
        )}

        <Text style={styles.label}>Amount</Text>
        <TextInput
          style={styles.amountInput}
          value={amount}
          onChangeText={(t) => {
            setAmount(t);
            setError('');
          }}
          placeholder="0.00"
          placeholderTextColor={colors.textTertiary}
          keyboardType="decimal-pad"
          autoFocus
        />

        <Text style={styles.label}>Merchant</Text>
        <TextInput
          style={styles.input}
          value={merchant}
          onChangeText={(t) => {
            setMerchant(t);
            setError('');
          }}
          placeholder="Store name"
          placeholderTextColor={colors.textTertiary}
        />

        <Text style={styles.label}>Card</Text>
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
              onPress={() => setSelectedCard(card.id)}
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

        <Text style={styles.label}>Category</Text>
        <View style={styles.catGrid}>
          {CATEGORIES.map((cat) => (
            <TouchableOpacity
              key={cat.key}
              style={[
                styles.catChip,
                category === cat.key && styles.catChipActive,
              ]}
              onPress={() => setCategory(cat.key)}
            >
              <Text
                style={[
                  styles.catChipText,
                  category === cat.key && styles.catChipTextActive,
                ]}
              >
                {cat.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={styles.label}>Note (optional)</Text>
        <TextInput
          style={styles.input}
          value={note}
          onChangeText={setNote}
          placeholder="Add a note"
          placeholderTextColor={colors.textTertiary}
        />

        <View style={styles.switchRow}>
          <Text style={styles.switchLabel}>Installment purchase?</Text>
          <Switch
            value={isInstallment}
            onValueChange={setIsInstallment}
            trackColor={{ true: colors.primary }}
          />
        </View>

        {isInstallment && (
          <View style={styles.installmentOptions}>
            <Text style={styles.label}>Number of payments</Text>
            <View style={styles.installmentPicker}>
              {['3', '6', '9', '12', '18', '24'].map((n) => (
                <TouchableOpacity
                  key={n}
                  style={[
                    styles.installmentChip,
                    installmentCount === n && styles.installmentChipActive,
                  ]}
                  onPress={() => setInstallmentCount(n)}
                >
                  <Text
                    style={[
                      styles.installmentChipText,
                      installmentCount === n && styles.installmentChipTextActive,
                    ]}
                  >
                    {n}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
            <View style={styles.switchRow}>
              <Text style={styles.switchLabel}>Includes interest?</Text>
              <Switch
                value={hasInterest}
                onValueChange={setHasInterest}
                trackColor={{ true: colors.warning }}
              />
            </View>
            {amount !== '' && (
              <View style={styles.installmentPreview}>
                <Text style={styles.previewText}>
                  {parseInt(installmentCount, 10)} payments of ~$
                  {(parseFloat(amount) / (parseInt(installmentCount, 10) || 1)).toFixed(2)}/mo
                </Text>
              </View>
            )}
          </View>
        )}

        <TouchableOpacity
          style={styles.saveButton}
          onPress={handleSave}
          activeOpacity={0.8}
        >
          <Text style={styles.saveButtonText}>Save Transaction</Text>
        </TouchableOpacity>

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
  errorBox: {
    backgroundColor: colors.errorLight,
    padding: spacing.md,
    borderRadius: radius.md,
    marginBottom: spacing.lg,
  },
  errorText: { fontFamily: font.medium, fontSize: fontSize.sm, color: colors.error },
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
  catGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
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
  switchRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: spacing.xl,
    paddingVertical: spacing.sm,
  },
  switchLabel: { fontFamily: font.medium, fontSize: fontSize.md, color: colors.text },
  installmentOptions: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.lg,
    marginTop: spacing.md,
    borderWidth: 1,
    borderColor: colors.borderLight,
  },
  installmentPicker: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  installmentChip: {
    width: 48,
    height: 40,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surfaceAlt,
    borderWidth: 1,
    borderColor: colors.border,
  },
  installmentChipActive: { backgroundColor: colors.primaryLight, borderColor: colors.primary },
  installmentChipText: { fontFamily: font.semibold, fontSize: fontSize.md, color: colors.textSecondary },
  installmentChipTextActive: { color: colors.primary },
  installmentPreview: {
    backgroundColor: colors.primaryLight,
    padding: spacing.md,
    borderRadius: radius.md,
    marginTop: spacing.md,
  },
  previewText: { fontFamily: font.medium, fontSize: fontSize.sm, color: colors.primaryDark },
  saveButton: {
    backgroundColor: colors.primary,
    height: 56,
    borderRadius: radius.lg,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: spacing.xxl,
  },
  saveButtonText: { fontFamily: font.semibold, fontSize: fontSize.lg, color: colors.textInverse },
});
