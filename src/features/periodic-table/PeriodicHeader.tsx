import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '@/theme';
import { toPersianDigits } from '@/utils/rtl';

export interface PeriodicHeaderProps {
  totalElementsCount: number;
  filteredCount?: number;
  onSearchPress?: () => void;
  onLearningPress?: () => void;
  onPersonalPress?: () => void;
  onToolsPress?: () => void;
  onCreatorPress?: () => void;
}

export const PeriodicHeader: React.FC<PeriodicHeaderProps> = ({
  totalElementsCount,
  filteredCount,
  onSearchPress,
  onLearningPress,
  onPersonalPress,
  onToolsPress,
  onCreatorPress,
}) => {
  const theme = useTheme();
  const displayCount = filteredCount ?? totalElementsCount;
  const isFiltered = filteredCount !== undefined && filteredCount !== totalElementsCount;

  const navItems: {
    key: string;
    label: string;
    icon: keyof typeof Ionicons.glyphMap;
    accent: string;
    onPress?: () => void;
    a11yLabel: string;
  }[] = [
    {
      key: 'learning',
      label: 'آموزش',
      icon: 'school-outline',
      accent: theme.colors.oceanBlue,
      onPress: onLearningPress,
      a11yLabel: 'مرکز آموزش شیمی',
    },
    {
      key: 'personal',
      label: 'مطالعه',
      icon: 'bookmark-outline',
      accent: theme.colors.goldenAccent,
      onPress: onPersonalPress,
      a11yLabel: 'علاقه‌مندی‌ها، تاریخچه و مقایسه عناصر',
    },
    {
      key: 'tools',
      label: 'ابزارها',
      icon: 'calculator-outline',
      accent: theme.colors.accent,
      onPress: onToolsPress,
      a11yLabel: 'ابزارها و محاسبه‌گر شیمی',
    },
    {
      key: 'creator',
      label: 'سازنده',
      icon: 'code-slash-outline',
      accent: theme.colors.purple,
      onPress: onCreatorPress,
      a11yLabel: 'درباره سازنده برنامه',
    },
  ];

  return (
    <View style={styles.container}>
      {/* Row 1: Brand & Quick Search Trigger */}
      <View style={styles.topRow}>
        <View style={styles.brandCluster}>
          <View
            style={[
              styles.emblemBox,
              {
                backgroundColor: theme.colors.surfaceElevated,
                borderColor: theme.colors.accentBorder,
              },
            ]}
          >
            <Ionicons name="nuclear-outline" size={18} color={theme.colors.accent} />
          </View>

          <View style={styles.titleBlock}>
            <View style={styles.titleLine}>
              <Text
                style={[
                  styles.brandTitle,
                  {
                    color: theme.colors.primaryText,
                    fontFamily: theme.fontFamily.persianBold,
                  },
                ]}
              >
                مارس المنت
              </Text>
              <View
                style={[
                  styles.countPill,
                  {
                    backgroundColor: isFiltered
                      ? theme.colors.accentSoft
                      : theme.colors.surfaceElevated,
                    borderColor: isFiltered
                      ? theme.colors.accentBorder
                      : theme.colors.border,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.countText,
                    {
                      color: isFiltered ? theme.colors.accent : theme.colors.secondaryText,
                      fontFamily: theme.fontFamily.persianSemiBold,
                    },
                  ]}
                >
                  {toPersianDigits(displayCount)} عنصر
                </Text>
              </View>
            </View>
            <Text
              numberOfLines={1}
              style={[
                styles.brandSubtitle,
                {
                  color: theme.colors.mutedText,
                  fontFamily: theme.fontFamily.persianRegular,
                },
              ]}
            >
              جدول تناوبی استاندارد آیوپاک
            </Text>
          </View>
        </View>

        {onSearchPress ? (
          <Pressable
            onPress={onSearchPress}
            hitSlop={theme.interactive.hitSlopSm}
            style={({ pressed }) => [
              styles.searchTriggerBtn,
              {
                backgroundColor: pressed
                  ? theme.colors.surfaceMuted
                  : theme.colors.inputBackground,
                borderColor: pressed
                  ? theme.colors.accent
                  : theme.colors.borderStrong,
              },
              pressed && { transform: [{ scale: theme.interactive.pressedScale }] },
            ]}
            accessibilityRole="button"
            accessibilityLabel="جستجو و فیلتر عناصر"
          >
            <Ionicons name="search-outline" size={16} color={theme.colors.accent} />
            <Text
              style={[
                styles.searchBtnText,
                {
                  color: theme.colors.secondaryText,
                  fontFamily: theme.fontFamily.persianMedium,
                },
              ]}
            >
              جستجو
            </Text>
          </Pressable>
        ) : null}
      </View>

      {/* Row 2: Compact Navigation Bar */}
      <View style={styles.navBar}>
        {navItems.map((item) => {
          if (!item.onPress) return null;
          return (
            <Pressable
              key={item.key}
              onPress={item.onPress}
              style={({ pressed }) => [
                styles.navItem,
                {
                  backgroundColor: pressed
                    ? theme.colors.surfaceElevated
                    : theme.colors.surface,
                  borderColor: pressed ? `${item.accent}60` : theme.colors.border,
                },
                pressed && { transform: [{ scale: theme.interactive.pressedScale }] },
              ]}
              accessibilityRole="button"
              accessibilityLabel={item.a11yLabel}
            >
              <Ionicons name={item.icon} size={15} color={item.accent} />
              <Text
                numberOfLines={1}
                style={[
                  styles.navLabel,
                  {
                    color: theme.colors.primaryText,
                    fontFamily: theme.fontFamily.persianMedium,
                  },
                ]}
              >
                {item.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 6,
    gap: 8,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 10,
  },
  brandCluster: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  emblemBox: {
    width: 36,
    height: 36,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  titleBlock: {
    flex: 1,
  },
  titleLine: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  brandTitle: {
    fontSize: 16,
    lineHeight: 22,
    textAlign: 'right',
  },
  countPill: {
    paddingHorizontal: 7,
    paddingVertical: 1.5,
    borderRadius: 999,
    borderWidth: 1,
  },
  countText: {
    fontSize: 10,
    lineHeight: 14,
  },
  brandSubtitle: {
    fontSize: 10.5,
    lineHeight: 15,
    textAlign: 'right',
  },
  searchTriggerBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    height: 36,
    borderRadius: 10,
    borderWidth: 1,
  },
  searchBtnText: {
    fontSize: 12,
  },
  navBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  navItem: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 36,
    paddingHorizontal: 6,
    borderRadius: 9,
    borderWidth: 1,
    gap: 5,
  },
  navLabel: {
    fontSize: 11,
    textAlign: 'center',
  },
});
