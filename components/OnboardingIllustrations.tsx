import React from 'react';
import Svg, {
  Rect,
  Circle,
  Path,
  Text as SvgText,
  G,
  Line,
  Defs,
  LinearGradient,
  Stop,
  RoundedRect,
} from 'react-native-svg';

const W = 280;
const H = 200;

// Lesson 1: Fecha de Corte

export function CorteCalendarIllustration() {
  return (
    <Svg width={W} height={H} viewBox="0 0 280 200">
      <Defs>
        <LinearGradient id="calBg" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#E6F5F0" />
          <Stop offset="1" stopColor="#DCFCE7" />
        </LinearGradient>
      </Defs>
      <Rect x="0" y="0" width="280" height="200" rx="16" fill="url(#calBg)" />
      {/* Calendar body */}
      <Rect x="60" y="30" width="160" height="140" rx="12" fill="#FFFFFF" stroke="#E4E7EC" strokeWidth="1.5" />
      {/* Calendar header */}
      <Rect x="60" y="30" width="160" height="36" rx="12" fill="#0C6B58" />
      <SvgText x="140" y="53" fontSize="13" fontWeight="600" fill="#FFFFFF" textAnchor="middle">ABRIL 2026</SvgText>
      {/* Grid lines */}
      {[0, 1, 2, 3].map((row) =>
        [0, 1, 2, 3, 4, 5, 6].map((col) => {
          const day = row * 7 + col + 1;
          if (day > 30) return null;
          const cx = 76 + col * 22;
          const cy = 82 + row * 24;
          const isCorte = day === 15;
          return (
            <G key={`${row}-${col}`}>
              {isCorte && <Circle cx={cx} cy={cy} r="11" fill="#0C6B58" />}
              <SvgText
                x={cx}
                y={cy + 4}
                fontSize="10"
                fontWeight={isCorte ? '700' : '400'}
                fill={isCorte ? '#FFFFFF' : '#6B7280'}
                textAnchor="middle"
              >
                {day}
              </SvgText>
            </G>
          );
        })
      )}
      {/* Scissors icon */}
      <Path d="M30 100 L55 85" stroke="#0C6B58" strokeWidth="2" strokeDasharray="4,3" />
      <Circle cx="26" cy="104" r="6" fill="none" stroke="#0C6B58" strokeWidth="1.5" />
      <Circle cx="26" cy="92" r="6" fill="none" stroke="#0C6B58" strokeWidth="1.5" />
      {/* Arrow pointing to day 15 */}
      <Path d="M232 82 L225 78 L225 86 Z" fill="#0C6B58" />
      <Line x1="225" y1="82" x2="250" y2="82" stroke="#0C6B58" strokeWidth="2" />
      <SvgText x="252" y="86" fontSize="9" fontWeight="600" fill="#0C6B58">CORTE</SvgText>
    </Svg>
  );
}

export function CorteSnapshotIllustration() {
  return (
    <Svg width={W} height={H} viewBox="0 0 280 200">
      <Defs>
        <LinearGradient id="snapBg" x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0" stopColor="#E6F5F0" />
          <Stop offset="1" stopColor="#E0F2FE" />
        </LinearGradient>
      </Defs>
      <Rect x="0" y="0" width="280" height="200" rx="16" fill="url(#snapBg)" />
      {/* Camera body */}
      <Rect x="90" y="30" width="100" height="70" rx="10" fill="#FFFFFF" stroke="#0C6B58" strokeWidth="2" />
      <Circle cx="140" cy="62" r="20" fill="none" stroke="#0C6B58" strokeWidth="2" />
      <Circle cx="140" cy="62" r="12" fill="#E6F5F0" stroke="#0C6B58" strokeWidth="1.5" />
      <Rect x="120" y="26" width="40" height="10" rx="5" fill="#0C6B58" />
      {/* Flash */}
      <Circle cx="165" cy="42" r="4" fill="#CA8A04" />
      {/* Photo coming out */}
      <Rect x="95" y="108" width="90" height="70" rx="6" fill="#FFFFFF" stroke="#E4E7EC" strokeWidth="1.5" />
      {/* Statement lines on photo */}
      <Rect x="105" y="118" width="50" height="4" rx="2" fill="#0C6B58" />
      <Rect x="105" y="128" width="70" height="3" rx="1.5" fill="#E4E7EC" />
      <Rect x="105" y="136" width="60" height="3" rx="1.5" fill="#E4E7EC" />
      <Rect x="105" y="144" width="65" height="3" rx="1.5" fill="#E4E7EC" />
      <Line x1="105" y1="155" x2="175" y2="155" stroke="#E4E7EC" strokeWidth="1" />
      <SvgText x="105" y="168" fontSize="10" fontWeight="700" fill="#0C6B58">$12,350</SvgText>
      <SvgText x="175" y="168" fontSize="8" fill="#6B7280" textAnchor="end">Total</SvgText>
    </Svg>
  );
}

