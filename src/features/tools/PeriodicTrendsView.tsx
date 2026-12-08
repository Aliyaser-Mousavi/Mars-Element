import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Card } from '@/components';
import { CATEGORY_COLOR_MAP } from '@/constants/colors';
import {
  getTrendDataForPeriod,
  PERIODIC_TRENDS,
  TrendProperty,
} from '@/services/periodicTrendsService';
import { useTheme } from '@/theme';
import { ltrStyle, toPersianDigits } from '@/utils/rtl';

export const PeriodicTrendsView: React.FC = () => {
  const router = useRouter();
  const theme = useTheme();
  const [selectedTrend, setSelectedTrend] =
    useState<TrendProperty>('atomicRadius');
  const [selectedPeriod, setSelectedPeriod] = useState<number>(3);
  const [selectedAtomicNumber, setSelectedAtomicNumber] = useState<number | null>(
    null
  );

  const trendInfo = PERIODIC_TRENDS[selectedTrend];
  const dataPoints = useMemo(
    () => getTrendDataForPeriod(selectedPeriod, selectedTrend),
    [selectedPeriod, selectedTrend]
  );

  const selectedPoint = useMemo(
    () =>
      dataPoints.find(
        (dp) => dp.element.identity.atomicNumber === selectedAtomicNumber
      ) ??
      dataPoints[0] ??
      null,
    [dataPoints, selectedAtomicNumber]
  );

  const numericValues = useMemo(
    () =>
      dataPoints
        .map((dp) => dp.value)
        .filter((v): v is number => v !== null && !isNaN(v)),
    [dataPoints]
  );
  const maxValue = numericValues.length > 0 ? Math.max(...numericValues) : 100;

  return (
    <View style={styles.container}>
      {/* Section Header */}
      <View style={styles.header}>
        <View style={styles.titleRow}>
          <Ionicons
            name="trending-up-outline"
            size={18}
            color={theme.colors.accent}
          />
          <Text
            style={[
              theme.typography.sectionHeading,
              { color: theme.colors.primaryText },
            ]}
          >
            روندهای تناوبی در جدول
          </Text>
        </View>
        <Text
          style={[
            theme.typography.bodySmall,
            { color: theme.colors.secondaryText, textAlign: 'right' },
          ]}
        >
          مقایسه کمی خواص اتمی عناصر در طول هر دوره تناوبی (جهت چپ به راست)
        </Text>
      </View>

      {/* Trend Property Tabs */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.chipsScroll}
      >
        {(Object.keys(PERIODIC_TRENDS) as TrendProperty[]).map((key) => {
          const tr = PERIODIC_TRENDS[key];
          const active = selectedTrend === key;
          return (
            <Pressable
              key={key}
              onPress={() => setSelectedTrend(key)}
              style={({ pressed }) => [
                styles.trendChip,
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
                  styles.trendChipText,
                  {
                    color: active
                      ? theme.colors.accent
                      : theme.colors.secondaryText,
                    fontFamily: active
                      ? theme.fontFamily.persianBold
                      : theme.fontFamily.persianMedium,
                  },
                ]}
              >
                {tr.titleFa.split(' (')[0]}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>

      {/* Period Picker Strip */}
      <View style={styles.periodSection}>
        <Text
          style={[
            theme.typography.caption,
            { color: theme.colors.secondaryText, textAlign: 'right' },
          ]}
        >
          دوره تناوبی (۱ تا ۷):
        </Text>
        <View style={styles.periodStrip}>
          {[1, 2, 3, 4, 5, 6, 7].map((p) => {
            const active = selectedPeriod === p;
            return (
              <Pressable
                key={p}
                onPress={() => {
                  setSelectedPeriod(p);
                  setSelectedAtomicNumber(null);
                }}
                style={[
                  styles.periodBtn,
                  {
                    backgroundColor: active
                      ? theme.colors.accent
                      : theme.colors.surface,
                    borderColor: active
                      ? theme.colors.accent
                      : theme.colors.border,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.periodBtnText,
                    {
                      color: active
                        ? theme.colors.inverseText
                        : theme.colors.primaryText,
                      fontFamily: theme.fontFamily.persianBold,
                    },
                  ]}
                >
                  {toPersianDigits(p)}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      {/* Strictly LTR Scientific Bar Chart */}
      <Card variant="outlined" padding="lg" style={styles.chartCard}>
        <View style={styles.chartHeader}>
          <Text
            style={[
              theme.typography.titleMedium,
              { color: theme.colors.primaryText },
            ]}
          >
            {trendInfo.titleFa.split(' (')[0]} — دوره {toPersianDigits(selectedPeriod)}
          </Text>
          <Text
            style={[
              theme.typography.caption,
              { color: theme.colors.accent },
            ]}
          >
            واحد: {trendInfo.unitFa}
          </Text>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={true}
          style={styles.ltrScroll}
          contentContainerStyle={styles.barsScrollContent}
        >
          <View style={styles.barsContainer}>
            {dataPoints.map((dp) => {
              const catColor =
                CATEGORY_COLOR_MAP[dp.element.classification.category] ||
                theme.colors.accent;
              const hasVal = dp.value !== null && !isNaN(dp.value);
              const heightPercent = hasVal
                ? Math.max(8, (dp.value! / maxValue) * 100)
                : 4;
              const isSelected =
                selectedPoint?.element.identity.atomicNumber ===
                dp.element.identity.atomicNumber;

              return (
                <Pressable
                  key={dp.element.identity.atomicNumber}
                  onPress={() =>
                    setSelectedAtomicNumber(dp.element.identity.atomicNumber)
                  }
                  style={({ pressed }) => [
                    styles.barCol,
                    isSelected && {
                      backgroundColor: theme.colors.surfaceElevated,
                      borderColor: theme.colors.borderStrong,
                    },
                    pressed && { opacity: 0.82 },
                  ]}
                >
                  <Text
                    style={[
                      theme.typography.atomicNumber,
                      styles.barValText,
                      {
                        color: isSelected
                          ? theme.colors.primaryText
                          : theme.colors.secondaryText,
                      },
                    ]}
                    numberOfLines={1}
                  >
                    {hasVal
                      ? String(Math.round(dp.value! * 10) / 10)
                      : '—'}
                  </Text>

                  <View
                    style={[
                      styles.barTrack,
                      { backgroundColor: theme.colors.surfaceSubtle },
                    ]}
                  >
                    <View
                      style={[
                        styles.barFill,
                        {
                          height: `${heightPercent}%`,
                          backgroundColor: hasVal
                            ? catColor
                            : theme.colors.border,
                        },
                      ]}
                    />
                  </View>

                  <Text
                    style={[
                      theme.typography.scientificValue,
                      styles.barSymbolText,
                      { color: isSelected ? catColor : theme.colors.primaryText },
                    ]}
                  >
                    {dp.element.identity.symbol}
                  </Text>
                  <Text
                    style={[
                      theme.typography.atomicNumber,
                      styles.barNumText,
                      { color: theme.colors.mutedText },
                    ]}
                  >
                    {dp.element.identity.atomicNumber}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </ScrollView>

        {/* Tapped Element Data Inspector */}
        {selectedPoint ? (
          <Pressable
            onPress={() =>
              router.push({
                pathname: '/element/[id]',
                params: { id: String(selectedPoint.element.identity.atomicNumber) },
              })
            }
            style={[
              styles.inspectorRow,
              {
                backgroundColor: theme.colors.surfaceSubtle,
                borderColor: theme.colors.borderSubtle,
              },
            ]}
          >
            <View style={styles.inspectorStart}>
              <Text
                style={[
                  theme.typography.subtitle,
                  { color: theme.colors.primaryText },
                ]}
              >
                {selectedPoint.element.identity.nameFa} (
                {selectedPoint.element.identity.symbol})
              </Text>
              <Text
                style={[
                  theme.typography.caption,
                  ltrStyle,
                  { color: theme.colors.accent },
                ]}
              >
                {selectedPoint.value !== null
                  ? `${selectedPoint.value} ${trendInfo.unitFa}`
                  : 'مقدار نامشخص'}
              </Text>
            </View>
            <View style={styles.inspectorAction}>
              <Text
                style={[
                  theme.typography.caption,
                  { color: theme.colors.secondaryText },
                ]}
              >
                مشاهده عنصر
              </Text>
              <Ionicons
                name="chevron-back"
                size={14}
                color={theme.colors.accent}
              />
            </View>
          </Pressable>
        ) : null}
      </Card>

      {/* Directional Trend Rules */}
      <Card variant="outlined" padding="md" style={styles.rulesBox}>
        <View style={styles.ruleItem}>
          <View
            style={[
              styles.ruleIconCircle,
              {
                backgroundColor: theme.colors.accentSoft,
                borderColor: theme.colors.accentBorder,
              },
            ]}
          >
            <Ionicons
              name="arrow-forward"
              size={15}
              color={theme.colors.accent}
            />
          </View>
          <View style={styles.ruleContent}>
            <Text
              style={[
                theme.typography.caption,
                { color: theme.colors.accent, textAlign: 'right' },
              ]}
            >
              تغییرات در طول دوره (چپ به راست)
            </Text>
            <Text
              style={[
                theme.typography.bodySmall,
                { color: theme.colors.primaryText, textAlign: 'right' },
              ]}
            >
              {trendInfo.horizontalRuleFa}
            </Text>
          </View>
        </View>

        <View
          style={[
            styles.ruleDivider,
            { backgroundColor: theme.colors.separator },
          ]}
        />

        <View style={styles.ruleItem}>
          <View
            style={[
              styles.ruleIconCircle,
              {
                backgroundColor: theme.colors.semantic.infoSoft,
                borderColor: `${theme.colors.oceanBlue}55`,
              },
            ]}
          >
            <Ionicons
              name="arrow-down"
              size={15}
              color={theme.colors.oceanBlue}
            />
          </View>
          <View style={styles.ruleContent}>
            <Text
              style={[
                theme.typography.caption,
                { color: theme.colors.oceanBlue, textAlign: 'right' },
              ]}
            >
              تغییرات در طول گروه (بالا به پایین)
            </Text>
            <Text
              style={[
                theme.typography.bodySmall,
                { color: theme.colors.primaryText, textAlign: 'right' },
              ]}
            >
              {trendInfo.verticalRuleFa}
            </Text>
          </View>
        </View>
      </Card>

      {/* Quantum Explanation */}
      <Card
        variant="outlined"
        accentColor={theme.colors.accent}
        accentPosition="start"
        padding="md"
        style={styles.explanationCard}
      >
        <View style={styles.explanationHeader}>
          <Ionicons
            name="school-outline"
            size={16}
            color={theme.colors.accent}
          />
          <Text
            style={[
              theme.typography.subtitle,
              { color: theme.colors.accent },
            ]}
          >
            توجیه علمی و کوانتومی
          </Text>
        </View>
        <Text
          style={[
            theme.typography.bodySmall,
            {
              color: theme.colors.primaryText,
              textAlign: 'right',
              lineHeight: 21,
            },
          ]}
        >
          {trendInfo.explanationFa}
        </Text>
      </Card>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    gap: 12,
  },
  header: {
    gap: 4,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },
  chipsScroll: {
    gap: 7,
    paddingVertical: 2,
  },
  trendChip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 9,
    borderWidth: 1,
  },
  trendChipText: {
    fontSize: 12,
  },
  periodSection: {
    gap: 6,
  },
  periodStrip: {
    flexDirection: 'row',
    gap: 6,
    direction: 'ltr',
  },
  periodBtn: {
    flex: 1,
    height: 36,
    borderRadius: 8,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  periodBtnText: {
    fontSize: 12.5,
  },
  chartCard: {
    gap: 12,
  },
  chartHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
  },
  ltrScroll: {
    direction: 'ltr',
  },
  barsScrollContent: {
    paddingVertical: 4,
    direction: 'ltr',
  },
  barsContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    height: 168,
    gap: 6,
    direction: 'ltr',
  },
  barCol: {
    width: 44,
    alignItems: 'center',
    height: '100%',
    justifyContent: 'flex-end',
    paddingVertical: 4,
    paddingHorizontal: 3,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  barValText: {
    fontSize: 9,
    marginBottom: 4,
    textAlign: 'center',
  },
  barTrack: {
    width: '78%',
    height: 98,
    borderRadius: 5,
    justifyContent: 'flex-end',
    overflow: 'hidden',
  },
  barFill: {
    width: '100%',
    borderTopLeftRadius: 5,
    borderTopRightRadius: 5,
  },
  barSymbolText: {
    fontSize: 12,
    fontWeight: '700',
    marginTop: 5,
  },
  barNumText: {
    fontSize: 9.5,
  },
  inspectorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 1,
    gap: 8,
  },
  inspectorStart: {
    gap: 2,
    alignItems: 'flex-start',
  },
  inspectorAction: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  rulesBox: {
    gap: 10,
  },
  ruleItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
  },
  ruleIconCircle: {
    width: 28,
    height: 28,
    borderRadius: 8,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
  ruleContent: {
    flex: 1,
    gap: 2,
  },
  ruleDivider: {
    height: 1,
  },
  explanationCard: {
    gap: 6,
  },
  explanationHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
});
