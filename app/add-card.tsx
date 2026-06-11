import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Switch,
  ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import { colors, spacing, radius, font, fontSize } from '@/lib/theme';
import { useApp, CardPolicy } from '@/lib/store';
import { formatCurrency } from '@/lib/cardLogic';
import {
  X,
  Check,
  ChevronRight,
  ChevronLeft,
  Globe,
  Building2,
  CreditCard,
  Search,
  Percent,
  Gift,
  Star,
  Info,
} from 'lucide-react-native';

const COUNTRIES: Record<string, string> = {
  SV: 'El Salvador',
  MX: 'Mexico',
  GT: 'Guatemala',
  CR: 'Costa Rica',
  HN: 'Honduras',
  PA: 'Panama',
  CO: 'Colombia',
  PE: 'Peru',
  CL: 'Chile',
  AR: 'Argentina',
  US: 'United States',
};

const CARD_COLORS = [
  '#0C6B58', '#0EA5E9', '#DC2626', '#D97706', '#16A34A', '#1E293B', '#CA8A04', '#475569',
];

type Step = 'country' | 'bank' | 'card' | 'customize';

export default function AddCardScreen() {
  const router = useRouter();
  const {
    addCard,
    policyCountries,
    cardPolicies,
    cardPoliciesLoading,
    loadPoliciesForCountry,
    getBanksForCountry,
    getCardsForBank,
  } = useApp();

  const [step, setStep] = useState<Step>('country');
  const [selectedCountry, setSelectedCountry] = useState('');
  const [selectedBank, setSelectedBank] = useState('');
  const [selectedPolicy, setSelectedPolicy] = useState<CardPolicy | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  // Customize fields
  const [nickname, setNickname] = useState('');
  const [creditLimit, setCreditLimit] = useState('');
  const [corteDay, setCorteDay] = useState('');
  const [pagoDay, setPagoDay] = useState('');
  const [cardColor, setCardColor] = useState(CARD_COLORS[0]);
  const [error, setError] = useState('');

  const handleCountrySelect = async (code: string) => {
    setSelectedCountry(code);
    setSelectedBank('');
    setSelectedPolicy(null);
    await loadPoliciesForCountry(code);
    setStep('bank');
  };

  const handleBankSelect = (bank: string) => {
    setSelectedBank(bank);
    setSelectedPolicy(null);
    setStep('card');
  };

  const handleCardSelect = (policy: CardPolicy) => {
    setSelectedPolicy(policy);
    setNickname(`${policy.bank} ${policy.card_name}`);
    setCorteDay(policy.corte_day_default?.toString() ?? '15');
    setPagoDay(policy.pago_day_default?.toString() ?? '5');
    setStep('customize');
  };

  const handleManualEntry = () => {
    setSelectedPolicy(null);
    setNickname('');
    setCorteDay('15');
    setPagoDay('5');
    setStep('customize');
  };

  const handleSave = () => {
    if (!nickname.trim()) { setError('Give your card a nickname'); return; }
    if (!creditLimit || parseFloat(creditLimit) <= 0) { setError('Enter a valid credit limit'); return; }
    const cd = parseInt(corteDay, 10);
    const pd = parseInt(pagoDay, 10);
    if (cd < 1 || cd > 28) { setError('Corte day must be 1-28'); return; }
    if (pd < 1 || pd > 28) { setError('Pago day must be 1-28'); return; }

    addCard({
      nickname: nickname.trim(),
      bank: selectedPolicy?.bank ?? (selectedBank || ''),
      network: selectedPolicy?.network ?? 'visa',
      credit_limit: parseFloat(creditLimit),
      corte_day: cd,
      pago_day: pd,
      annual_fee: selectedPolicy?.annual_fee ?? 0,
      interest_rate: selectedPolicy?.interest_rate_max ?? 0,
      rewards_type: selectedPolicy?.rewards_type ?? 'none',
      category_bonuses: (selectedPolicy?.category_bonuses ?? {}) as Record<string, number>,
      supports_installments: selectedPolicy?.supports_installments ?? true,
      current_statement_balance: 0,
      current_minimum_payment: 0,
      is_active: true,
      color: cardColor,
    });

    router.back();
  };

  const goBack = () => {
    if (step === 'customize' && selectedPolicy) setStep('card');
    else if (step === 'customize') setStep('country');
    else if (step === 'card') setStep('bank');
    else if (step === 'bank') setStep('country');
    else router.back();
  };

  const banks = selectedCountry ? getBanksForCountry(selectedCountry) : [];
  const cards = selectedBank ? getCardsForBank(selectedCountry, selectedBank) : [];

  const filteredBanks = searchQuery
    ? banks.filter((b) => b.toLowerCase().includes(searchQuery.toLowerCase()))
    : banks;

  const countryList = policyCountries.length > 0
    ? policyCountries
    : Object.keys(COUNTRIES);

  // COUNTRY SELECTION
  if (step === 'country') {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()}>
            <X size={24} color={colors.text} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Add Card</Text>
          <View style={{ width: 24 }} />
        </View>
        <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
          <View style={styles.stepIcon}>
            <Globe size={32} color={colors.primary} />
          </View>
          <Text style={styles.stepTitle}>Select your country</Text>
          <Text style={styles.stepDesc}>
            We will show you the credit cards offered by banks in your country with their
            current policies, rates, and fees.
          </Text>

          {countryList.map((code) => (
            <TouchableOpacity
              key={code}
              style={styles.selectRow}
              onPress={() => handleCountrySelect(code)}
              activeOpacity={0.7}
            >
              <Text style={styles.selectEmoji}>{getFlagEmoji(code)}</Text>
              <Text style={styles.selectLabel}>{COUNTRIES[code] ?? code}</Text>
              <ChevronRight size={18} color={colors.textTertiary} />
            </TouchableOpacity>
          ))}

          <TouchableOpacity style={styles.manualButton} onPress={handleManualEntry}>
            <CreditCard size={18} color={colors.primary} />
            <Text style={styles.manualText}>Enter card details manually</Text>
          </TouchableOpacity>
        </ScrollView>
      </View>
    );
  }

  // BANK SELECTION
  if (step === 'bank') {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={goBack}>
            <ChevronLeft size={24} color={colors.text} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>
            {COUNTRIES[selectedCountry] ?? selectedCountry}
          </Text>
          <View style={{ width: 24 }} />
        </View>
        <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
          {cardPoliciesLoading ? (
            <View style={styles.loadingBox}>
              <ActivityIndicator size="large" color={colors.primary} />
              <Text style={styles.loadingText}>Loading banks...</Text>
            </View>
          ) : (
            <>
              <View style={styles.stepIcon}>
                <Building2 size={32} color={colors.primary} />
              </View>
              <Text style={styles.stepTitle}>Select your bank</Text>

              {banks.length > 5 && (
                <View style={styles.searchBox}>
                  <Search size={18} color={colors.textTertiary} />
                  <TextInput
                    style={styles.searchInput}
                    value={searchQuery}
                    onChangeText={setSearchQuery}
                    placeholder="Search banks..."
                    placeholderTextColor={colors.textTertiary}
                  />
                </View>
              )}

              {filteredBanks.map((bank) => {
                const bankCards = getCardsForBank(selectedCountry, bank);
                return (
                  <TouchableOpacity
                    key={bank}
                    style={styles.selectRow}
                    onPress={() => handleBankSelect(bank)}
                    activeOpacity={0.7}
                  >
                    <View style={styles.bankIcon}>
                      <Building2 size={18} color={colors.primary} />
                    </View>
                    <View style={styles.bankInfo}>
                      <Text style={styles.selectLabel}>{bank}</Text>
                      <Text style={styles.bankCardCount}>
                        {bankCards.length} card{bankCards.length !== 1 ? 's' : ''} available
                      </Text>
                    </View>
                    <ChevronRight size={18} color={colors.textTertiary} />
                  </TouchableOpacity>
                );
              })}

              {filteredBanks.length === 0 && (
                <View style={styles.emptySearch}>
                  <Text style={styles.emptyText}>
                    No banks found matching "{searchQuery}"
                  </Text>
                </View>
              )}

              <TouchableOpacity style={styles.manualButton} onPress={handleManualEntry}>
                <CreditCard size={18} color={colors.primary} />
                <Text style={styles.manualText}>My bank is not listed</Text>
              </TouchableOpacity>
            </>
          )}
        </ScrollView>
      </View>
    );
  }

  // CARD SELECTION
  if (step === 'card') {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={goBack}>
            <ChevronLeft size={24} color={colors.text} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>{selectedBank}</Text>
          <View style={{ width: 24 }} />
        </View>
        <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
          <View style={styles.stepIcon}>
            <CreditCard size={32} color={colors.primary} />
          </View>
          <Text style={styles.stepTitle}>Select your card</Text>
          <Text style={styles.stepDesc}>
            Choose the card you have. Policies are updated regularly from the bank website.
          </Text>

          {cards.map((policy) => (
            <TouchableOpacity
              key={policy.id}
              style={styles.policyCard}
              onPress={() => handleCardSelect(policy)}
              activeOpacity={0.7}
            >
              <View style={styles.policyHeader}>
                <Text style={styles.policyName}>{policy.card_name}</Text>
                <Text style={styles.policyNetwork}>{policy.network.toUpperCase()}</Text>
              </View>

              <View style={styles.policyStats}>
                <View style={styles.policyStat}>
                  <Percent size={14} color={colors.textTertiary} />
                  <Text style={styles.policyStatText}>
                    {policy.interest_rate_min}-{policy.interest_rate_max}%
                  </Text>
                </View>
                <View style={styles.policyStat}>
                  <Star size={14} color={colors.textTertiary} />
                  <Text style={styles.policyStatText}>
                    {policy.annual_fee > 0
                      ? `${policy.currency} ${policy.annual_fee}/yr`
                      : 'No annual fee'}
                  </Text>
                </View>
                {policy.rewards_type !== 'none' && (
                  <View style={styles.policyStat}>
                    <Gift size={14} color={colors.gold} />
                    <Text style={[styles.policyStatText, { color: colors.gold }]}>
                      {policy.rewards_type}
                    </Text>
                  </View>
                )}
              </View>

              {Object.keys(policy.category_bonuses).length > 0 && (
                <View style={styles.policyBonuses}>
                  {Object.entries(policy.category_bonuses).map(([cat, mult]) => (
                    <View key={cat} style={styles.bonusChip}>
                      <Text style={styles.bonusText}>{cat} {mult}x</Text>
                    </View>
                  ))}
                </View>
              )}

              <View style={styles.policyFeatures}>
                {policy.supports_installments && (
                  <Text style={styles.featureText}>Installments</Text>
                )}
                {policy.contactless && (
                  <Text style={styles.featureText}>Contactless</Text>
                )}
                {policy.virtual_card && (
                  <Text style={styles.featureText}>Virtual Card</Text>
                )}
                {policy.foreign_tx_fee === 0 && (
                  <Text style={[styles.featureText, { color: colors.success }]}>No FX fee</Text>
                )}
              </View>
            </TouchableOpacity>
          ))}

          <TouchableOpacity style={styles.manualButton} onPress={handleManualEntry}>
            <CreditCard size={18} color={colors.primary} />
            <Text style={styles.manualText}>My card is not listed</Text>
          </TouchableOpacity>
        </ScrollView>
      </View>
    );
  }

  // CUSTOMIZE STEP
  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={goBack}>
          <ChevronLeft size={24} color={colors.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Customize</Text>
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

        {selectedPolicy && (
          <View style={styles.policyInfo}>
            <Info size={16} color={colors.accent} />
            <Text style={styles.policyInfoText}>
              Card details pre-filled from {selectedPolicy.bank} {selectedPolicy.card_name} policy.
              Interest: {selectedPolicy.interest_rate_min}-{selectedPolicy.interest_rate_max}%.
              {selectedPolicy.annual_fee > 0
                ? ` Annual fee: ${selectedPolicy.currency} ${selectedPolicy.annual_fee}.`
                : ' No annual fee.'}
            </Text>
          </View>
        )}

        <View style={[styles.preview, { backgroundColor: cardColor }]}>
          <Text style={styles.previewName}>{nickname || 'Card Name'}</Text>
          <Text style={styles.previewBank}>{selectedPolicy?.bank ?? (selectedBank || 'Bank')}</Text>
          <View style={styles.previewChip} />
          <Text style={styles.previewNetwork}>
            {(selectedPolicy?.network ?? 'visa').toUpperCase()}
          </Text>
        </View>

        <Text style={styles.label}>Card Color</Text>
        <View style={styles.colorRow}>
          {CARD_COLORS.map((c) => (
            <TouchableOpacity
              key={c}
              style={[styles.colorDot, { backgroundColor: c }, cardColor === c && styles.colorDotActive]}
              onPress={() => setCardColor(c)}
            />
          ))}
        </View>

        <Text style={styles.label}>Nickname</Text>
        <TextInput
          style={styles.input}
          value={nickname}
          onChangeText={(t) => { setNickname(t); setError(''); }}
          placeholder="e.g. BBVA Azul"
          placeholderTextColor={colors.textTertiary}
        />

        <Text style={styles.label}>Credit Limit</Text>
        <TextInput
          style={styles.input}
          value={creditLimit}
          onChangeText={(t) => { setCreditLimit(t); setError(''); }}
          placeholder="Enter your credit limit"
          placeholderTextColor={colors.textTertiary}
          keyboardType="decimal-pad"
        />

        <View style={styles.row}>
          <View style={styles.halfField}>
            <Text style={styles.label}>Corte Day (1-28)</Text>
            <TextInput
              style={styles.input}
              value={corteDay}
              onChangeText={(t) => { setCorteDay(t); setError(''); }}
              keyboardType="number-pad"
              placeholder="15"
              placeholderTextColor={colors.textTertiary}
            />
          </View>
          <View style={styles.halfField}>
            <Text style={styles.label}>Pago Day (1-28)</Text>
            <TextInput
              style={styles.input}
              value={pagoDay}
              onChangeText={(t) => { setPagoDay(t); setError(''); }}
              keyboardType="number-pad"
              placeholder="5"
              placeholderTextColor={colors.textTertiary}
            />
          </View>
        </View>

        <TouchableOpacity style={styles.saveButton} onPress={handleSave} activeOpacity={0.8}>
          <Text style={styles.saveButtonText}>Add Card</Text>
        </TouchableOpacity>

        <View style={{ height: 40 }} />
      </ScrollView>
    </View>
  );
}