export function CorteTimingIllustration() {
  return (
    <Svg width={W} height={H} viewBox="0 0 280 200">
      <Defs>
        <LinearGradient id="timeBg" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#E6F5F0" />
          <Stop offset="1" stopColor="#F8F9FB" />
        </LinearGradient>
      </Defs>
      <Rect x="0" y="0" width="280" height="200" rx="16" fill="url(#timeBg)" />
      {/* Timeline */}
      <Line x1="40" y1="100" x2="240" y2="100" stroke="#E4E7EC" strokeWidth="3" />
      {/* Before corte zone */}
      <Rect x="40" y="94" width="80" height="12" rx="6" fill="#FEF3C7" />
      {/* After corte zone */}
      <Rect x="140" y="94" width="100" height="12" rx="6" fill="#DCFCE7" />
      {/* Corte marker */}
      <Circle cx="130" cy="100" r="10" fill="#0C6B58" />
      <SvgText x="130" y="104" fontSize="9" fontWeight="700" fill="#FFFFFF" textAnchor="middle">C</SvgText>
      {/* Labels */}
      <SvgText x="80" y="80" fontSize="10" fontWeight="600" fill="#D97706" textAnchor="middle">This cycle</SvgText>
      <SvgText x="190" y="80" fontSize="10" fontWeight="600" fill="#16A34A" textAnchor="middle">Next cycle</SvgText>
      {/* Shopping bags */}
      <Rect x="55" y="118" width="20" height="22" rx="3" fill="#D97706" opacity="0.3" />
      <Line x1="60" y1="118" x2="60" y2="112" stroke="#D97706" strokeWidth="1.5" />
      <Line x1="70" y1="118" x2="70" y2="112" stroke="#D97706" strokeWidth="1.5" />
      <SvgText x="65" y="155" fontSize="8" fill="#D97706" textAnchor="middle">Pay now</SvgText>
      <Rect x="175" y="118" width="20" height="22" rx="3" fill="#16A34A" opacity="0.3" />
      <Line x1="180" y1="118" x2="180" y2="112" stroke="#16A34A" strokeWidth="1.5" />
      <Line x1="190" y1="118" x2="190" y2="112" stroke="#16A34A" strokeWidth="1.5" />
      <SvgText x="185" y="155" fontSize="8" fill="#16A34A" textAnchor="middle">Pay later</SvgText>
      {/* Arrow */}
      <Path d="M200 55 C210 45, 230 45, 235 60" stroke="#16A34A" strokeWidth="1.5" fill="none" strokeDasharray="3,2" />
      <Path d="M233 55 L237 62 L230 61" fill="#16A34A" />
      <SvgText x="218" y="42" fontSize="8" fill="#16A34A" textAnchor="middle">Longest</SvgText>
      <SvgText x="218" y="50" fontSize="8" fill="#16A34A" textAnchor="middle">grace period</SvgText>
    </Svg>
  );
}

// Lesson 2: Fecha de Pago

export function PagoDeadlineIllustration() {
  return (
    <Svg width={W} height={H} viewBox="0 0 280 200">
      <Defs>
        <LinearGradient id="pagoBg" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#DCFCE7" />
          <Stop offset="1" stopColor="#E6F5F0" />
        </LinearGradient>
      </Defs>
      <Rect x="0" y="0" width="280" height="200" rx="16" fill="url(#pagoBg)" />
      {/* Timeline bar */}
      <Rect x="30" y="85" width="220" height="8" rx="4" fill="#E4E7EC" />
      {/* Grace period fill */}
      <Rect x="90" y="85" width="110" height="8" rx="4" fill="#16A34A" opacity="0.3" />
      {/* Corte marker */}
      <Circle cx="90" cy="89" r="8" fill="#0C6B58" />
      <SvgText x="90" y="93" fontSize="8" fontWeight="700" fill="#FFF" textAnchor="middle">C</SvgText>
      <SvgText x="90" y="70" fontSize="9" fontWeight="600" fill="#0C6B58" textAnchor="middle">Corte</SvgText>
      <SvgText x="90" y="115" fontSize="8" fill="#6B7280" textAnchor="middle">Day 15</SvgText>
      {/* Pago marker */}
      <Circle cx="200" cy="89" r="8" fill="#16A34A" />
      <SvgText x="200" y="93" fontSize="8" fontWeight="700" fill="#FFF" textAnchor="middle">P</SvgText>
      <SvgText x="200" y="70" fontSize="9" fontWeight="600" fill="#16A34A" textAnchor="middle">Pago</SvgText>
      <SvgText x="200" y="115" fontSize="8" fill="#6B7280" textAnchor="middle">Day 5</SvgText>
      {/* Grace period bracket */}
      <Line x1="100" y1="130" x2="190" y2="130" stroke="#16A34A" strokeWidth="1.5" />
      <Line x1="100" y1="126" x2="100" y2="134" stroke="#16A34A" strokeWidth="1.5" />
      <Line x1="190" y1="126" x2="190" y2="134" stroke="#16A34A" strokeWidth="1.5" />
      <SvgText x="145" y="148" fontSize="10" fontWeight="600" fill="#16A34A" textAnchor="middle">~20 days grace period</SvgText>
      {/* Clock icon */}
      <Circle cx="145" cy="40" r="18" fill="#FFFFFF" stroke="#16A34A" strokeWidth="2" />
      <Line x1="145" y1="40" x2="145" y2="30" stroke="#16A34A" strokeWidth="2" strokeLinecap="round" />
      <Line x1="145" y1="40" x2="153" y2="40" stroke="#16A34A" strokeWidth="2" strokeLinecap="round" />
      <Circle cx="145" cy="40" r="2" fill="#16A34A" />
    </Svg>
  );
}

export function PagoGoldenRuleIllustration() {
  return (
    <Svg width={W} height={H} viewBox="0 0 280 200">
      <Defs>
        <LinearGradient id="goldBg" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#FEF9C3" />
          <Stop offset="1" stopColor="#DCFCE7" />
        </LinearGradient>
      </Defs>
      <Rect x="0" y="0" width="280" height="200" rx="16" fill="url(#goldBg)" />
      {/* Statement document */}
      <Rect x="80" y="20" width="120" height="90" rx="8" fill="#FFFFFF" stroke="#E4E7EC" strokeWidth="1.5" />
      <Rect x="92" y="32" width="60" height="4" rx="2" fill="#0C6B58" />
      <Rect x="92" y="42" width="96" height="3" rx="1.5" fill="#E4E7EC" />
      <Rect x="92" y="50" width="80" height="3" rx="1.5" fill="#E4E7EC" />
      <Line x1="92" y1="62" x2="188" y2="62" stroke="#E4E7EC" strokeWidth="1" />
      <SvgText x="92" y="78" fontSize="8" fill="#6B7280">Statement Balance:</SvgText>
      <SvgText x="92" y="95" fontSize="16" fontWeight="700" fill="#0C6B58">$12,350</SvgText>
      {/* Big check mark */}
      <Circle cx="140" cy="145" r="28" fill="#16A34A" opacity="0.15" />
      <Circle cx="140" cy="145" r="20" fill="#16A34A" />
      <Path d="M130 145 L137 152 L152 137" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <SvgText x="140" y="186" fontSize="10" fontWeight="600" fill="#16A34A" textAnchor="middle">Pay this amount IN FULL</SvgText>
    </Svg>
  );
}

