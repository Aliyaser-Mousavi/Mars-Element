import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useTheme } from '@/theme';
import { ScientificValue, ValueOrigin } from '@/types/element';
import { ltrStyle, toPersianDigits } from '@/utils';

interface PropertyRowProps {
  label: string;
  value?: string | number | null;
  scientificValue?: ScientificValue<string | number>;
  unit?: string;
  isMono?: boolean;
  isLast?: boolean;
}

export const PropertyRow: React.FC<PropertyRowProps> = ({
  label,
  value,
  scientificValue,
  unit,
  isMono = false,
  isLast = false,
}) => {
  const theme = useTheme();

  const ORIGIN_LABELS: Record<
    ValueOrigin,
    { text: string; bg: string; color: string }
  > = {
    experimental: {
      text: 'تجربی',
      bg: theme.colors.semantic.successSoft,
      color: theme.colors.semantic.success,
    },
    estimated: {
      text: 'تخمینی',
      bg: theme.colors.semantic.warningSoft,
      color: theme.colors.semantic.warning,
    },
    predicted: {
      text: 'پیش‌بینی',
      bg: theme.colors.semantic.infoSoft,
      color: theme.colors.semantic.info,
    },
    unknown: {
      text: 'نامشخص',
      bg: theme.colors.surfaceElevated,
      color: theme.colors.mutedText,
    },
  };

  let displayValue = 'نامشخص';
  let displayUnit = '';
  let originBadge: { text: string; bg: string; color: string } | null = null;
  let isNumericScientific = false;

  if (scientificValue !== undefined) {
    if (scientificValue.value !== null && scientificValue.value !== undefined && scientificValue.value !== '') {
      if (isMono) {
        displayValue = String(scientificValue.value);
      } else if (typeof scientificValue.value === 'number') {
        displayValue = String(scientificValue.value);
        isNumericScientific = true;
      } else {
        displayValue = toPersianDigits(String(scientificValue.value));
      }
      displayUnit = scientificValue.unit || scientificValue.unitFa || '';
    }

    if (scientificValue.origin && scientificValue.origin !== 'experimental') {
      originBadge = ORIGIN_LABELS[scientificValue.origin] || null;
    }
  } else if (value !== undefined && value !== null && String(value).trim() !== '') {
    if (isMono) {
      displayValue = String(value);
    } else if (typeof value === 'number') {
      displayValue = toPersianDigits(value);
    } else {
      displayValue = toPersianDigits(String(value));
    }
    if (unit) {
      displayUnit = unit;
    }
  }

  const isUnavailable = displayValue === 'نامشخص';
  const useLtrValue = !isUnavailable && (isMono || isNumericScientific);

  return (
    <View
      style={[
        styles.container,
        {
          borderBottomColor: theme.colors.separator,
          borderBottomWidth: isLast ? 0 : 1,
        },
      ]}
    >
      <Text
        style={[
          styles.label,
          {
            color: theme.colors.secondaryText,
            fontFamily: theme.fontFamily.persianRegular,
          },
        ]}
      >
        {label}
      </Text>

      <View style={styles.valueCluster}>
        {originBadge ? (
          <View
            style={[
              styles.originBadge,
              {
                backgroundColor: originBadge.bg,
                borderColor: `${originBadge.color}40`,
              },
            ]}
          >
            <Text
              style={[
                styles.originBadgeText,
                {
                  color: originBadge.color,
                  fontFamily: theme.fontFamily.persianMedium,
                },
              ]}
            >
              {originBadge.text}
            </Text>
          </View>
        ) : null}

        <View style={[styles.valueTextWrap, useLtrValue && styles.ltrWrap]}>
          <Text
            style={[
              styles.value,
              useLtrValue
                ? [
                    theme.typography.scientificValue,
                    ltrStyle,
                    {
                      color: theme.colors.primaryText,
                      fontFamily: isMono
                        ? theme.fontFamily.latinMono
                        : theme.fontFamily.latinScientific,
                    },
                  ]
                : {
                    color: isUnavailable
                      ? theme.colors.mutedText
                      : theme.colors.primaryText,
                    fontFamily: theme.fontFamily.persianSemiBold,
                    textAlign: 'left',
                  },
            ]}
          >
            {displayValue}
          </Text>
          {!isUnavailable && displayUnit ? (
            <Text
              style={[
                styles.unitText,
                {
                  color: theme.colors.mutedText,
                  fontFamily: /^[A-Za-z0-9()/\s·°]+$/.test(displayUnit)
                    ? theme.fontFamily.latinScientific
                    : theme.fontFamily.persianRegular,
                },
              ]}
            >
              {displayUnit}
            </Text>
          ) : null}
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 11,
    gap: 12,
  },
  label: {
    fontSize: 12.5,
    flex: 1,
    textAlign: 'right',
    lineHeight: 19,
  },
  valueCluster: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: 6,
    flexShrink: 1,
    maxWidth: '58%',
  },
  valueTextWrap: {
    flexDirection: 'row',
    alignItems: 'baseline',
    flexWrap: 'wrap',
    justifyContent: 'flex-end',
    gap: 5,
    flexShrink: 1,
  },
  ltrWrap: {
    direction: 'ltr',
  },
  value: {
    fontSize: 13,
    lineHeight: 19,
  },
  unitText: {
    fontSize: 11,
    lineHeight: 16,
  },
  originBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
    borderWidth: 0.8,
  },
  originBadgeText: {
    fontSize: 9.5,
    lineHeight: 13,
  },
});
