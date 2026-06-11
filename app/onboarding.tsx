import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Animated,
} from 'react-native';
import { useRouter } from 'expo-router';
import { colors, spacing, radius, font, fontSize } from '@/lib/theme';
import { useApp } from '@/lib/store';
import {
  CreditCard,
  Calendar,
  TriangleAlert as AlertTriangle,
  DollarSign,
  BookOpen,
  ChevronRight,
  Check,
  X,
  Shield,
  Clock,
  Percent,
  Lock,
  GraduationCap,
  ChevronLeft,
  Star,
} from 'lucide-react-native';
import { ILLUSTRATIONS } from '@/components/OnboardingIllustrations';

interface QuizQuestion {
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

interface Lesson {
  id: string;
  title: string;
  subtitle: string;
  pages: { heading: string; body: string; highlight?: string }[];
  icon: React.ReactNode;
  accent: string;
  quiz: QuizQuestion;
}

const LESSONS: Lesson[] = [
  {
    id: 'corte',
    title: 'Fecha de Corte',
    subtitle: 'Your statement closing date',
    pages: [
      {
        heading: 'What is Fecha de Corte?',
        body: 'Every credit card has a "corte" date -- the day the bank closes your billing cycle and calculates your statement. All purchases made before this date become your official statement balance.',
        highlight: 'Think of it as a monthly photograph of your debt.',
      },
      {
        heading: 'Why does it matter?',
        body: 'After corte, the bank generates your statement with the exact amount you need to pay. New purchases after corte go to the NEXT cycle. Understanding this timing is the foundation of using credit cards correctly.',
      },
      {
        heading: 'How to use this knowledge',
        body: 'Know your corte date for each card. Before corte, review your spending. After corte, you will receive your statement -- that is the amount you need to pay in full. Purchases after corte give you the longest time before payment is due.',
      },
    ],
    icon: <Calendar size={28} color={colors.primary} />,
    accent: colors.primaryLight,
    quiz: {
      question: 'What happens on your fecha de corte?',
      options: [
        'You must pay your balance immediately',
        'The bank closes your billing cycle and creates your statement',
        'Your card stops working for 24 hours',
        'Interest is charged on your purchases',
      ],
      correctIndex: 1,
      explanation: 'Fecha de corte is when the bank takes a snapshot of your spending and creates the statement. You do NOT need to pay on this date -- that comes later at fecha de pago.',
    },
  },
  {
    id: 'pago',
    title: 'Fecha de Pago',
    subtitle: 'Your payment due date',
    pages: [
      {
        heading: 'What is Fecha de Pago?',
        body: 'This is the deadline to pay your statement balance. It typically falls 15-20 days after your corte date. This window between corte and pago is called your "grace period."',
        highlight: 'This is the most important date in your credit card life.',
      },
      {
        heading: 'The golden rule',
        body: 'Pay the FULL STATEMENT BALANCE by this date. Not the minimum. Not whatever feels comfortable. The full amount. This is the only way to completely avoid interest charges.',
      },
      {
        heading: 'What if you miss it?',
        body: 'If you pay late or pay less than the full statement, the bank charges interest -- not just on the unpaid portion, but often on your ENTIRE balance from the date of each purchase. Late payments also hurt your credit history.',
      },
    ],
    icon: <DollarSign size={28} color={colors.success} />,
    accent: colors.successLight,
    quiz: {
      question: 'To completely avoid interest charges, you must:',
      options: [
        'Pay the minimum amount shown on your statement',
        'Pay before your corte date',
        'Pay the full statement balance by fecha de pago',
        'Pay whatever you can each week',
      ],
      correctIndex: 2,
      explanation: 'Only paying the FULL statement balance by the due date avoids interest. Anything less -- even paying 99% -- can trigger interest on the entire balance in many banks.',
    },
  },
  {
    id: 'interest',
    title: 'Types of Interest',
    subtitle: 'How banks make money from your card',
    pages: [
      {
        heading: 'Regular Interest (Intereses Ordinarios)',
        body: 'This is charged when you do not pay the full statement balance. Rates in LATAM range from 18% to 50%+ annually. The bank charges interest on the average daily balance, which means every single day you carry a balance costs you money.',
        highlight: 'At 40% annual rate, $10,000 unpaid becomes $14,000 in one year.',
      },
      {
        heading: 'Late Payment Interest (Intereses Moratorios)',
        body: 'If you miss the payment deadline entirely, an ADDITIONAL penalty rate kicks in on top of regular interest. This is typically 5-10% higher than your normal rate. Some banks also charge a flat late fee.',
      },
      {
        heading: 'Cash Advance Interest',
        body: 'Withdrawing cash from your credit card has the highest interest rate, often 50%+ annually. Worse: there is usually NO grace period. Interest starts from the moment you withdraw, even if you pay your statement in full.',
        highlight: 'Never use a credit card to withdraw cash unless it is an emergency.',
      },
      {
        heading: 'How to pay zero interest',
        body: 'The answer is simple: always pay the full statement balance by fecha de pago. If you do this consistently, your credit card becomes a free 30-day loan. The bank earns nothing in interest from you -- and that is exactly the goal.',
      },
    ],
    icon: <Percent size={28} color={colors.error} />,
    accent: colors.errorLight,
    quiz: {
      question: 'Which type of credit card interest has NO grace period?',
      options: [
        'Regular purchase interest',
        'Late payment interest',
        'Cash advance interest',
        'Installment interest',
      ],
      correctIndex: 2,
      explanation: 'Cash advances start accruing interest immediately, with no grace period. Regular purchases give you until fecha de pago to pay without interest, but cash withdrawals do not.',
    },
  },
  {
    id: 'minimum',
    title: 'The Minimum Payment Trap',
    subtitle: 'Why paying the minimum is dangerous',
    pages: [
      {
        heading: 'What is the minimum payment?',
        body: 'The minimum payment is the smallest amount the bank accepts to keep your account in good standing. It is usually 5-10% of your statement balance, or a fixed minimum like $100-$300.',
        highlight: 'The minimum is designed to keep you in debt as long as possible.',
      },
      {
        heading: 'The math of minimum payments',
        body: 'If you owe $10,000 at 40% APR and pay only the minimum each month, it takes over 10 years to pay off. You would end up paying over $30,000 total -- more than 3 times the original amount. The bank profits enormously.',
      },
      {
        heading: 'When minimum payment is acceptable',
        body: 'Only in a genuine financial emergency where you literally cannot pay more. Even then, pay as much above the minimum as possible. Every extra dollar reduces the interest you pay. And make a plan to pay the full statement next month.',
      },
    ],
    icon: <AlertTriangle size={28} color={colors.warning} />,
    accent: colors.warningLight,
    quiz: {
      question: 'A $10,000 balance at 40% APR with only minimum payments will:',
      options: [
        'Be paid off in about 2 years',
        'Cost you roughly $12,000 total',
        'Take over 10 years and cost 3x the original amount',
        'Stay the same -- minimums cover the interest',
      ],
      correctIndex: 2,
      explanation: 'Minimum payments barely cover interest. Most of your payment goes to interest, not principal. A $10,000 balance becomes $30,000+ over a decade of minimum payments.',
    },
  },
  {
    id: 'notmoney',
    title: 'Cards Are Not Extra Money',
    subtitle: 'The most important mindset shift',
    pages: [
      {
        heading: 'A credit card is a payment tool',
        body: 'Your credit limit is NOT your money. It is a short-term loan that must be repaid within 30 days to avoid cost. Every peso you spend on a card must come from money you already have or will earn before the due date.',
        highlight: 'Think of your card as a 30-day deferred debit card.',
      },
      {
        heading: 'The danger of "available balance" thinking',
        body: 'When the bank says you have $50,000 available, it does not mean you can spend $50,000. It means you COULD borrow up to that amount. But can you repay it within 30 days? If not, you cannot afford it.',
      },
      {
        heading: 'The right way to think',
        body: 'Before every purchase, ask: "Do I have the real cash to pay this when the statement comes?" If the answer is no, do not buy it. This one habit prevents 90% of credit card problems.',
      },
    ],
    icon: <Shield size={28} color={colors.accent} />,
    accent: colors.accentLight,
    quiz: {
      question: 'Your credit limit of $50,000 means:',
      options: [
        'You have $50,000 to spend freely',
        'The bank gave you $50,000 as a bonus',
        'You can borrow up to $50,000 but must repay it',
        'You should try to spend close to $50,000 each month',
      ],
      correctIndex: 2,
      explanation: 'Your credit limit is a borrowing capacity, not free money. You should only spend what you can repay in full when the statement comes due.',
    },
  },
  {
    id: 'installments',
    title: 'Installments Lock Your Future',
    subtitle: 'How cuotas affect your cash flow',
    pages: [
      {
        heading: 'What are installments (cuotas)?',
        body: 'Installment purchases let you split a large purchase into monthly payments, often at 0% interest. Sounds great, right? But each installment commits a portion of your future income for months or years.',
      },
      {
        heading: 'The hidden risk',
        body: 'If you buy a $6,000 TV in 12 payments, you owe $500 every month for a year. Buy shoes for $3,000 in 6 payments: another $500/month. Suddenly $1,000 of your monthly income is locked before you buy groceries.',
        highlight: 'Installments feel small individually but stack up dangerously.',
      },
      {
        heading: 'The rule of thumb',
        body: 'Keep your total installment commitments under 15-20% of your monthly income. Before any new installment purchase, add up all existing monthly installment payments and ask: can I absorb another? If your installments plus fixed expenses exceed 50% of income, stop.',
      },
    ],
    icon: <Lock size={28} color={colors.gold} />,
    accent: colors.goldLight,
    quiz: {
      question: 'Buying in installments is risky because:',
      options: [
        'Installments always have hidden interest',
        'Each installment locks future income, reducing your flexibility',
        'Banks charge extra fees on every installment',
        'You cannot use the card while paying installments',
      ],
      correctIndex: 1,
      explanation: 'Even 0% interest installments lock your future cash flow. Multiple installment purchases stacking up can make it impossible to pay new statements in full, triggering interest.',
    },
  },
];

type Phase = 'welcome' | 'lesson' | 'quiz' | 'complete';

export default function OnboardingScreen() {
  const router = useRouter();
  const { updateProfile } = useApp();
  const [phase, setPhase] = useState<Phase>('welcome');
  const [lessonIdx, setLessonIdx] = useState(0);
  const [pageIdx, setPageIdx] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [showExplanation, setShowExplanation] = useState(false);
  const [passedLessons, setPassedLessons] = useState<string[]>([]);
  const fadeAnim = useRef(new Animated.Value(1)).current;

  const lesson = LESSONS[lessonIdx];
  const totalLessons = LESSONS.length;
  const completedCount = passedLessons.length;

  const animateTransition = (cb: () => void) => {
    Animated.timing(fadeAnim, { toValue: 0, duration: 120, useNativeDriver: true }).start(() => {
      cb();
      Animated.timing(fadeAnim, { toValue: 1, duration: 120, useNativeDriver: true }).start();
    });
  };

  const handleFinish = () => {
    updateProfile({ onboarding_completed: true });
    router.replace('/(tabs)');
  };

  const goToQuiz = () => {
    animateTransition(() => {
      setPhase('quiz');
      setSelectedAnswer(null);
      setShowExplanation(false);
    });
  };

  const handleQuizNext = () => {
    const isCorrect = selectedAnswer === lesson.quiz.correctIndex;
    if (isCorrect && !passedLessons.includes(lesson.id)) {
      setPassedLessons((prev) => [...prev, lesson.id]);
    }

    if (lessonIdx < totalLessons - 1) {
      animateTransition(() => {
        setLessonIdx((i) => i + 1);
        setPageIdx(0);
        setPhase('lesson');
        setSelectedAnswer(null);
        setShowExplanation(false);
      });
    } else {
      animateTransition(() => setPhase('complete'));
    }
  };

  const retryQuiz = () => {
    animateTransition(() => {
      setSelectedAnswer(null);
      setShowExplanation(false);
    });
  };

  // WELCOME SCREEN
  if (phase === 'welcome') {
    return (
      <View style={styles.container}>
        <View style={styles.welcomeContent}>
          <View style={styles.logoContainer}>
            <GraduationCap size={44} color={colors.primary} />
          </View>
          <Text style={styles.appName}>Corte School</Text>
          <Text style={styles.tagline}>
            6 essential lessons about{'\n'}how credit cards really work
          </Text>
          <View style={styles.lessonPreview}>
            {LESSONS.map((l, i) => (
              <View key={l.id} style={styles.previewItem}>
                <View style={[styles.previewDot, { backgroundColor: l.accent }]}>
                  {l.icon}
                </View>
                <View style={styles.previewText}>
                  <Text style={styles.previewTitle}>{l.title}</Text>
                  <Text style={styles.previewSubtitle}>{l.subtitle}</Text>
                </View>
              </View>
            ))}
          </View>
          <Text style={styles.welcomeNote}>
            Each lesson ends with a quick question to make sure you understand.
            Takes about 3-4 minutes total.
          </Text>
        </View>
        <TouchableOpacity
          style={styles.primaryButton}
          onPress={() => {
            setPhase('lesson');
            setLessonIdx(0);
            setPageIdx(0);
          }}
          activeOpacity={0.8}
        >
          <Text style={styles.primaryButtonText}>Start Lesson 1</Text>
          <ChevronRight size={20} color={colors.textInverse} />
        </TouchableOpacity>
      </View>
    );
  }

  // LESSON PAGES
  if (phase === 'lesson') {
    const page = lesson.pages[pageIdx];
    const isLastPage = pageIdx === lesson.pages.length - 1;
    return (
      <Animated.View style={[styles.container, { opacity: fadeAnim }]}>
        <View style={styles.topBar}>
          <View style={styles.lessonBadge}>
            <Text style={styles.lessonBadgeText}>
              Lesson {lessonIdx + 1}/{totalLessons}
            </Text>
          </View>
          <View style={styles.progressRow}>
            {lesson.pages.map((_, i) => (
              <View
                key={i}
                style={[styles.progressSeg, i <= pageIdx && { backgroundColor: colors.primary }]}
              />
            ))}
            <View
              style={[styles.progressSeg, styles.quizSeg]}
            />
          </View>
        </View>

        <ScrollView
          contentContainerStyle={styles.lessonScroll}
          showsVerticalScrollIndicator={false}
        >
          <View style={[styles.lessonIconRow, { backgroundColor: lesson.accent }]}>
            {lesson.icon}
            <Text style={styles.lessonTitle}>{lesson.title}</Text>
          </View>

          {ILLUSTRATIONS[lesson.id]?.[pageIdx] && (
            <View style={styles.illustrationContainer}>
              {React.createElement(ILLUSTRATIONS[lesson.id][pageIdx])}
            </View>
          )}

          <Text style={styles.pageHeading}>{page.heading}</Text>
          <Text style={styles.pageBody}>{page.body}</Text>

          {page.highlight && (
            <View style={[styles.highlightBox, { backgroundColor: lesson.accent }]}>
              <Star size={16} color={colors.text} />
              <Text style={styles.highlightText}>{page.highlight}</Text>
            </View>
          )}

          <Text style={styles.pageCounter}>
            Page {pageIdx + 1} of {lesson.pages.length}
          </Text>
        </ScrollView>

        <View style={styles.navRow}>
          {pageIdx > 0 && (
            <TouchableOpacity
              style={styles.backButton}
              onPress={() => animateTransition(() => setPageIdx((i) => i - 1))}
            >
              <ChevronLeft size={20} color={colors.textSecondary} />
              <Text style={styles.backButtonText}>Back</Text>
            </TouchableOpacity>
          )}
          <TouchableOpacity
            style={[styles.primaryButton, { flex: 1, marginLeft: pageIdx > 0 ? spacing.md : 0 }]}
            onPress={() => {
              if (isLastPage) {
                goToQuiz();
              } else {
                animateTransition(() => setPageIdx((i) => i + 1));
              }
            }}
            activeOpacity={0.8}
          >
            <Text style={styles.primaryButtonText}>
              {isLastPage ? 'Take Quiz' : 'Continue'}
            </Text>
            <ChevronRight size={20} color={colors.textInverse} />
          </TouchableOpacity>
        </View>
      </Animated.View>
    );
  }

  // QUIZ SCREEN
  if (phase === 'quiz') {
    const q = lesson.quiz;
    const isCorrect = selectedAnswer === q.correctIndex;
    return (
      <Animated.View style={[styles.container, { opacity: fadeAnim }]}>
        <View style={styles.topBar}>
          <View style={styles.lessonBadge}>
            <Text style={styles.lessonBadgeText}>
              Lesson {lessonIdx + 1} Quiz
            </Text>
          </View>
          <View style={styles.progressRow}>
            {lesson.pages.map((_, i) => (
              <View
                key={i}
                style={[styles.progressSeg, { backgroundColor: colors.primary }]}
              />
            ))}
            <View
              style={[styles.progressSeg, styles.quizSeg, { backgroundColor: colors.primary }]}
            />
          </View>
        </View>

        <ScrollView
          contentContainerStyle={styles.quizScroll}
          showsVerticalScrollIndicator={false}
        >
          <View style={[styles.quizHeader, { backgroundColor: lesson.accent }]}>
            {lesson.icon}
            <Text style={styles.quizHeaderText}>Check Your Understanding</Text>
          </View>

          <Text style={styles.quizQuestion}>{q.question}</Text>

          {q.options.map((opt, i) => {
            const chosen = selectedAnswer === i;
            const correct = i === q.correctIndex;
            let bg = colors.surface;
            let border = colors.border;
            let textCol = colors.text;
            if (showExplanation && correct) {
              bg = colors.successLight;
              border = colors.success;
              textCol = colors.successDark;
            } else if (showExplanation && chosen && !correct) {
              bg = colors.errorLight;
              border = colors.error;
              textCol = colors.errorDark;
            } else if (chosen) {
              bg = colors.primaryLight;
              border = colors.primary;
              textCol = colors.primary;
            }
            return (
              <TouchableOpacity
                key={i}
                style={[styles.optionButton, { backgroundColor: bg, borderColor: border }]}
                onPress={() => { if (!showExplanation) setSelectedAnswer(i); }}
                activeOpacity={showExplanation ? 1 : 0.7}
              >
                <View style={[styles.optionLetter, { borderColor: border }]}>
                  <Text style={[styles.optionLetterText, { color: textCol }]}>
                    {String.fromCharCode(65 + i)}
                  </Text>
                </View>
                <Text style={[styles.optionText, { color: textCol }]}>{opt}</Text>
                {showExplanation && correct && <Check size={20} color={colors.success} />}
                {showExplanation && chosen && !correct && <X size={20} color={colors.error} />}
              </TouchableOpacity>
            );
          })}

          {selectedAnswer !== null && !showExplanation && (
            <TouchableOpacity
              style={styles.primaryButton}
              onPress={() => setShowExplanation(true)}
              activeOpacity={0.8}
            >
              <Text style={styles.primaryButtonText}>Check Answer</Text>
            </TouchableOpacity>
          )}

          {showExplanation && (
            <View style={styles.explanationSection}>
              <View
                style={[
                  styles.resultBanner,
                  { backgroundColor: isCorrect ? colors.successLight : colors.errorLight },
                ]}
              >
                {isCorrect ? (
                  <Check size={24} color={colors.success} />
                ) : (
                  <X size={24} color={colors.error} />
                )}
                <Text
                  style={[
                    styles.resultText,
                    { color: isCorrect ? colors.successDark : colors.errorDark },
                  ]}
                >
                  {isCorrect ? 'Correct!' : 'Not quite right'}
                </Text>
              </View>
              <View style={styles.explanationBox}>
                <Text style={styles.explanationText}>{q.explanation}</Text>
              </View>

              {isCorrect ? (
                <TouchableOpacity
                  style={styles.primaryButton}
                  onPress={handleQuizNext}
                  activeOpacity={0.8}
                >
                  <Text style={styles.primaryButtonText}>
                    {lessonIdx < totalLessons - 1
                      ? `Start Lesson ${lessonIdx + 2}`
                      : 'See Results'}
                  </Text>
                  <ChevronRight size={20} color={colors.textInverse} />
                </TouchableOpacity>
              ) : (
                <View style={styles.retryRow}>
                  <TouchableOpacity
                    style={styles.retryButton}
                    onPress={retryQuiz}
                    activeOpacity={0.8}
                  >
                    <Text style={styles.retryButtonText}>Try Again</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.primaryButton, { flex: 1 }]}
                    onPress={handleQuizNext}
                    activeOpacity={0.8}
                  >
                    <Text style={styles.primaryButtonText}>
                      {lessonIdx < totalLessons - 1 ? 'Continue Anyway' : 'See Results'}
                    </Text>
                  </TouchableOpacity>
                </View>
              )}
            </View>
          )}
        </ScrollView>
      </Animated.View>
    );
  }

  // COMPLETION SCREEN
  const allPassed = passedLessons.length === totalLessons;
  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.completeScroll} showsVerticalScrollIndicator={false}>
        <View style={styles.completeContent}>
          <View
            style={[
              styles.completeBadge,
              { backgroundColor: allPassed ? colors.successLight : colors.warningLight },
            ]}
          >
            {allPassed ? (
              <GraduationCap size={48} color={colors.success} />
            ) : (
              <BookOpen size={48} color={colors.warning} />
            )}
          </View>
          <Text style={styles.completeTitle}>
            {allPassed ? 'You Graduated!' : 'Course Complete'}
          </Text>
          <Text style={styles.completeScore}>
            {passedLessons.length} of {totalLessons} quizzes passed
          </Text>

          <View style={styles.lessonResults}>
            {LESSONS.map((l, i) => {
              const passed = passedLessons.includes(l.id);
              return (
                <View key={l.id} style={styles.resultRow}>
                  <View style={[styles.resultDot, { backgroundColor: l.accent }]}>
                    {l.icon}
                  </View>
                  <Text style={styles.resultLesson}>{l.title}</Text>
                  <View
                    style={[
                      styles.resultStatus,
                      { backgroundColor: passed ? colors.successLight : colors.errorLight },
                    ]}
                  >
                    {passed ? (
                      <Check size={14} color={colors.success} />
                    ) : (
                      <X size={14} color={colors.error} />
                    )}
                  </View>
                </View>
              );
            })}
          </View>

          <Text style={styles.completeMessage}>
            {allPassed
              ? 'You now understand the fundamentals of credit card behavior. Corte will help you apply this knowledge every day.'
              : 'You can revisit these lessons anytime in the Education section. The important thing is you started learning.'}
          </Text>
        </View>
      </ScrollView>
      <View style={styles.completeButtonArea}>
        <TouchableOpacity
          style={styles.primaryButton}
          onPress={handleFinish}
          activeOpacity={0.8}
        >
          <Text style={styles.primaryButtonText}>Enter Corte</Text>
          <ChevronRight size={20} color={colors.textInverse} />
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.bg,
    paddingHorizontal: spacing.xxl,
    paddingTop: 56,
    paddingBottom: 36,
  },
  // Welcome
  welcomeContent: { flex: 1 },
  logoContainer: {
    width: 72,
    height: 72,
    borderRadius: radius.xl,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.xl,
  },
  appName: {
    fontFamily: font.bold,
    fontSize: fontSize.xxxl,
    color: colors.text,
    marginBottom: spacing.xs,
  },
  tagline: {
    fontFamily: font.medium,
    fontSize: fontSize.lg,
    color: colors.textSecondary,
    lineHeight: 26,
    marginBottom: spacing.xxl,
  },
  lessonPreview: { gap: spacing.md, marginBottom: spacing.xxl },
  previewItem: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  previewDot: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  previewText: { flex: 1 },
  previewTitle: { fontFamily: font.semibold, fontSize: fontSize.md, color: colors.text },
  previewSubtitle: { fontFamily: font.regular, fontSize: fontSize.sm, color: colors.textTertiary, marginTop: 1 },
  welcomeNote: {
    fontFamily: font.regular,
    fontSize: fontSize.sm,
    color: colors.textTertiary,
    lineHeight: 20,
  },
  // Buttons
  primaryButton: {
    flexDirection: 'row',
    backgroundColor: colors.primary,
    height: 56,
    borderRadius: radius.lg,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
  },
  primaryButtonText: {
    fontFamily: font.semibold,
    fontSize: fontSize.lg,
    color: colors.textInverse,
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 56,
    paddingHorizontal: spacing.lg,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    gap: spacing.xs,
  },
  backButtonText: {
    fontFamily: font.medium,
    fontSize: fontSize.md,
    color: colors.textSecondary,
  },
  // Top bar
  topBar: { marginBottom: spacing.xl },
  lessonBadge: {
    alignSelf: 'flex-start',
    backgroundColor: colors.primaryLight,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: radius.full,
    marginBottom: spacing.md,
  },
  lessonBadgeText: {
    fontFamily: font.semibold,
    fontSize: fontSize.xs,
    color: colors.primary,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  progressRow: { flexDirection: 'row', gap: 4 },
  progressSeg: {
    flex: 1,
    height: 4,
    borderRadius: 2,
    backgroundColor: colors.border,
  },
  quizSeg: { maxWidth: 40 },
  // Lesson
  lessonScroll: { flexGrow: 1, paddingBottom: spacing.xl },
  lessonIconRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.lg,
    borderRadius: radius.lg,
    marginBottom: spacing.xxl,
  },
  lessonTitle: {
    fontFamily: font.bold,
    fontSize: fontSize.xl,
    color: colors.text,
  },
  illustrationContainer: {
    alignItems: 'center',
    marginBottom: spacing.xl,
  },
  pageHeading: {
    fontFamily: font.bold,
    fontSize: fontSize.xl,
    color: colors.text,
    marginBottom: spacing.md,
    lineHeight: 28,
  },
  pageBody: {
    fontFamily: font.regular,
    fontSize: fontSize.md,
    color: colors.textSecondary,
    lineHeight: 24,
    marginBottom: spacing.lg,
  },
  highlightBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.md,
    padding: spacing.lg,
    borderRadius: radius.md,
    marginBottom: spacing.lg,
  },
  highlightText: {
    fontFamily: font.medium,
    fontSize: fontSize.md,
    color: colors.text,
    flex: 1,
    lineHeight: 22,
  },
  pageCounter: {
    fontFamily: font.regular,
    fontSize: fontSize.xs,
    color: colors.textTertiary,
    textAlign: 'center',
    marginTop: spacing.lg,
  },
  navRow: { flexDirection: 'row', alignItems: 'center' },
  // Quiz
  quizScroll: { flexGrow: 1, paddingBottom: spacing.xl },
  quizHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.lg,
    borderRadius: radius.lg,
    marginBottom: spacing.xxl,
  },
  quizHeaderText: {
    fontFamily: font.semibold,
    fontSize: fontSize.lg,
    color: colors.text,
  },
  quizQuestion: {
    fontFamily: font.bold,
    fontSize: fontSize.xl,
    color: colors.text,
    marginBottom: spacing.xxl,
    lineHeight: 28,
  },
  optionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.lg,
    borderRadius: radius.md,
    borderWidth: 1.5,
    marginBottom: spacing.md,
    gap: spacing.md,
  },
  optionLetter: {
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  optionLetterText: {
    fontFamily: font.bold,
    fontSize: fontSize.sm,
  },
  optionText: {
    fontFamily: font.medium,
    fontSize: fontSize.md,
    flex: 1,
  },
  explanationSection: { marginTop: spacing.lg },
  resultBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.lg,
    borderRadius: radius.md,
    marginBottom: spacing.md,
  },
  resultText: {
    fontFamily: font.bold,
    fontSize: fontSize.lg,
  },
  explanationBox: {
    backgroundColor: colors.surfaceAlt,
    padding: spacing.lg,
    borderRadius: radius.md,
    marginBottom: spacing.xl,
  },
  explanationText: {
    fontFamily: font.regular,
    fontSize: fontSize.md,
    color: colors.textSecondary,
    lineHeight: 22,
  },
  retryRow: { flexDirection: 'row', gap: spacing.md },
  retryButton: {
    height: 56,
    paddingHorizontal: spacing.xl,
    borderRadius: radius.lg,
    borderWidth: 1.5,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  retryButtonText: {
    fontFamily: font.medium,
    fontSize: fontSize.md,
    color: colors.textSecondary,
  },
  // Complete
  completeScroll: { flexGrow: 1 },
  completeContent: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  completeBadge: {
    width: 96,
    height: 96,
    borderRadius: 48,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.xxl,
  },
  completeTitle: {
    fontFamily: font.bold,
    fontSize: fontSize.xxxl,
    color: colors.text,
    marginBottom: spacing.sm,
  },
  completeScore: {
    fontFamily: font.medium,
    fontSize: fontSize.lg,
    color: colors.primary,
    marginBottom: spacing.xxl,
  },
  lessonResults: {
    width: '100%',
    gap: spacing.sm,
    marginBottom: spacing.xxl,
  },
  resultRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.surface,
    padding: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.borderLight,
  },
  resultDot: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  resultLesson: { fontFamily: font.medium, fontSize: fontSize.md, color: colors.text, flex: 1 },
  resultStatus: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  completeMessage: {
    fontFamily: font.regular,
    fontSize: fontSize.md,
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: 22,
    paddingHorizontal: spacing.md,
  },
  completeButtonArea: { paddingTop: spacing.lg },
});