export function PagoConsequencesIllustration() {
  return (
    <Svg width={W} height={H} viewBox="0 0 280 200">
      <Defs>
        <LinearGradient id="consBg" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#FEE2E2" />
          <Stop offset="1" stopColor="#FEF3C7" />
        </LinearGradient>
      </Defs>
      <Rect x="0" y="0" width="280" height="200" rx="16" fill="url(#consBg)" />
      {/* Two paths */}
      {/* Left path - good */}
      <Rect x="20" y="25" width="110" height="150" rx="10" fill="#FFFFFF" stroke="#16A34A" strokeWidth="1.5" />
      <Circle cx="75" cy="55" r="16" fill="#DCFCE7" />
      <Path d="M68 55 L73 60 L83 50" stroke="#16A34A" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <SvgText x="75" y="84" fontSize="10" fontWeight="700" fill="#16A34A" textAnchor="middle">Pay in full</SvgText>
      <SvgText x="75" y="100" fontSize="8" fill="#6B7280" textAnchor="middle">Interest: $0</SvgText>
      <SvgText x="75" y="115" fontSize="8" fill="#6B7280" textAnchor="middle">Credit score: up</SvgText>
      <SvgText x="75" y="130" fontSize="8" fill="#6B7280" textAnchor="middle">Total cost: $12,350</SvgText>
      <SvgText x="75" y="162" fontSize="11" fontWeight="700" fill="#16A34A" textAnchor="middle">$0 extra</SvgText>
      {/* Right path - bad */}
      <Rect x="150" y="25" width="110" height="150" rx="10" fill="#FFFFFF" stroke="#DC2626" strokeWidth="1.5" />
      <Circle cx="205" cy="55" r="16" fill="#FEE2E2" />
      <SvgText x="205" y="61" fontSize="18" fontWeight="700" fill="#DC2626" textAnchor="middle">!</SvgText>
      <SvgText x="205" y="84" fontSize="10" fontWeight="700" fill="#DC2626" textAnchor="middle">Pay minimum</SvgText>
      <SvgText x="205" y="100" fontSize="8" fill="#6B7280" textAnchor="middle">Interest: 40% APR</SvgText>
      <SvgText x="205" y="115" fontSize="8" fill="#6B7280" textAnchor="middle">On ENTIRE balance</SvgText>
      <SvgText x="205" y="130" fontSize="8" fill="#6B7280" textAnchor="middle">Credit score: risk</SvgText>
      <SvgText x="205" y="162" fontSize="11" fontWeight="700" fill="#DC2626" textAnchor="middle">+$4,940/yr</SvgText>
    </Svg>
  );
}

// Lesson 3: Types of Interest

export function InterestRegularIllustration() {
  return (
    <Svg width={W} height={H} viewBox="0 0 280 200">
      <Defs>
        <LinearGradient id="intBg" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#FEE2E2" />
          <Stop offset="1" stopColor="#FEF3C7" />
        </LinearGradient>
      </Defs>
      <Rect x="0" y="0" width="280" height="200" rx="16" fill="url(#intBg)" />
      {/* Growing bar chart showing balance growth */}
      <Line x1="50" y1="170" x2="250" y2="170" stroke="#E4E7EC" strokeWidth="1.5" />
      <Line x1="50" y1="170" x2="50" y2="30" stroke="#E4E7EC" strokeWidth="1.5" />
      {/* Bars */}
      <Rect x="70" y="100" width="30" height="70" rx="4" fill="#0C6B58" opacity="0.8" />
      <SvgText x="85" y="95" fontSize="8" fontWeight="600" fill="#0C6B58" textAnchor="middle">$10K</SvgText>
      <Rect x="115" y="80" width="30" height="90" rx="4" fill="#D97706" opacity="0.8" />
      <SvgText x="130" y="75" fontSize="8" fontWeight="600" fill="#D97706" textAnchor="middle">$12K</SvgText>
      <Rect x="160" y="60" width="30" height="110" rx="4" fill="#DC2626" opacity="0.7" />
      <SvgText x="175" y="55" fontSize="8" fontWeight="600" fill="#DC2626" textAnchor="middle">$14K</SvgText>
      <Rect x="205" y="38" width="30" height="132" rx="4" fill="#DC2626" opacity="0.9" />
      <SvgText x="220" y="33" fontSize="8" fontWeight="600" fill="#DC2626" textAnchor="middle">$17K</SvgText>
      {/* Labels */}
      <SvgText x="85" y="186" fontSize="8" fill="#6B7280" textAnchor="middle">Start</SvgText>
      <SvgText x="130" y="186" fontSize="8" fill="#6B7280" textAnchor="middle">4 mo</SvgText>
      <SvgText x="175" y="186" fontSize="8" fill="#6B7280" textAnchor="middle">8 mo</SvgText>
      <SvgText x="220" y="186" fontSize="8" fill="#6B7280" textAnchor="middle">12 mo</SvgText>
      {/* Title */}
      <SvgText x="140" y="22" fontSize="10" fontWeight="600" fill="#DC2626" textAnchor="middle">40% APR on unpaid balance</SvgText>
    </Svg>
  );
}

