import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { ELEMENT_CATEGORIES } from '@/constants/element-categories';
import { useTheme } from '@/theme';
import { ElementCategory } from '@/types';
import { toPersianDigits } from '@/utils/rtl';

export interface PeriodicLegendProps {
  selectedCategory: ElementCategory | null;
  onSelectCategory: (category: ElementCategory | null) => void;
  elementCountsByCategory: Record<string, number>;
}

export const PeriodicLegend: React.FC<PeriodicLegendProps> = ({
  selectedCategory,
  onSelectCategory,
  elementCountsByCategory,
}) => {
  const theme = useTheme();
  const isAllSelected = selectedCategory === null;

  const totalCount = Object.values(elementCountsByCategory).reduce(
    (sum, n) => sum + n,
    0
  );

  return (
    <View style={styles.container}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        nestedScrollEnabled={true}
        contentContainerStyle={styles.scrollList}
      >
        {/* All Elements Reset Pill */}
        <Pressable
          onPress={() => onSelectCategory(null)}
          style={({ pressed }) => [
            styles.chip,
            {
              backgroundColor: isAllSelected
                ? theme.colors.accentSoft
                : theme.colors.surface,
              borderColor: isAllSelected
                ? theme.colors.accentBorder
                : theme.colors.border,
              borderWidth: isAllSelected ? 1.25 : 1,
            },
            pressed && { opacity: 0.85, transform: [{ scale: 0.97 }] },
          ]}
          accessibilityRole="button"
          accessibilityState={{ selected: isAllSelected }}
          accessibilityLabel={`نمایش همه ${totalCount} عنصر`}
        >
          <Text
            style={[
              styles.chipText,
              {
                color: isAllSelected ? theme.colors.accent : theme.colors.secondaryText,
                fontFamily: isAllSelected
                  ? theme.fontFamily.persianBold
                  : theme.fontFamily.persianMedium,
              },
            ]}
          >
            همه
          </Text>
          <Text
            style={[
              styles.countText,
              {
                color: isAllSelected ? theme.colors.accent : theme.colors.mutedText,
                fontFamily: theme.fontFamily.persianMedium,
              },
            ]}
          >
            {toPersianDigits(totalCount)}
          </Text>
        </Pressable>

        {/* Category Filter Pills */}
        {Object.values(ELEMENT_CATEGORIES).map((cat) => {
          const isSelected = selectedCategory === cat.id;
          const count = elementCountsByCategory[cat.id] ?? 0;

          return (
            <Pressable
              key={cat.id}
              onPress={() => onSelectCategory(isSelected ? null : cat.id)}
              style={({ pressed }) => [
                styles.chip,
                {
                  backgroundColor: isSelected
                    ? `${cat.color}24`
                    : theme.colors.surface,
                  borderColor: isSelected ? cat.color : theme.colors.border,
                  borderWidth: isSelected ? 1.25 : 1,
                },
                pressed && { opacity: 0.85, transform: [{ scale: 0.97 }] },
              ]}
              accessibilityRole="button"
              accessibilityLabel={`${cat.nameFa}، ${count} عنصر`}
              accessibilityState={{ selected: isSelected }}
            >
              <View style={[styles.dot, { backgroundColor: cat.color }]} />
              <Text
                style={[
                  styles.chipText,
                  {
                    color: isSelected
                      ? theme.colors.primaryText
                      : theme.colors.secondaryText,
                    fontFamily: isSelected
                      ? theme.fontFamily.persianBold
                      : theme.fontFamily.persianMedium,
                  },
                ]}
              >
                {cat.nameFa}
              </Text>
              <Text
                style={[
                  styles.countText,
                  {
                    color: isSelected ? cat.color : theme.colors.mutedText,
                    fontFamily: theme.fontFamily.persianMedium,
                  },
                ]}
              >
                {toPersianDigits(count)}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingVertical: 4,
  },
  scrollList: {
    flexDirection: 'row',
    gap: 6,
    paddingHorizontal: 16,
    alignItems: 'center',
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 5,
    minHeight: 32,
    borderRadius: 999,
    gap: 6,
  },
  dot: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
  },
  chipText: {
    fontSize: 11,
    lineHeight: 15,
  },
  countText: {
    fontSize: 10,
    lineHeight: 14,
  },
});
