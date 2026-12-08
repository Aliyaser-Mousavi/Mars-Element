import React, { useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Card } from '@/components';
import { CATEGORY_COLOR_MAP } from '@/constants/colors';
import { elementRepository } from '@/services/elementService';
import { CalculationResult, calculateMolarMass } from '@/services/molarMassService';
import { useTheme } from '@/theme';
import { ltrStyle, toPersianDigits } from '@/utils/rtl';

const QUICK_FORMULAS = [
  'H2O',
  'CO2',
  'NaCl',
  'H2SO4',
  'C6H12O6',
  'Ca(OH)2',
  'Al2(SO4)3',
  'K4[Fe(CN)6]',
  'CuSO4.5H2O',
];

export const MolarMassCalculatorView: React.FC = () => {
  const theme = useTheme();
  const [formula, setFormula] = useState('H2O');
  const [isFocused, setIsFocused] = useState(false);
  const [result, setResult] = useState<CalculationResult>(() =>
    calculateMolarMass('H2O')
  );

  const handleCalculate = (text: string) => {
    setFormula(text);
    setResult(calculateMolarMass(text));
  };

  const hasError = Boolean(result.error) && formula.trim().length > 0;
  const borderColor = hasError
    ? theme.colors.semantic.error
    : isFocused
    ? theme.colors.focusBorder
    : theme.colors.inputBorder;

  return (
    <View style={styles.container}>
      {/* Calculator Intro */}
      <View style={styles.header}>
        <View style={styles.titleRow}>
          <Ionicons
            name="calculator-outline"
            size={18}
            color={theme.colors.accent}
          />
          <Text
            style={[
              theme.typography.sectionHeading,
              { color: theme.colors.primaryText },
            ]}
          >
            محاسبه‌گر جرم مولی ترکیبات
          </Text>
        </View>
        <Text
          style={[
            theme.typography.bodySmall,
            { color: theme.colors.secondaryText, textAlign: 'right' },
          ]}
        >
          پشتیبانی از نمادهای شیمیایی، پرانتزهای تودرتو، کروشه کمپلکس و آب‌پوش‌ها (مانند CuSO4.5H2O)
        </Text>
      </View>

      {/* Scientific Formula Input */}
      <View
        style={[
          styles.inputContainer,
          {
            backgroundColor: theme.colors.inputBackground,
            borderColor,
          },
          isFocused && !hasError ? theme.shadows.glow : undefined,
        ]}
      >
        <Ionicons
          name="flask-outline"
          size={19}
          color={
            hasError
              ? theme.colors.semantic.error
              : isFocused
              ? theme.colors.accent
              : theme.colors.mutedText
          }
        />
        <TextInput
          style={[
            styles.input,
            ltrStyle,
            {
              color: theme.colors.primaryText,
              fontFamily: theme.fontFamily.latinMono,
            },
          ]}
          value={formula}
          onChangeText={handleCalculate}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          placeholder="e.g. Ca(OH)2 or K4[Fe(CN)6]"
          placeholderTextColor={theme.colors.mutedText}
          selectionColor={theme.colors.accent}
          autoCapitalize="none"
          autoCorrect={false}
          accessibilityLabel="ورودی فرمول شیمیایی"
        />
        {formula.length > 0 ? (
          <Pressable
            onPress={() => handleCalculate('')}
            style={styles.clearBtn}
            hitSlop={theme.interactive.hitSlopSm}
            accessibilityRole="button"
            accessibilityLabel="پاک کردن فرمول"
          >
            <Ionicons
              name="close-circle"
              size={18}
              color={theme.colors.secondaryText}
            />
          </Pressable>
        ) : null}
      </View>

      {/* Sample Formula Chips */}
      <View style={styles.quickSection}>
        <Text
          style={[
            theme.typography.caption,
            { color: theme.colors.mutedText, textAlign: 'right' },
          ]}
        >
          نمونه‌های استاندارد:
        </Text>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.quickScroll}
        >
          {QUICK_FORMULAS.map((f) => {
            const active = formula === f;
            return (
              <Pressable
                key={f}
                onPress={() => handleCalculate(f)}
                style={({ pressed }) => [
                  styles.quickChip,
                  {
                    backgroundColor: active
                      ? theme.colors.accentSoft
                      : theme.colors.surface,
                    borderColor: active
                      ? theme.colors.accent
                      : theme.colors.border,
                  },
                  pressed && { opacity: 0.8 },
                ]}
              >
                <Text
                  style={[
                    styles.quickChipText,
                    ltrStyle,
                    {
                      color: active
                        ? theme.colors.accent
                        : theme.colors.primaryText,
                      fontFamily: theme.fontFamily.latinMono,
                    },
                  ]}
                >
                  {f}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>

      {/* Error State or Scientific Result */}
      {result.error ? (
        <View
          style={[
            styles.errorBox,
            {
              backgroundColor: theme.colors.semantic.errorSoft,
              borderColor: `${theme.colors.semantic.error}60`,
            },
          ]}
        >
          <Ionicons
            name="alert-circle-outline"
            size={20}
            color={theme.colors.semantic.error}
          />
          <Text
            style={[
              theme.typography.bodySmall,
              {
                color: theme.colors.semantic.error,
                flex: 1,
                textAlign: 'right',
                fontFamily: theme.fontFamily.persianMedium,
              },
            ]}
          >
            {result.error}
          </Text>
        </View>
      ) : (
        <View style={styles.resultBox}>
          {/* Total Molar Mass Card */}
          <Card
            variant="elevated"
            accentColor={theme.colors.accent}
            accentPosition="start"
            padding="lg"
          >
            <View style={styles.totalHeaderRow}>
              <Text
                style={[
                  theme.typography.subtitle,
                  { color: theme.colors.secondaryText },
                ]}
              >
                جرم مولی کل ترکیب (M)
              </Text>
              <View
                style={[
                  styles.totalFormulaPill,
                  {
                    backgroundColor: theme.colors.accentSoft,
                    borderColor: theme.colors.accentBorder,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.totalFormulaText,
                    ltrStyle,
                    {
                      color: theme.colors.accent,
                      fontFamily: theme.fontFamily.latinMono,
                    },
                  ]}
                >
                  {result.formula}
                </Text>
              </View>
            </View>

            <View style={styles.totalValueContainer}>
              <Text
                style={[
                  theme.typography.scientificValue,
                  ltrStyle,
                  styles.totalValue,
                  { color: theme.colors.primaryText },
                ]}
              >
                {result.totalMolarMass.toFixed(3)}
              </Text>
              <View style={styles.unitBadge}>
                <Text
                  style={[
                    styles.unitBadgeText,
                    ltrStyle,
                    {
                      color: theme.colors.accent,
                      fontFamily: theme.fontFamily.latinScientific,
                    },
                  ]}
                >
                  g/mol
                </Text>
                <Text
                  style={[
                    theme.typography.caption,
                    { color: theme.colors.mutedText },
                  ]}
                >
                  گرم بر مول
                </Text>
              </View>
            </View>
          </Card>

          {/* Composition Breakdown */}
          <View style={styles.breakdownHeaderRow}>
            <Ionicons
              name="pie-chart-outline"
              size={16}
              color={theme.colors.accent}
            />
            <Text
              style={[
                theme.typography.titleMedium,
                { color: theme.colors.primaryText },
              ]}
            >
              ترکیب عناصر و درصد جرمی
            </Text>
          </View>

          <View
            style={[
              styles.table,
              {
                backgroundColor: theme.colors.surface,
                borderColor: theme.colors.border,
              },
            ]}
          >
            <View
              style={[
                styles.tableHeader,
                {
                  backgroundColor: theme.colors.surfaceSubtle,
                  borderBottomColor: theme.colors.border,
                },
              ]}
            >
              <Text
                style={[
                  theme.typography.caption,
                  styles.thStart,
                  { flex: 2.1, color: theme.colors.secondaryText },
                ]}
              >
                عنصر
              </Text>
              <Text
                style={[
                  theme.typography.caption,
                  styles.th,
                  { flex: 0.9, color: theme.colors.secondaryText },
                ]}
              >
                تعداد
              </Text>
              <Text
                style={[
                  theme.typography.caption,
                  styles.th,
                  { flex: 1.5, color: theme.colors.secondaryText },
                ]}
              >
                جرم کل (u)
              </Text>
              <Text
                style={[
                  theme.typography.caption,
                  styles.th,
                  { flex: 1.8, color: theme.colors.secondaryText },
                ]}
              >
                درصد جرمی
              </Text>
            </View>

            {result.components.map((comp, idx) => {
              const el = elementRepository.getBySymbol(comp.symbol);
              const catColor = el
                ? CATEGORY_COLOR_MAP[el.classification.category] ||
                  theme.colors.accent
                : theme.colors.accent;

              return (
                <View
                  key={comp.symbol}
                  style={[
                    styles.tr,
                    idx < result.components.length - 1 && {
                      borderBottomColor: theme.colors.separator,
                      borderBottomWidth: 1,
                    },
                  ]}
                >
                  <View style={[styles.tdCol, { flex: 2.1 }]}>
                    <View
                      style={[
                        styles.symbolBadgeMini,
                        {
                          backgroundColor: `${catColor}1E`,
                          borderColor: `${catColor}55`,
                        },
                      ]}
                    >
                      <Text
                        style={[
                          styles.symbolBadgeMiniText,
                          {
                            color: catColor,
                            fontFamily: theme.fontFamily.latinScientific,
                          },
                        ]}
                      >
                        {comp.symbol}
                      </Text>
                    </View>
                    <Text
                      style={[
                        theme.typography.bodySmall,
                        {
                          color: theme.colors.primaryText,
                          fontFamily: theme.fontFamily.persianSemiBold,
                          flex: 1,
                          textAlign: 'right',
                        },
                      ]}
                      numberOfLines={1}
                    >
                      {comp.nameFa}
                    </Text>
                  </View>

                  <Text
                    style={[
                      theme.typography.scientificValue,
                      styles.td,
                      { flex: 0.9, color: theme.colors.primaryText },
                    ]}
                  >
                    {comp.count}
                  </Text>

                  <Text
                    style={[
                      theme.typography.scientificValue,
                      styles.td,
                      { flex: 1.5, color: theme.colors.secondaryText },
                    ]}
                  >
                    {comp.totalMass.toFixed(2)}
                  </Text>

                  <View style={[styles.tdPercentCol, { flex: 1.8 }]}>
                    <Text
                      style={[
                        theme.typography.scientificValue,
                        styles.tdPercent,
                        { color: catColor },
                      ]}
                    >
                      {`${comp.massPercentage.toFixed(1)}%`}
                    </Text>
                    <View
                      style={[
                        styles.percentTrack,
                        { backgroundColor: theme.colors.surfaceSubtle },
                      ]}
                    >
                      <View
                        style={[
                          styles.percentFill,
                          {
                            width: `${Math.max(comp.massPercentage, 3)}%`,
                            backgroundColor: catColor,
                          },
                        ]}
                      />
                    </View>
                  </View>
                </View>
              );
            })}
          </View>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    gap: 14,
  },
  header: {
    gap: 4,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 12,
    borderWidth: 1.25,
    paddingHorizontal: 12,
    gap: 8,
    minHeight: 50,
  },
  input: {
    flex: 1,
    height: 48,
    fontSize: 16,
    fontWeight: '700',
  },
  clearBtn: {
    padding: 4,
  },
  quickSection: {
    gap: 8,
  },
  quickScroll: {
    gap: 6,
    direction: 'ltr',
  },
  quickChip: {
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
  },
  quickChipText: {
    fontSize: 12,
    fontWeight: '700',
  },
  errorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 12,
    borderRadius: 10,
    borderWidth: 1,
  },
  resultBox: {
    gap: 14,
  },
  totalHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  totalFormulaPill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    borderWidth: 1,
  },
  totalFormulaText: {
    fontSize: 13,
    fontWeight: '700',
  },
  totalValueContainer: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    direction: 'ltr',
  },
  totalValue: {
    fontSize: 32,
    lineHeight: 38,
    fontWeight: '700',
  },
  unitBadge: {
    alignItems: 'flex-end',
  },
  unitBadgeText: {
    fontSize: 13,
    fontWeight: '700',
  },
  breakdownHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },
  table: {
    borderWidth: 1,
    borderRadius: 12,
    overflow: 'hidden',
  },
  tableHeader: {
    flexDirection: 'row',
    paddingVertical: 10,
    paddingHorizontal: 10,
    borderBottomWidth: 1,
  },
  thStart: {
    textAlign: 'right',
  },
  th: {
    textAlign: 'center',
  },
  tr: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 10,
  },
  tdCol: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },
  symbolBadgeMini: {
    width: 28,
    height: 28,
    borderRadius: 7,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  symbolBadgeMiniText: {
    fontSize: 11.5,
    fontWeight: '700',
  },
  td: {
    fontSize: 12,
    textAlign: 'center',
  },
  tdPercentCol: {
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 4,
  },
  tdPercent: {
    fontSize: 11.5,
    fontWeight: '700',
  },
  percentTrack: {
    width: '100%',
    height: 4,
    borderRadius: 2,
    overflow: 'hidden',
  },
  percentFill: {
    height: '100%',
    borderRadius: 2,
  },
});