export function InterestLateIllustration() {
  return (
    <Svg width={W} height={H} viewBox="0 0 280 200">
      <Defs>
        <LinearGradient id="lateBg" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#FEE2E2" />
          <Stop offset="1" stopColor="#FEE2E2" />
        </LinearGradient>
      </Defs>
      <Rect x="0" y="0" width="280" height="200" rx="16" fill="url(#lateBg)" />
      {/* Stacking blocks showing penalty layers */}
      <Rect x="60" y="130" width="160" height="40" rx="6" fill="#D97706" />
      <SvgText x="140" y="148" fontSize="10" fontWeight="600" fill="#FFFFFF" textAnchor="middle">Regular Interest ~40%</SvgText>
      <SvgText x="140" y="162" fontSize="8" fill="#FFFFFF" opacity="0.8" textAnchor="middle">On unpaid balance</SvgText>
      <Rect x="60" y="82" width="160" height="40" rx="6" fill="#DC2626" />
      <SvgText x="140" y="100" fontSize="10" fontWeight="600" fill="#FFFFFF" textAnchor="middle">+ Late Penalty ~50%</SvgText>
      <SvgText x="140" y="114" fontSize="8" fill="#FFFFFF" opacity="0.8" textAnchor="middle">Additional penalty rate</SvgText>
      <Rect x="60" y="38" width="160" height="36" rx="6" fill="#991B1B" />
      <SvgText x="140" y="56" fontSize="10" fontWeight="600" fill="#FFFFFF" textAnchor="middle">+ Late Fee $500-800</SvgText>
      <SvgText x="140" y="68" fontSize="8" fill="#FFFFFF" opacity="0.8" textAnchor="middle">Flat charge</SvgText>
      {/* Arrow on side */}
      <Path d="M240 165 L240 40" stroke="#DC2626" strokeWidth="2" />
      <Path d="M236 44 L240 35 L244 44" fill="#DC2626" />
      <SvgText x="255" y="105" fontSize="8" fontWeight="600" fill="#DC2626" textAnchor="middle" transform="rotate(90, 255, 105)">COST</SvgText>
    </Svg>
  );
}

export function InterestCashIllustration() {
  return (
    <Svg width={W} height={H} viewBox="0 0 280 200">
      <Defs>
        <LinearGradient id="cashBg" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#FEE2E2" />
          <Stop offset="1" stopColor="#FEF3C7" />
        </LinearGradient>
      </Defs>
      <Rect x="0" y="0" width="280" height="200" rx="16" fill="url(#cashBg)" />
      {/* ATM machine */}
      <Rect x="90" y="25" width="100" height="90" rx="8" fill="#6B7280" />
      <Rect x="100" y="35" width="80" height="40" rx="4" fill="#1A1D26" />
      <SvgText x="140" y="55" fontSize="9" fontWeight="600" fill="#DC2626" textAnchor="middle">CASH</SvgText>
      <SvgText x="140" y="67" fontSize="8" fill="#9CA3AF" textAnchor="middle">ADVANCE</SvgText>
      {/* Card slot */}
      <Rect x="115" y="82" width="50" height="6" rx="3" fill="#1A1D26" />
      {/* Money coming out */}
      <Rect x="105" y="95" width="70" height="18" rx="3" fill="#16A34A" opacity="0.3" stroke="#16A34A" strokeWidth="1" />
      <SvgText x="140" y="107" fontSize="8" fontWeight="600" fill="#16A34A" textAnchor="middle">$5,000</SvgText>
      {/* Warning burst */}
      <Circle cx="140" cy="155" r="25" fill="#DC2626" opacity="0.15" />
      <Circle cx="140" cy="155" r="18" fill="#DC2626" />
      <SvgText x="140" y="153" fontSize="14" fontWeight="700" fill="#FFFFFF" textAnchor="middle">0</SvgText>
      <SvgText x="140" y="165" fontSize="7" fontWeight="600" fill="#FFFFFF" textAnchor="middle">GRACE</SvgText>
      <SvgText x="140" y="188" fontSize="9" fontWeight="600" fill="#DC2626" textAnchor="middle">Interest starts IMMEDIATELY</SvgText>
    </Svg>
  );
}

export function InterestZeroIllustration() {
  return (
    <Svg width={W} height={H} viewBox="0 0 280 200">
      <Defs>
        <LinearGradient id="zeroBg" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#DCFCE7" />
          <Stop offset="1" stopColor="#E6F5F0" />
        </LinearGradient>
      </Defs>
      <Rect x="0" y="0" width="280" height="200" rx="16" fill="url(#zeroBg)" />
      {/* Circular flow diagram */}
      {/* Spend */}
      <Circle cx="80" cy="65" r="28" fill="#FFFFFF" stroke="#0C6B58" strokeWidth="2" />
      <SvgText x="80" y="60" fontSize="16" textAnchor="middle">🛒</SvgText>
      <SvgText x="80" y="76" fontSize="8" fontWeight="600" fill="#0C6B58" textAnchor="middle">Spend</SvgText>
      {/* Arrow 1 */}
      <Path d="M110 55 Q140 30 165 50" stroke="#0C6B58" strokeWidth="1.5" fill="none" />
      <Path d="M162 45 L168 51 L160 53" fill="#0C6B58" />
      {/* Statement */}
      <Circle cx="200" cy="65" r="28" fill="#FFFFFF" stroke="#0C6B58" strokeWidth="2" />
      <SvgText x="200" y="60" fontSize="16" textAnchor="middle">📄</SvgText>
      <SvgText x="200" y="76" fontSize="8" fontWeight="600" fill="#0C6B58" textAnchor="middle">Statement</SvgText>
      {/* Arrow 2 */}
      <Path d="M215 95 Q220 130 195 145" stroke="#0C6B58" strokeWidth="1.5" fill="none" />
      <Path d="M198 142 L192 148 L196 140" fill="#0C6B58" />
      {/* Pay */}
      <Circle cx="170" cy="155" r="28" fill="#FFFFFF" stroke="#16A34A" strokeWidth="2" />
      <SvgText x="170" y="150" fontSize="16" textAnchor="middle">💰</SvgText>
      <SvgText x="170" y="166" fontSize="8" fontWeight="600" fill="#16A34A" textAnchor="middle">Pay full</SvgText>
      {/* Arrow 3 */}
      <Path d="M142 155 Q110 155 85 130" stroke="#16A34A" strokeWidth="1.5" fill="none" />
      <Path d="M88 133 L82 127 L90 128" fill="#16A34A" />
      {/* Center text */}
      <SvgText x="140" y="110" fontSize="12" fontWeight="700" fill="#16A34A" textAnchor="middle">$0</SvgText>
      <SvgText x="140" y="122" fontSize="8" fill="#16A34A" textAnchor="middle">interest</SvgText>
    </Svg>
  );
}

