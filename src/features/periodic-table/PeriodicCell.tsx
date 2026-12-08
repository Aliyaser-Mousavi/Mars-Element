import React from 'react';
import { Pressable, StyleProp, StyleSheet, Text, View, ViewStyle } from 'react-native';
import { CATEGORY_COLOR_MAP } from '@/constants/colors';
import { useTheme } from '@/theme';
import { ElementBase } from '@/types';
import { formatAtomicMass } from '@/utils/format';

export interface PeriodicCellProps {
  element: ElementBase;
  onPress: (element: ElementBase) => void;
  isDimmed?: boolean;
  isSelected?: boolean;
  size?: number;
  style?: StyleProp<ViewStyle>;
}

export const PeriodicCell: React.FC<PeriodicCellProps> = React.memo(
  ({ element, onPress, isDimmed = false, isSelected = false, size = 64, style }) => {
    const theme = useTheme();
    const familyColor = CATEGORY_COLOR_MAP[element.category] || theme.colors.border;

    const cellWidth = size;
    const cellHeight = Math.round(size * 1.18);

    const baseBg = isSelected
      ? theme.colors.surfaceElevated
      : `${familyColor}16`;

    const baseBorder = isSelected
      ? theme.colors.accent
      : isDimmed
      ? theme.colors.borderSubtle
      : `${familyColor}52`;

    return (
      <Pressable
        onPress={() => onPress(element)}
        style={({ pressed }) => [
          styles.container,
          {
            width: cellWidth,
            height: cellHeight,
            backgroundColor: pressed ? theme.colors.surfaceElevated : baseBg,
            borderRadius: theme.borderRadius.sm,
            borderColor: pressed ? familyColor : baseBorder,
            borderWidth: isSelected ? 1.75 : 1,
            opacity: isDimmed ? 0.24 : 1,
          },
          isSelected && theme.shadows.glow,
          pressed && styles.pressed,
          style,
        ]}
        accessibilityRole="button"
        accessibilityState={{ selected: isSelected }}
        accessibilityLabel={`${element.nameFa}، نماد ${element.symbol}، عدد اتمی ${element.atomicNumber}`}
      >
        {/* Top category color hairline */}
        <View style={[styles.categoryStrip, { backgroundColor: familyColor }]} />

        {/* Top row: Atomic Number + subtle indicator */}
        <View style={styles.topRow}>
          <Text
            style={[
              theme.typography.atomicNumber,
              styles.atomicNumberText,
              {
                color: isSelected ? theme.colors.accent : theme.colors.secondaryText,
                fontSize: Math.max(9.5, Math.round(size * 0.16)),
              },
            ]}
          >
            {element.atomicNumber}
          </Text>
          <View
            style={[
              styles.categoryDot,
              { backgroundColor: isSelected ? theme.colors.accent : familyColor },
            ]}
          />
        </View>

        {/* Center: Latin Chemical Symbol */}
        <View style={styles.symbolContainer}>
          <Text
            style={[
              theme.typography.elementSymbol,
              styles.symbolText,
              {
                color: theme.colors.primaryText,
                fontSize: Math.round(size * 0.31),
                lineHeight: Math.round(size * 0.35),
              },
            ]}
          >
            {element.symbol}
          </Text>
        </View>

        {/* Bottom: Persian Name & Atomic Mass */}
        <View style={styles.bottomContainer}>
          <Text
            numberOfLines={1}
            ellipsizeMode="tail"
            style={[
              theme.typography.caption,
              styles.persianName,
              {
                color: theme.colors.primaryText,
                fontFamily: theme.fontFamily.persianMedium,
                fontSize: Math.max(9, Math.round(size * 0.15)),
              },
            ]}
          >
            {element.nameFa}
          </Text>
          <Text
            numberOfLines={1}
            style={[
              theme.typography.scientificValue,
              styles.massText,
              {
                color: theme.colors.mutedText,
                fontSize: Math.max(8, Math.round(size * 0.13)),
              },
            ]}
          >
            {formatAtomicMass(element.atomicMass, 1)}
          </Text>
        </View>
      </Pressable>
    );
  }
);

PeriodicCell.displayName = 'PeriodicCell';

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 4,
    paddingBottom: 4,
    paddingTop: 0,
    justifyContent: 'space-between',
    overflow: 'hidden',
  },
  categoryStrip: {
    height: 2,
    width: '100%',
    opacity: 0.9,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    direction: 'ltr',
    paddingTop: 2,
  },
  atomicNumberText: {
    lineHeight: 12,
    fontWeight: '700',
  },
  categoryDot: {
    width: 4.5,
    height: 4.5,
    borderRadius: 2.25,
    opacity: 0.85,
  },
  symbolContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  symbolText: {
    fontWeight: '700',
  },
  bottomContainer: {
    alignItems: 'center',
    gap: 1,
  },
  persianName: {
    textAlign: 'center',
    lineHeight: 13,
  },
  massText: {
    textAlign: 'center',
    lineHeight: 10,
  },
  pressed: {
    transform: [{ scale: 0.94 }],
  },
});
