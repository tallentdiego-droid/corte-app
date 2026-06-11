import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { colors, spacing, radius, font, fontSize } from '@/lib/theme';
import { useApp } from '@/lib/store';
import { getNextDate, daysUntil, formatCurrency, getCycleTotal } from '@/lib/cardLogic';
import { ChevronLeft, ChevronRight, CreditCard, Calendar as CalIcon } from 'lucide-react-native';

const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

interface DayEvent {
  type: 'corte' | 'pago';
  card: string;
  color: string;
  amount?: number;
}

export default function CalendarScreen() {
  const { cards, transactions } = useApp();
  const today = new Date();
  const [viewMonth, setViewMonth] = useState(today.getMonth());
  const [viewYear, setViewYear] = useState(today.getFullYear());

  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
  const firstDayOffset = (new Date(viewYear, viewMonth, 1).getDay() + 6) % 7;

  const eventMap: Record<number, DayEvent[]> = {};
  cards.forEach((card) => {
    const corte = card.corte_day <= daysInMonth ? card.corte_day : daysInMonth;
    const pago = card.pago_day <= daysInMonth ? card.pago_day : daysInMonth;
    if (!eventMap[corte]) eventMap[corte] = [];
    eventMap[corte].push({ type: 'corte', card: card.nickname, color: card.color });
    if (!eventMap[pago]) eventMap[pago] = [];
    eventMap[pago].push({
      type: 'pago',
      card: card.nickname,
      color: card.color,
      amount: card.current_statement_balance,
    });
  });

  const upcomingEvents: { day: number; events: DayEvent[] }[] = [];
  for (let d = 1; d <= daysInMonth; d++) {
    const dt = new Date(viewYear, viewMonth, d);
    if (dt >= today && eventMap[d]) {
      upcomingEvents.push({ day: d, events: eventMap[d] });
    }
  }

  const prevMonth = () => {
    if (viewMonth === 0) {
      setViewMonth(11);
      setViewYear((y) => y - 1);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const nextMonth = () => {
    if (viewMonth === 11) {
      setViewMonth(0);
      setViewYear((y) => y + 1);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const calendarCells: (number | null)[] = [];
  for (let i = 0; i < firstDayOffset; i++) calendarCells.push(null);
  for (let d = 1; d <= daysInMonth; d++) calendarCells.push(d);
  while (calendarCells.length % 7 !== 0) calendarCells.push(null);

  return (
    <View style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.title}>Calendar</Text>
        <Text style={styles.subtitle}>Your card dates at a glance</Text>

        <View style={styles.monthNav}>
          <TouchableOpacity onPress={prevMonth} style={styles.navBtn}>
            <ChevronLeft size={22} color={colors.text} />
          </TouchableOpacity>
          <Text style={styles.monthLabel}>
            {MONTHS[viewMonth]} {viewYear}
          </Text>
          <TouchableOpacity onPress={nextMonth} style={styles.navBtn}>
            <ChevronRight size={22} color={colors.text} />
          </TouchableOpacity>
        </View>

        <View style={styles.calendarGrid}>
          {WEEKDAYS.map((w) => (
            <View key={w} style={styles.weekdayCell}>
              <Text style={styles.weekdayText}>{w}</Text>
            </View>
          ))}
          {calendarCells.map((day, i) => {
            const isToday =
              day === today.getDate() &&
              viewMonth === today.getMonth() &&
              viewYear === today.getFullYear();
            const events = day ? eventMap[day] : undefined;
            return (
              <View key={i} style={styles.dayCell}>
                {day && (
                  <>
                    <View
                      style={[
                        styles.dayNumber,
                        isToday && styles.todayNumber,
                      ]}
                    >
                      <Text
                        style={[
                          styles.dayText,
                          isToday && styles.todayText,
                        ]}
                      >
                        {day}
                      </Text>
                    </View>
                    {events && (
                      <View style={styles.eventDots}>
                        {events.map((e, j) => (
                          <View
                            key={j}
                            style={[
                              styles.eventDot,
                              {
                                backgroundColor:
                                  e.type === 'corte' ? colors.warning : colors.success,
                              },
                            ]}
                          />
                        ))}
                      </View>
                    )}
                  </>
                )}
              </View>
            );
          })}
        </View>

        <View style={styles.legend}>
          <View style={styles.legendItem}>
            <View style={[styles.legendDot, { backgroundColor: colors.warning }]} />
            <Text style={styles.legendText}>Corte</Text>
          </View>
          <View style={styles.legendItem}>
            <View style={[styles.legendDot, { backgroundColor: colors.success }]} />
            <Text style={styles.legendText}>Pago</Text>
          </View>
        </View>

        {upcomingEvents.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Upcoming This Month</Text>
            {upcomingEvents.map(({ day, events }) =>
              events.map((e, i) => (
                <View key={`${day}-${i}`} style={styles.eventRow}>
                  <View
                    style={[
                      styles.eventType,
                      {
                        backgroundColor:
                          e.type === 'corte' ? colors.warningLight : colors.successLight,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.eventTypeText,
                        {
                          color: e.type === 'corte' ? colors.warningDark : colors.successDark,
                        },
                      ]}
                    >
                      {e.type === 'corte' ? 'CORTE' : 'PAGO'}
                    </Text>
                  </View>
                  <View style={styles.eventInfo}>
                    <Text style={styles.eventCard}>{e.card}</Text>
                    <Text style={styles.eventDate}>
                      {MONTHS[viewMonth]} {day}
                      {e.amount ? ` - Due: ${formatCurrency(e.amount)}` : ''}
                    </Text>
                  </View>
                </View>
              ))
            )}
          </View>
        )}

        {cards.length === 0 && (
          <View style={styles.emptyState}>
            <CalIcon size={40} color={colors.textTertiary} />
            <Text style={styles.emptyTitle}>No card dates to show</Text>
            <Text style={styles.emptyBody}>
              Add a credit card to see your corte and payment dates mapped on the
              calendar. Timing awareness prevents missed payments and interest charges.
            </Text>
          </View>
        )}

        <View style={{ height: 20 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  scroll: { paddingHorizontal: spacing.xl, paddingTop: 60, paddingBottom: 20 },
  title: { fontFamily: font.bold, fontSize: fontSize.xxl, color: colors.text },
  subtitle: {
    fontFamily: font.regular,
    fontSize: fontSize.sm,
    color: colors.textSecondary,
    marginTop: 2,
    marginBottom: spacing.xxl,
  },
  monthNav: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.xl,
  },
  navBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },
  monthLabel: { fontFamily: font.semibold, fontSize: fontSize.lg, color: colors.text },
  calendarGrid: { flexDirection: 'row', flexWrap: 'wrap' },
  weekdayCell: {
    width: '14.28%',
    alignItems: 'center',
    paddingBottom: spacing.sm,
  },
  weekdayText: {
    fontFamily: font.medium,
    fontSize: fontSize.xs,
    color: colors.textTertiary,
  },
  dayCell: {
    width: '14.28%',
    aspectRatio: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 2,
  },
  dayNumber: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  todayNumber: { backgroundColor: colors.primary },
  dayText: { fontFamily: font.regular, fontSize: fontSize.sm, color: colors.text },
  todayText: { color: colors.textInverse, fontFamily: font.semibold },
  eventDots: {
    flexDirection: 'row',
    gap: 3,
    position: 'absolute',
    bottom: 2,
  },
  eventDot: { width: 5, height: 5, borderRadius: 2.5 },
  legend: {
    flexDirection: 'row',
    gap: spacing.xl,
    justifyContent: 'center',
    marginTop: spacing.lg,
    marginBottom: spacing.xxl,
  },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  legendDot: { width: 8, height: 8, borderRadius: 4 },
  legendText: { fontFamily: font.medium, fontSize: fontSize.sm, color: colors.textSecondary },
  section: { marginBottom: spacing.xxl },
  sectionTitle: {
    fontFamily: font.semibold,
    fontSize: fontSize.lg,
    color: colors.text,
    marginBottom: spacing.md,
  },
  eventRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.surface,
    padding: spacing.md,
    borderRadius: radius.md,
    marginBottom: spacing.sm,
    borderWidth: 1,
    borderColor: colors.borderLight,
  },
  eventType: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: radius.sm,
  },
  eventTypeText: { fontFamily: font.bold, fontSize: fontSize.xs },
  eventInfo: { flex: 1 },
  eventCard: { fontFamily: font.semibold, fontSize: fontSize.md, color: colors.text },
  eventDate: { fontFamily: font.regular, fontSize: fontSize.sm, color: colors.textSecondary, marginTop: 2 },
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