// Lesson 4: Minimum Payment Trap

export function MinimumTrapIllustration() {
  return (
    <Svg width={W} height={H} viewBox="0 0 280 200">
      <Defs>
        <LinearGradient id="trapBg" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#FEF3C7" />
          <Stop offset="1" stopColor="#FEE2E2" />
        </LinearGradient>
      </Defs>
      <Rect x="0" y="0" width="280" height="200" rx="16" fill="url(#trapBg)" />
      {/* Statement with tiny minimum highlighted */}
      <Rect x="60" y="20" width="160" height="100" rx="8" fill="#FFFFFF" stroke="#E4E7EC" strokeWidth="1.5" />
      <SvgText x="80" y="42" fontSize="9" fontWeight="600" fill="#1A1D26">Monthly Statement</SvgText>
      <Line x1="80" y1="50" x2="200" y2="50" stroke="#E4E7EC" strokeWidth="1" />
      <SvgText x="80" y="66" fontSize="8" fill="#6B7280">Total Balance:</SvgText>
      <SvgText x="200" y="66" fontSize="10" fontWeight="700" fill="#1A1D26" textAnchor="end">$10,000</SvgText>
      <SvgText x="80" y="84" fontSize="8" fill="#6B7280">Minimum Payment:</SvgText>
      {/* Highlighted minimum */}
      <Rect x="158" y="75" width="48" height="15" rx="4" fill="#DC2626" opacity="0.15" />
      <SvgText x="200" y="86" fontSize="10" fontWeight="700" fill="#DC2626" textAnchor="end">$500</SvgText>
      <SvgText x="80" y="106" fontSize="7" fill="#9CA3AF">Only 5% of your balance!</SvgText>
      {/* Trap jaw visual */}
      <Path d="M100 140 L110 170 L120 140 L130 170 L140 140 L150 170 L160 140 L170 170 L180 140" stroke="#DC2626" strokeWidth="2" fill="none" />
      <SvgText x="140" y="190" fontSize="10" fontWeight="600" fill="#DC2626" textAnchor="middle">Designed to keep you in debt</SvgText>
    </Svg>
  );
}

export function MinimumMathIllustration() {
  return (
    <Svg width={W} height={H} viewBox="0 0 280 200">
      <Defs>
        <LinearGradient id="mathBg" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#FEF3C7" />
          <Stop offset="1" stopColor="#FEE2E2" />
        </LinearGradient>
      </Defs>
      <Rect x="0" y="0" width="280" height="200" rx="16" fill="url(#mathBg)" />
      {/* Timeline arrow */}
      <Line x1="30" y1="100" x2="250" y2="100" stroke="#E4E7EC" strokeWidth="2" />
      <Path d="M246 95 L255 100 L246 105" fill="#6B7280" />
      {/* Start point */}
      <Circle cx="50" cy="100" r="20" fill="#0C6B58" />
      <SvgText x="50" y="97" fontSize="9" fontWeight="700" fill="#FFFFFF" textAnchor="middle">$10K</SvgText>
      <SvgText x="50" y="107" fontSize="7" fill="#FFFFFF" opacity="0.8" textAnchor="middle">start</SvgText>
      {/* Year marks */}
      <Line x1="110" y1="90" x2="110" y2="110" stroke="#D97706" strokeWidth="1.5" />
      <SvgText x="110" y="80" fontSize="8" fill="#D97706" textAnchor="middle">Yr 3</SvgText>
      <SvgText x="110" y="124" fontSize="8" fontWeight="600" fill="#D97706" textAnchor="middle">$8.5K</SvgText>
      <SvgText x="110" y="134" fontSize="7" fill="#6B7280" textAnchor="middle">still owe</SvgText>
      <Line x1="170" y1="90" x2="170" y2="110" stroke="#DC2626" strokeWidth="1.5" />
      <SvgText x="170" y="80" fontSize="8" fill="#DC2626" textAnchor="middle">Yr 7</SvgText>
      <SvgText x="170" y="124" fontSize="8" fontWeight="600" fill="#DC2626" textAnchor="middle">$5K</SvgText>
      <SvgText x="170" y="134" fontSize="7" fill="#6B7280" textAnchor="middle">still owe</SvgText>
      {/* End point */}
      <Circle cx="230" cy="100" r="20" fill="#DC2626" />
      <SvgText x="230" y="97" fontSize="9" fontWeight="700" fill="#FFFFFF" textAnchor="middle">$30K</SvgText>
      <SvgText x="230" y="107" fontSize="7" fill="#FFFFFF" opacity="0.8" textAnchor="middle">paid</SvgText>
      <SvgText x="230" y="80" fontSize="8" fill="#DC2626" textAnchor="middle">Yr 10+</SvgText>
      {/* Comparison text */}
      <SvgText x="140" y="170" fontSize="11" fontWeight="700" fill="#DC2626" textAnchor="middle">3x the original amount!</SvgText>
      <SvgText x="140" y="186" fontSize="8" fill="#6B7280" textAnchor="middle">$10,000 becomes $30,000+ with minimum payments</SvgText>
    </Svg>
  );
}

