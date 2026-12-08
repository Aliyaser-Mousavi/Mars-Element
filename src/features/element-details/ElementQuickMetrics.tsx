import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '@/theme';
import { ChemicalElement } from '@/types/element';
import { formatAtomicMass } from '@/utils/format';

interface ElementQuickMetricsProps {
  element: ChemicalElement;
  accentColor: string;
}

const STATE_FA_MAP: Record<string, string> = {
  solid: 'جامد',
  liquid: 'مایع',
  gas: 'گاز',
  unknown: 'نامشخص',
};

export const ElementQuickMetrics: React.FC<ElementQuickMetricsProps> = ({
  element,
  accentColor,
}) => {
  const theme = useTheme();

  const metrics: {
    key: string;
    label: string;
    value: string;
    unit?: string;
    icon: keyof typeof Ionicons.glyphMap;
    isScientific: boolean;
  }[] = [
    {
      key: 'mass',
      label: 'جرم اتمی',
      value:
        element.physicalProperties.atomicMass.value !== null
          ? formatAtomicMass(element.physicalProperties.atomicMass.value, 3)
          : '—',
      unit: element.physicalProperties.atomicMass.value !== null ? 'u' : undefined,
      icon: 'scale-outline',
      isScientific: true,
    },
    {
      key: 'state',
      label: 'حالت استاندارد',
      value: STATE_FA_MAP[element.classification.standardState] || 'نامشخص',
      icon: 'cube-outline',
      isScientific: false,
    },
    {
      key: 'density',
      label: 'چگالی',
      value:
        element.physicalProperties.density.value !== null
          ? String(element.physicalProperties.density.value)
          : '—',
      unit:
        element.physicalProperties.density.value !== null
          ? element.physicalProperties.density.unit || 'g/cm³'
          : undefined,
      icon: 'speedometer-outline',
      isScientific: element.physicalProperties.density.value !== null,
    },
    {
      key: 'melting',
      label: 'نقطه ذوب',
      value:
        element.thermalProperties.meltingPointKelvin.value !== null
          ? String(element.thermalProperties.meltingPointKelvin.value)
          : '—',
      unit:
        element.thermalProperties.meltingPointKelvin.value !== null ? 'K' : undefined,
      icon: 'thermometer-outline',
      isScientific: element.thermalProperties.meltingPointKelvin.value !== null,
    },
    {
      key: 'boiling',
      label: 'نقطه جوش',
      value:
        element.thermalProperties.boilingPointKelvin.value !== null
          ? String(element.thermalProperties.boilingPointKelvin.value)
          : '—',
      unit:
        element.thermalProperties.boilingPointKelvin.value !== null ? 'K' : undefined,
      icon: 'flame-outline',
      isScientific: element.thermalProperties.boilingPointKelvin.value !== null,
    },
    {
      key: 'electronegativity',
      label: 'الکترونگاتیوی',
      value:
        element.chemicalProperties.electronegativityPauling.value !== null
          ? String(element.chemicalProperties.electronegativityPauling.value)
          : '—',
      unit:
        element.chemicalProperties.electronegativityPauling.value !== null
          ? 'Pauling'
          : undefined,
      icon: 'magnet-outline',
      isScientific:
        element.chemicalProperties.electronegativityPauling.value !== null,
    },
  ];

  return (
    <View style={styles.grid}>
      {metrics.map((m) => (
        <View
          key={m.key}
          style={[
            styles.cell,
            {
              backgroundColor: theme.colors.surface,
              borderColor: theme.colors.border,
              borderRadius: theme.borderRadius.md,
            },
          ]}
        >
          <View style={styles.cellTop}>
            <Ionicons name={m.icon} size={13} color={accentColor} />
            <Text
              numberOfLines={1}
              style={[
                styles.cellLabel,
                {
                  color: theme.colors.secondaryText,
                  fontFamily: theme.fontFamily.persianMedium,
                },
              ]}
            >
              {m.label}
            </Text>
          </View>

          <View style={[styles.valueRow, m.isScientific && styles.ltrValueRow]}>
            <Text
              numberOfLines={1}
              style={[
                m.isScientific
                  ? theme.typography.scientificValue
                  : theme.typography.titleMedium,
                styles.cellValue,
                {
                  color:
                    m.value === '—'
                      ? theme.colors.mutedText
                      : theme.colors.primaryText,
                  fontFamily: m.isScientific
                    ? theme.fontFamily.latinScientific
                    : theme.fontFamily.persianBold,
                },
              ]}
            >
              {m.value}
            </Text>
            {m.unit ? (
              <Text
                numberOfLines={1}
                style={[
                  styles.cellUnit,
                  {
                    color: theme.colors.mutedText,
                    fontFamily: theme.fontFamily.latinScientific,
                  },
                ]}
              >
                {m.unit}
              </Text>
            ) : null}
          </View>
        </View>
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 14,
  },
  cell: {
    width: '31.7%',
    flexGrow: 1,
    minWidth: 100,
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 10,
    gap: 6,
  },
  cellTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  cellLabel: {
    fontSize: 10.5,
    flex: 1,
    textAlign: 'right',
  },
  valueRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 4,
  },
  ltrValueRow: {
    direction: 'ltr',
    justifyContent: 'flex-end',
  },
  cellValue: {
    fontSize: 14,
    fontWeight: '700',
  },
  cellUnit: {
    fontSize: 10,
  },
});