function getFlagEmoji(countryCode: string): string {
  const flags: Record<string, string> = {
    SV: '\u{1F1F8}\u{1F1FB}',
    MX: '\u{1F1F2}\u{1F1FD}',
    GT: '\u{1F1EC}\u{1F1F9}',
    CR: '\u{1F1E8}\u{1F1F7}',
    HN: '\u{1F1ED}\u{1F1F3}',
    PA: '\u{1F1F5}\u{1F1E6}',
    CO: '\u{1F1E8}\u{1F1F4}',
    PE: '\u{1F1F5}\u{1F1EA}',
    CL: '\u{1F1E8}\u{1F1F1}',
    AR: '\u{1F1E6}\u{1F1F7}',
    US: '\u{1F1FA}\u{1F1F8}',
  };
  return flags[countryCode] ?? '\u{1F3E6}';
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
  headerTitle: { fontFamily: font.semibold, fontSize: fontSize.lg, color: colors.text },
  scroll: { paddingHorizontal: spacing.xl, paddingBottom: 20 },
  // Step header
  stepIcon: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.lg,
  },
  stepTitle: {
    fontFamily: font.bold,
    fontSize: fontSize.xxl,
    color: colors.text,
    marginBottom: spacing.sm,
  },
  stepDesc: {
    fontFamily: font.regular,
    fontSize: fontSize.md,
    color: colors.textSecondary,
    lineHeight: 22,
    marginBottom: spacing.xxl,
  },
  // Select rows
  selectRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    padding: spacing.lg,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.borderLight,
    marginBottom: spacing.sm,
    gap: spacing.md,
  },
  selectEmoji: { fontSize: 24 },
  selectLabel: { fontFamily: font.medium, fontSize: fontSize.md, color: colors.text, flex: 1 },
  bankIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bankInfo: { flex: 1 },
  bankCardCount: { fontFamily: font.regular, fontSize: fontSize.xs, color: colors.textTertiary, marginTop: 2 },
  // Search
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.md,
    marginBottom: spacing.lg,
    gap: spacing.sm,
  },
  searchInput: {
    fontFamily: font.regular,
    fontSize: fontSize.md,
    color: colors.text,
    flex: 1,
    paddingVertical: spacing.md,
  },
  // Loading
  loadingBox: { alignItems: 'center', paddingVertical: spacing.xxxxl, gap: spacing.lg },
  loadingText: { fontFamily: font.medium, fontSize: fontSize.md, color: colors.textSecondary },
  // Policy card
  policyCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.borderLight,
    marginBottom: spacing.md,
  },
  policyHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  policyName: { fontFamily: font.semibold, fontSize: fontSize.lg, color: colors.text },
  policyNetwork: {
    fontFamily: font.bold,
    fontSize: fontSize.xs,
    color: colors.textTertiary,
    backgroundColor: colors.surfaceAlt,
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    borderRadius: radius.sm,
  },
  policyStats: { flexDirection: 'row', gap: spacing.lg, marginBottom: spacing.md },
  policyStat: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  policyStatText: { fontFamily: font.medium, fontSize: fontSize.sm, color: colors.textSecondary },
  policyBonuses: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, marginBottom: spacing.sm },
  bonusChip: {
    backgroundColor: colors.primaryLight,
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    borderRadius: radius.full,
  },
  bonusText: { fontFamily: font.medium, fontSize: fontSize.xs, color: colors.primary },
  policyFeatures: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md },
  featureText: { fontFamily: font.regular, fontSize: fontSize.xs, color: colors.textTertiary },
  // Manual
  manualButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    padding: spacing.lg,
    borderRadius: radius.md,
    borderWidth: 1.5,
    borderColor: colors.border,
    borderStyle: 'dashed',
    marginTop: spacing.lg,
  },
  manualText: { fontFamily: font.medium, fontSize: fontSize.md, color: colors.primary },
  emptySearch: { alignItems: 'center', paddingVertical: spacing.xxl },
  emptyText: { fontFamily: font.regular, fontSize: fontSize.md, color: colors.textTertiary },
  // Customize
  errorBox: {
    backgroundColor: colors.errorLight,
    padding: spacing.md,
    borderRadius: radius.md,
    marginBottom: spacing.lg,
  },
  errorText: { fontFamily: font.medium, fontSize: fontSize.sm, color: colors.error },
  policyInfo: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.md,
    backgroundColor: colors.accentLight,
    padding: spacing.lg,
    borderRadius: radius.md,
    marginBottom: spacing.xl,
  },
  policyInfoText: { fontFamily: font.regular, fontSize: fontSize.sm, color: colors.accent, flex: 1, lineHeight: 20 },
  preview: {
    borderRadius: radius.xl,
    padding: spacing.xxl,
    marginBottom: spacing.xl,
    height: 160,
  },
  previewName: { fontFamily: font.bold, fontSize: fontSize.xl, color: '#FFF' },
  previewBank: { fontFamily: font.regular, fontSize: fontSize.sm, color: 'rgba(255,255,255,0.7)', marginTop: 2 },
  previewChip: {
    width: 40,
    height: 28,
    borderRadius: 6,
    backgroundColor: 'rgba(255,255,255,0.3)',
    marginTop: spacing.xl,
  },
  previewNetwork: {
    fontFamily: font.semibold,
    fontSize: fontSize.sm,
    color: 'rgba(255,255,255,0.8)',
    position: 'absolute',
    bottom: spacing.xxl,
    right: spacing.xxl,
  },
  colorRow: { flexDirection: 'row', gap: spacing.md, marginBottom: spacing.md },
  colorDot: { width: 32, height: 32, borderRadius: 16 },
  colorDotActive: { borderWidth: 3, borderColor: colors.text },
  label: {
    fontFamily: font.medium,
    fontSize: fontSize.sm,
    color: colors.textSecondary,
    marginBottom: spacing.sm,
    marginTop: spacing.lg,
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
  row: { flexDirection: 'row', gap: spacing.md },
  halfField: { flex: 1 },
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