export function MinimumEmergencyIllustration() {
  return (
    <Svg width={W} height={H} viewBox="0 0 280 200">
      <Defs>
        <LinearGradient id="emBg" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#FEF3C7" />
          <Stop offset="1" stopColor="#DCFCE7" />
        </LinearGradient>
      </Defs>
      <Rect x="0" y="0" width="280" height="200" rx="16" fill="url(#emBg)" />
      {/* Thermometer style - pay as much as possible */}
      <Rect x="125" y="25" width="30" height="130" rx="15" fill="#E4E7EC" />
      <Rect x="125" y="80" width="30" height="75" rx="15" fill="#DC2626" opacity="0.3" />
      <Rect x="125" y="110" width="30" height="45" rx="15" fill="#DC2626" />
      <Circle cx="140" cy="155" r="18" fill="#DC2626" />
      <SvgText x="140" y="159" fontSize="8" fontWeight="700" fill="#FFFFFF" textAnchor="middle">MIN</SvgText>
      {/* Labels */}
      <SvgText x="170" y="35" fontSize="8" fontWeight="600" fill="#16A34A">Full balance</SvgText>
      <Line x1="160" y1="32" x2="168" y2="32" stroke="#16A34A" strokeWidth="1" />
      <SvgText x="170" y="85" fontSize="8" fontWeight="600" fill="#D97706">Pay MORE</SvgText>
      <Path d="M160 82 L167 78 L167 86 Z" fill="#D97706" />
      <SvgText x="170" y="118" fontSize="8" fontWeight="600" fill="#DC2626">Minimum</SvgText>
      <Line x1="160" y1="115" x2="168" y2="115" stroke="#DC2626" strokeWidth="1" />
      {/* Left side labels */}
      <SvgText x="115" y="35" fontSize="8" fontWeight="600" fill="#16A34A" textAnchor="end">Best</SvgText>
      <SvgText x="115" y="85" fontSize="8" fontWeight="600" fill="#D97706" textAnchor="end">OK</SvgText>
      <SvgText x="115" y="155" fontSize="8" fontWeight="600" fill="#DC2626" textAnchor="end">Last</SvgText>
      <SvgText x="115" y="165" fontSize="8" fontWeight="600" fill="#DC2626" textAnchor="end">resort</SvgText>
      <SvgText x="140" y="195" fontSize="9" fontWeight="600" fill="#0C6B58" textAnchor="middle">Every extra dollar saves you money</SvgText>
    </Svg>
  );
}

// Lesson 5: Cards Are Not Extra Money

export function NotMoneyToolIllustration() {
  return (
    <Svg width={W} height={H} viewBox="0 0 280 200">
      <Defs>
        <LinearGradient id="toolBg" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#E0F2FE" />
          <Stop offset="1" stopColor="#E6F5F0" />
        </LinearGradient>
      </Defs>
      <Rect x="0" y="0" width="280" height="200" rx="16" fill="url(#toolBg)" />
      {/* Credit card */}
      <Rect x="65" y="35" width="150" height="90" rx="10" fill="#0C6B58" />
      <Rect x="75" y="50" width="40" height="28" rx="4" fill="#CA8A04" opacity="0.6" />
      <Rect x="75" y="90" width="80" height="4" rx="2" fill="#FFFFFF" opacity="0.4" />
      <SvgText x="185" y="115" fontSize="8" fontWeight="600" fill="#FFFFFF" opacity="0.6" textAnchor="end">VISA</SvgText>
      {/* Equals sign */}
      <Line x1="120" y1="140" x2="160" y2="140" stroke="#0C6B58" strokeWidth="3" strokeLinecap="round" />
      <Line x1="120" y1="150" x2="160" y2="150" stroke="#0C6B58" strokeWidth="3" strokeLinecap="round" />
      {/* Tool label */}
      <Rect x="80" y="163" width="120" height="28" rx="8" fill="#0C6B58" />
      <SvgText x="140" y="182" fontSize="11" fontWeight="700" fill="#FFFFFF" textAnchor="middle">Payment Tool</SvgText>
      {/* NOT money strike through */}
      <SvgText x="35" y="85" fontSize="10" fontWeight="600" fill="#DC2626" transform="rotate(-20, 35, 85)">NOT</SvgText>
      <SvgText x="20" y="100" fontSize="10" fontWeight="600" fill="#DC2626" transform="rotate(-20, 20, 100)">free $</SvgText>
    </Svg>
  );
}

export function NotMoneyDangerIllustration() {
  return (
    <Svg width={W} height={H} viewBox="0 0 280 200">
      <Defs>
        <LinearGradient id="danBg" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#E0F2FE" />
          <Stop offset="1" stopColor="#FEE2E2" />
        </LinearGradient>
      </Defs>
      <Rect x="0" y="0" width="280" height="200" rx="16" fill="url(#danBg)" />
      {/* Available balance display */}
      <Rect x="55" y="20" width="170" height="70" rx="10" fill="#FFFFFF" stroke="#E4E7EC" strokeWidth="1.5" />
      <SvgText x="140" y="42" fontSize="9" fill="#6B7280" textAnchor="middle">Available Balance</SvgText>
      <SvgText x="140" y="68" fontSize="22" fontWeight="700" fill="#0C6B58" textAnchor="middle">$50,000</SvgText>
      {/* Big X */}
      <Line x1="95" y1="28" x2="185" y2="82" stroke="#DC2626" strokeWidth="3" opacity="0.4" />
      <Line x1="185" y1="28" x2="95" y2="82" stroke="#DC2626" strokeWidth="3" opacity="0.4" />
      {/* Thought bubble */}
      <Circle cx="140" cy="125" r="4" fill="#DC2626" opacity="0.3" />
      <Circle cx="140" cy="140" r="7" fill="#DC2626" opacity="0.3" />
      <Rect x="60" y="150" width="160" height="36" rx="8" fill="#DC2626" opacity="0.1" stroke="#DC2626" strokeWidth="1" />
      <SvgText x="140" y="166" fontSize="9" fontWeight="600" fill="#DC2626" textAnchor="middle">"I have $50K to spend!"</SvgText>
      <SvgText x="140" y="180" fontSize="8" fill="#DC2626" textAnchor="middle">This is the wrong mindset</SvgText>
    </Svg>
  );
}

