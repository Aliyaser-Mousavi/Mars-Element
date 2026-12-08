import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { CATEGORY_COLOR_MAP } from '@/constants/colors';
import { ELEMENT_CATEGORIES } from '@/constants/element-categories';
import { useTheme } from '@/theme';
import { ChemicalElement } from '@/types/element';
import { formatAtomicMass } from '@/utils/format';
import { ltrStyle, toPersianDigits } from '@/utils/rtl';

interface ComparisonTableProps {
  elements: ChemicalElement[];
  onPressElement?: (atomicNumber: number) => void;
}

interface MetricRowDef {
  id: string;
  labelFa: string;
  unitFa?: string;
  isScientificLtr?: boolean;
  getValue: (el: ChemicalElement) => string;
}

const STATE_FA: Record<string, string> = {
  solid: 'جامد',
  liquid: 'مایع',
  gas: 'گاز',
  unknown: 'نامشخص',
};

const UNAVAILABLE_LABEL = 'نامشخص';

const COMPARISON_METRICS: MetricRowDef[] = [
  {
    id: 'atomic-number',
    labelFa: 'عدد اتمی (Z)',
    isScientificLtr: true,
    getValue: (el) => String(el.identity.atomicNumber),
  },
  {
    id: 'atomic-mass',
    labelFa: 'جرم اتمی',
    unitFa: 'u',
    isScientificLtr: true,
    getValue: (el) =>
      el.physicalProperties.atomicMass.value !== null
        ? formatAtomicMass(el.physicalProperties.atomicMass.value, 3)
        : UNAVAILABLE_LABEL,
  },
  {
    id: 'category',
    labelFa: 'خانواده شیمیایی',
    getValue: (el) =>
      ELEMENT_CATEGORIES[el.classification.category]?.nameFa ??
      el.classification.category,
  },
  {
    id: 'coordinates',
    labelFa: 'موقعیت در جدول',
    getValue: (el) =>
      `دوره ${toPersianDigits(el.classification.period)} ، ${
        el.classification.group !== null
          ? `گروه ${toPersianDigits(el.classification.group)}`
          : 'بلوک f'
      }`,
  },
  {
    id: 'standard-state',
    labelFa: 'حالت استاندارد',
    getValue: (el) =>
      STATE_FA[el.classification.standardState] || UNAVAILABLE_LABEL,
  },
  {
    id: 'electron-config',
    labelFa: 'آرایش الکترونی',
    isScientificLtr: true,
    getValue: (el) => el.atomicStructure.abbreviatedConfiguration || '—',
  },
  {
    id: 'electron-shells',
    labelFa: 'توزیع لایه‌ای',
    isScientificLtr: true,
    getValue: (el) => el.atomicStructure.electronShells.join(' · '),
  },
  {
    id: 'atomic-radius',
    labelFa: 'شعاع اتمی تجربی',
    unitFa: 'pm',
    isScientificLtr: true,
    getValue: (el) =>
      el.physicalProperties.atomicRadius.value !== null
        ? String(el.physicalProperties.atomicRadius.value)
        : UNAVAILABLE_LABEL,
  },
  {
    id: 'electronegativity',
    labelFa: 'الکترونگاتیوی پاولینگ',
    isScientificLtr: true,
    getValue: (el) =>
      el.chemicalProperties.electronegativityPauling.value !== null
        ? String(el.chemicalProperties.electronegativityPauling.value)
        : UNAVAILABLE_LABEL,
  },
  {
    id: 'first-ionization',
    labelFa: 'انرژی نخستین یونش',
    unitFa: 'kJ/mol',
    isScientificLtr: true,
    getValue: (el) =>
      el.chemicalProperties.firstIonizationEnergy.value !== null
        ? String(el.chemicalProperties.firstIonizationEnergy.value)
        : UNAVAILABLE_LABEL,
  },
  {
    id: 'density',
    labelFa: 'چگالی استاندارد',
    unitFa: 'g/cm³',
    isScientificLtr: true,
    getValue: (el) =>
      el.physicalProperties.density.value !== null
        ? String(el.physicalProperties.density.value)
        : UNAVAILABLE_LABEL,
  },
  {
    id: 'melting-point',
    labelFa: 'نقطه ذوب',
    unitFa: 'K',
    isScientificLtr: true,
    getValue: (el) =>
      el.thermalProperties.meltingPointKelvin.value !== null
        ? String(el.thermalProperties.meltingPointKelvin.value)
        : UNAVAILABLE_LABEL,
  },
  {
    id: 'boiling-point',
    labelFa: 'نقطه جوش',
    unitFa: 'K',
    isScientificLtr: true,
    getValue: (el) =>
      el.thermalProperties.boilingPointKelvin.value !== null
        ? String(el.thermalProperties.boilingPointKelvin.value)
        : UNAVAILABLE_LABEL,
  },
];