export function NotMoneyRightWayIllustration() {
  return (
    <Svg width={W} height={H} viewBox="0 0 280 200">
      <Defs>
        <LinearGradient id="rwBg" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#DCFCE7" />
          <Stop offset="1" stopColor="#E6F5F0" />
        </LinearGradient>
      </Defs>
      <Rect x="0" y="0" width="280" height="200" rx="16" fill="url(#rwBg)" />
      {/* Thought bubble */}
      <Rect x="40" y="15" width="200" height="42" rx="10" fill="#FFFFFF" stroke="#16A34A" strokeWidth="1.5" />
      <SvgText x="140" y="34" fontSize="9" fontWeight="600" fill="#1A1D26" textAnchor="middle">"Can I repay this in 30 days?"</SvgText>
      <SvgText x="140" y="48" fontSize="8" fill="#16A34A" textAnchor="middle">The only question that matters</SvgText>
      {/* Two scenarios */}
      {/* Yes path */}
      <Rect x="20" y="75" width="110" height="55" rx="8" fill="#FFFFFF" stroke="#16A34A" strokeWidth="1.5" />
      <Circle cx="45" cy="96" r="12" fill="#DCFCE7" />
      <Path d="M40 96 L43 99 L51 91" stroke="#16A34A" strokeWidth="2" strokeLinecap="round" fill="none" />
      <SvgText x="75" y="93" fontSize="9" fontWeight="600" fill="#16A34A">YES</SvgText>
      <SvgText x="75" y="106" fontSize="8" fill="#6B7280">Buy it</SvgText>
      <SvgText x="75" y="120" fontSize="7" fill="#16A34A">Safe purchase</SvgText>
      {/* No path */}
      <Rect x="150" y="75" width="110" height="55" rx="8" fill="#FFFFFF" stroke="#DC2626" strokeWidth="1.5" />
      <Circle cx="175" cy="96" r="12" fill="#FEE2E2" />
      <Line x1="170" y1="91" x2="180" y2="101" stroke="#DC2626" strokeWidth="2" strokeLinecap="round" />
      <Line x1="180" y1="91" x2="170" y2="101" stroke="#DC2626" strokeWidth="2" strokeLinecap="round" />
      <SvgText x="205" y="93" fontSize="9" fontWeight="600" fill="#DC2626">NO</SvgText>
      <SvgText x="205" y="106" fontSize="8" fill="#6B7280">Don't buy</SvgText>
      <SvgText x="205" y="120" fontSize="7" fill="#DC2626">Can't afford it</SvgText>
      {/* Bottom message */}
      <Rect x="50" y="148" width="180" height="38" rx="8" fill="#0C6B58" />
      <SvgText x="140" y="166" fontSize="9" fontWeight="600" fill="#FFFFFF" textAnchor="middle">This prevents 90% of</SvgText>
      <SvgText x="140" y="179" fontSize="9" fontWeight="600" fill="#FFFFFF" textAnchor="middle">credit card problems</SvgText>
    </Svg>
  );
}

// Lesson 6: Installments

export function InstallmentsWhatIllustration() {
  return (
    <Svg width={W} height={H} viewBox="0 0 280 200">
      <Defs>
        <LinearGradient id="instBg" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#FEF9C3" />
          <Stop offset="1" stopColor="#FEF3C7" />
        </LinearGradient>
      </Defs>
      <Rect x="0" y="0" width="280" height="200" rx="16" fill="url(#instBg)" />
      {/* Big price tag */}
      <Rect x="80" y="15" width="120" height="45" rx="8" fill="#FFFFFF" stroke="#CA8A04" strokeWidth="2" />
      <SvgText x="140" y="35" fontSize="8" fill="#6B7280" textAnchor="middle">TV 55"</SvgText>
      <SvgText x="140" y="52" fontSize="16" fontWeight="700" fill="#1A1D26" textAnchor="middle">$6,000</SvgText>
      {/* Arrow splitting down */}
      <Line x1="140" y1="64" x2="140" y2="80" stroke="#CA8A04" strokeWidth="2" />
      <SvgText x="140" y="92" fontSize="8" fontWeight="600" fill="#CA8A04" textAnchor="middle">Split into 12 payments</SvgText>
      {/* Monthly payment boxes */}
      {[0, 1, 2, 3, 4, 5].map((i) => {
        const x = 28 + i * 40;
        return (
          <G key={i}>
            <Rect x={x} y="105" width="34" height="34" rx="6" fill="#FFFFFF" stroke="#CA8A04" strokeWidth="1" />
            <SvgText x={x + 17} y="118" fontSize="7" fill="#6B7280" textAnchor="middle">Mo {i + 1}</SvgText>
            <SvgText x={x + 17} y="131" fontSize="9" fontWeight="600" fill="#CA8A04" textAnchor="middle">$500</SvgText>
          </G>
        );
      })}
      <SvgText x="140" y="155" fontSize="8" fill="#6B7280" textAnchor="middle">... and 6 more months</SvgText>
      {/* Lock icon */}
      <Rect x="115" y="166" width="50" height="26" rx="6" fill="#CA8A04" opacity="0.15" />
      <SvgText x="140" y="183" fontSize="9" fontWeight="600" fill="#CA8A04" textAnchor="middle">0% APR</SvgText>
    </Svg>
  );
}

export function InstallmentsStackIllustration() {
  return (
    <Svg width={W} height={H} viewBox="0 0 280 200">
      <Defs>
        <LinearGradient id="stackBg" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#FEF3C7" />
          <Stop offset="1" stopColor="#FEE2E2" />
        </LinearGradient>
      </Defs>
      <Rect x="0" y="0" width="280" height="200" rx="16" fill="url(#stackBg)" />
      {/* Income bar at top */}
      <Rect x="30" y="20" width="220" height="24" rx="6" fill="#E4E7EC" />
      <SvgText x="140" y="36" fontSize="9" fontWeight="600" fill="#6B7280" textAnchor="middle">Monthly Income: $20,000</SvgText>
      {/* Stacking installment bars */}
      <Rect x="30" y="56" width="220" height="22" rx="4" fill="#CA8A04" opacity="0.6" />
      <SvgText x="35" y="71" fontSize="8" fontWeight="600" fill="#FFFFFF">TV 12x</SvgText>
      <SvgText x="245" y="71" fontSize="8" fontWeight="600" fill="#FFFFFF" textAnchor="end">$500/mo</SvgText>
      <Rect x="30" y="82" width="220" height="22" rx="4" fill="#D97706" opacity="0.7" />
      <SvgText x="35" y="97" fontSize="8" fontWeight="600" fill="#FFFFFF">Shoes 6x</SvgText>
      <SvgText x="245" y="97" fontSize="8" fontWeight="600" fill="#FFFFFF" textAnchor="end">$500/mo</SvgText>
      <Rect x="30" y="108" width="220" height="22" rx="4" fill="#DC2626" opacity="0.6" />
      <SvgText x="35" y="123" fontSize="8" fontWeight="600" fill="#FFFFFF">Phone 18x</SvgText>
      <SvgText x="245" y="123" fontSize="8" fontWeight="600" fill="#FFFFFF" textAnchor="end">$800/mo</SvgText>
      <Rect x="30" y="134" width="220" height="22" rx="4" fill="#991B1B" opacity="0.7" />
      <SvgText x="35" y="149" fontSize="8" fontWeight="600" fill="#FFFFFF">Laptop 12x</SvgText>
      <SvgText x="245" y="149" fontSize="8" fontWeight="600" fill="#FFFFFF" textAnchor="end">$1,200/mo</SvgText>
      {/* Total bar */}
      <Line x1="30" y1="164" x2="250" y2="164" stroke="#DC2626" strokeWidth="1.5" strokeDasharray="4,3" />
      <SvgText x="140" y="180" fontSize="10" fontWeight="700" fill="#DC2626" textAnchor="middle">$3,000/mo locked = 15% of income</SvgText>
      <SvgText x="140" y="195" fontSize="8" fill="#DC2626" textAnchor="middle">Before food, rent, or bills!</SvgText>
    </Svg>
  );
}

export function InstallmentsRuleIllustration() {
  return (
    <Svg width={W} height={H} viewBox="0 0 280 200">
      <Defs>
        <LinearGradient id="ruleBg" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#FEF9C3" />
          <Stop offset="1" stopColor="#DCFCE7" />
        </LinearGradient>
      </Defs>
      <Rect x="0" y="0" width="280" height="200" rx="16" fill="url(#ruleBg)" />
      {/* Pie-chart style gauge */}
      <Circle cx="140" cy="85" r="55" fill="#E4E7EC" />
      {/* 20% slice */}
      <Path
        d="M140 30 A55 55 0 0 1 192 59 L140 85 Z"
        fill="#CA8A04"
      />
      {/* 30% expenses */}
      <Path
        d="M192 59 A55 55 0 0 1 192 111 L140 85 Z"
        fill="#D97706"
        opacity="0.5"
      />
      {/* Remaining */}
      <Circle cx="140" cy="85" r="30" fill="#FFFFFF" />
      <SvgText x="140" y="82" fontSize="14" fontWeight="700" fill="#CA8A04" textAnchor="middle">20%</SvgText>
      <SvgText x="140" y="95" fontSize="8" fill="#6B7280" textAnchor="middle">max</SvgText>
      {/* Legend */}
      <G>
        <Rect x="40" y="155" width="10" height="10" rx="2" fill="#CA8A04" />
        <SvgText x="55" y="164" fontSize="8" fill="#1A1D26">Installments (max 20%)</SvgText>
      </G>
      <G>
        <Rect x="40" y="172" width="10" height="10" rx="2" fill="#D97706" opacity="0.5" />
        <SvgText x="55" y="181" fontSize="8" fill="#1A1D26">Fixed expenses (max 30%)</SvgText>
      </G>
      <G>
        <Rect x="40" y="189" width="10" height="10" rx="2" fill="#E4E7EC" />
        <SvgText x="55" y="198" fontSize="8" fill="#1A1D26">Remaining (min 50%)</SvgText>
      </G>
      {/* Rule text */}
      <Rect x="155" y="155" width="100" height="36" rx="6" fill="#0C6B58" />
      <SvgText x="205" y="172" fontSize="8" fontWeight="600" fill="#FFFFFF" textAnchor="middle">Installments +</SvgText>
      <SvgText x="205" y="184" fontSize="8" fontWeight="600" fill="#FFFFFF" textAnchor="middle">expenses &lt; 50%</SvgText>
    </Svg>
  );
}

// Map from lesson ID + page index to illustration component
export const ILLUSTRATIONS: Record<string, React.ComponentType[]> = {
  corte: [CorteCalendarIllustration, CorteSnapshotIllustration, CorteTimingIllustration],
  pago: [PagoDeadlineIllustration, PagoGoldenRuleIllustration, PagoConsequencesIllustration],
  interest: [InterestRegularIllustration, InterestLateIllustration, InterestCashIllustration, InterestZeroIllustration],
  minimum: [MinimumTrapIllustration, MinimumMathIllustration, MinimumEmergencyIllustration],
  notmoney: [NotMoneyToolIllustration, NotMoneyDangerIllustration, NotMoneyRightWayIllustration],
  installments: [InstallmentsWhatIllustration, InstallmentsStackIllustration, InstallmentsRuleIllustration],
};