export const ComparisonTable: React.FC<ComparisonTableProps> = ({
  elements,
  onPressElement,
}) => {
  const theme = useTheme();

  if (elements.length === 0) return null;

  return (
    <View style={styles.container}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <View
          style={[
            styles.table,
            {
              backgroundColor: theme.colors.surface,
              borderColor: theme.colors.border,
            },
          ]}
        >
          {/* Header Row: Metric Title & Compared Element Mini-Cards */}
          <View
            style={[
              styles.headerRow,
              {
                backgroundColor: theme.colors.surfaceElevated,
                borderBottomColor: theme.colors.borderStrong,
              },
            ]}
          >
            <View
              style={[
                styles.metricLabelCol,
                { borderEndColor: theme.colors.borderSubtle },
              ]}
            >
              <View style={styles.headerLabelWrap}>
                <Ionicons
                  name="flask-outline"
                  size={15}
                  color={theme.colors.accent}
                />
                <Text
                  style={[
                    styles.headerTitleLabel,
                    {
                      color: theme.colors.primaryText,
                      fontFamily: theme.fontFamily.persianBold,
                    },
                  ]}
                >
                  شاخص علمی
                </Text>
              </View>
              <Text
                style={[
                  theme.typography.caption,
                  { color: theme.colors.secondaryText, marginTop: 2 },
                ]}
              >
                مقایسه {toPersianDigits(elements.length)} عنصر
              </Text>
            </View>

            {elements.map((el) => {
              const catColor =
                CATEGORY_COLOR_MAP[el.classification.category] ||
                theme.colors.accent;
              return (
                <View
                  key={`head-${el.identity.atomicNumber}`}
                  style={[
                    styles.elementCol,
                    { borderEndColor: theme.colors.borderSubtle },
                  ]}
                >
                  <Pressable
                    disabled={!onPressElement}
                    onPress={() => onPressElement?.(el.identity.atomicNumber)}
                    accessibilityRole={onPressElement ? 'button' : 'none'}
                    accessibilityLabel={`مشاهده ${el.identity.nameFa}`}
                    style={({ pressed }) => [
                      styles.elementMiniCard,
                      {
                        borderColor: `${catColor}66`,
                        backgroundColor: `${catColor}18`,
                      },
                      pressed && onPressElement ? { opacity: 0.8 } : null,
                    ]}
                  >
                    <Text
                      style={[
                        styles.atomicNumber,
                        theme.typography.atomicNumber,
                        { color: catColor },
                      ]}
                    >
                      {el.identity.atomicNumber}
                    </Text>
                    <Text
                      style={[
                        styles.symbolText,
                        ltrStyle,
                        {
                          color: theme.colors.primaryText,
                          fontFamily: theme.fontFamily.latinScientific,
                        },
                      ]}
                    >
                      {el.identity.symbol}
                    </Text>
                    <Text
                      style={[
                        styles.nameFaText,
                        {
                          color: theme.colors.primaryText,
                          fontFamily: theme.fontFamily.persianBold,
                        },
                      ]}
                      numberOfLines={1}
                    >
                      {el.identity.nameFa}
                    </Text>
                  </Pressable>
                </View>
              );
            })}
          </View>

          {/* Data Metric Rows */}
          {COMPARISON_METRICS.map((metric, rowIdx) => {
            const values = elements.map((e) => metric.getValue(e));
            const isDifferent =
              elements.length > 1 && new Set(values).size > 1;

            let rowBg =
              rowIdx % 2 === 0 ? theme.colors.surfaceSubtle : 'transparent';
            if (isDifferent) {
              rowBg = theme.colors.semantic.warningSoft;
            }

            return (
              <View
                key={metric.id}
                style={[
                  styles.dataRow,
                  {
                    backgroundColor: rowBg,
                    borderBottomColor: theme.colors.borderSubtle,
                  },
                ]}
              >
                <View
                  style={[
                    styles.metricLabelCol,
                    { borderEndColor: theme.colors.borderSubtle },
                  ]}
                >
                  <View style={styles.metricNameRow}>
                    <Text
                      style={[
                        styles.rowLabelText,
                        {
                          color: theme.colors.primaryText,
                          fontFamily: theme.fontFamily.persianMedium,
                        },
                      ]}
                    >
                      {metric.labelFa}
                    </Text>
                    {isDifferent && (
                      <View
                        style={[
                          styles.diffIndicatorDot,
                          { backgroundColor: theme.colors.semantic.warning },
                        ]}
                      />
                    )}
                  </View>
                  {metric.unitFa && (
                    <Text
                      style={[
                        styles.unitText,
                        ltrStyle,
                        {
                          color: theme.colors.mutedText,
                          fontFamily: theme.fontFamily.latinMono,
                        },
                      ]}
                    >
                      ({metric.unitFa})
                    </Text>
                  )}
                </View>

                {values.map((val, colIdx) => {
                  const unavailable = val === UNAVAILABLE_LABEL;
                  return (
                    <View
                      key={`val-${metric.id}-${colIdx}`}
                      style={[
                        styles.elementCol,
                        { borderEndColor: theme.colors.borderSubtle },
                      ]}
                    >
                      <Text
                        style={[
                          styles.cellValueText,
                          metric.isScientificLtr && !unavailable && ltrStyle,
                          {
                            color: unavailable
                              ? theme.colors.mutedText
                              : isDifferent
                              ? theme.colors.primaryText
                              : theme.colors.secondaryText,
                            fontFamily:
                              metric.isScientificLtr && !unavailable
                                ? theme.fontFamily.latinMono
                                : unavailable
                                ? theme.fontFamily.persianRegular
                                : theme.fontFamily.persianSemiBold,
                            fontVariant:
                              metric.isScientificLtr && !unavailable
                                ? ['tabular-nums']
                                : undefined,
                          },
                        ]}
                        numberOfLines={2}
                      >
                        {val}
                      </Text>
                    </View>
                  );
                })}
              </View>
            );
          })}
        </View>
      </ScrollView>

      {/* Legend Note */}
      {elements.length > 1 && (
        <View style={styles.legendRow}>
          <View
            style={[
              styles.diffIndicatorDot,
              { backgroundColor: theme.colors.semantic.warning },
            ]}
          />
          <Text
            style={[
              theme.typography.caption,
              { color: theme.colors.secondaryText },
            ]}
          >
            ردیف‌های دارای نشانگر کهربایی بین عناصر منتخب تفاوت دارند
          </Text>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginVertical: 4,
    gap: 10,
  },
  scrollContent: {
    paddingVertical: 2,
  },
  table: {
    borderRadius: 16,
    borderWidth: 1,
    overflow: 'hidden',
    minWidth: 344,
  },
  headerRow: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    paddingVertical: 12,
    alignItems: 'center',
  },
  metricLabelCol: {
    width: 138,
    paddingHorizontal: 12,
    justifyContent: 'center',
    borderEndWidth: 1,
  },
  headerLabelWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  headerTitleLabel: {
    fontSize: 12.5,
  },
  elementCol: {
    width: 118,
    paddingHorizontal: 8,
    alignItems: 'center',
    justifyContent: 'center',
    borderEndWidth: 1,
  },
  elementMiniCard: {
    width: 98,
    height: 82,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 6,
    position: 'relative',
  },
  atomicNumber: {
    position: 'absolute',
    top: 5,
    start: 7,
    fontSize: 10,
  },
  symbolText: {
    fontSize: 22,
    fontWeight: '700',
    marginTop: 6,
  },
  nameFaText: {
    fontSize: 11.5,
    marginTop: 2,
  },
  dataRow: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    paddingVertical: 10,
    alignItems: 'center',
    minHeight: 46,
  },
  metricNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 6,
  },
  rowLabelText: {
    fontSize: 12,
    flex: 1,
  },
  diffIndicatorDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
  },
  unitText: {
    fontSize: 10,
    marginTop: 2,
    textAlign: 'right',
  },
  cellValueText: {
    fontSize: 11.5,
    textAlign: 'center',
    lineHeight: 17,
  },
  legendRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 4,
  },
});
