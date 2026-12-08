import React, { useMemo, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { AppTopBar, Button, Chip, ScreenContainer } from '@/components';
import { ELEMENT_CATEGORIES } from '@/constants/element-categories';
import {
  filterStateStore,
  INITIAL_FILTERS,
  MetalClassification,
  searchAndFilterElements,
  SearchFilterState,
  SortOption,
} from '@/services/searchService';
import { useTheme } from '@/theme';
import { ElementBlock, ElementCategory, StandardState } from '@/types/element';
import { toPersianDigits } from '@/utils/rtl';

const SORT_OPTIONS: {
  id: SortOption;
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
}[] = [
  { id: 'atomic-asc', label: 'شماره اتمی (صعودی)', icon: 'arrow-up-outline' },
  { id: 'atomic-desc', label: 'شماره اتمی (نزولی)', icon: 'arrow-down-outline' },
  { id: 'mass-asc', label: 'جرم اتمی (کم به زیاد)', icon: 'scale-outline' },
  { id: 'mass-desc', label: 'جرم اتمی (زیاد به کم)', icon: 'scale-outline' },
  { id: 'name-fa-asc', label: 'الفبای فارسی (الف تا ی)', icon: 'text-outline' },
];

const PERIODS = [1, 2, 3, 4, 5, 6, 7];
const GROUPS = Array.from({ length: 18 }, (_, i) => i + 1);
const BLOCKS: ElementBlock[] = ['s', 'p', 'd', 'f'];

const STATES: { id: StandardState; label: string }[] = [
  { id: 'solid', label: 'جامد' },
  { id: 'liquid', label: 'مایع' },
  { id: 'gas', label: 'گاز' },
];

const METAL_TYPES: { id: MetalClassification; label: string }[] = [
  { id: 'metal', label: 'فلزها' },
  { id: 'metalloid', label: 'شبه‌فلزها' },
  { id: 'nonmetal', label: 'نافلزها' },
];

export default function FilterScreen() {
  const router = useRouter();
  const theme = useTheme();

  const [draftFilters, setDraftFilters] = useState<SearchFilterState>(() =>
    filterStateStore.getFilters()
  );
  const [draftSort, setDraftSort] = useState<SortOption>(() =>
    filterStateStore.getSort()
  );

  const activeCount = useMemo(() => {
    let count = 0;
    if (draftFilters.category !== 'all') count++;
    if (draftFilters.period !== 'all') count++;
    if (draftFilters.group !== 'all') count++;
    if (draftFilters.block !== 'all') count++;
    if (draftFilters.state !== 'all') count++;
    if (draftFilters.metalType !== 'all') count++;
    if (draftSort !== 'atomic-asc') count++;
    return count;
  }, [draftFilters, draftSort]);

  const matchedCount = useMemo(() => {
    return searchAndFilterElements('', draftFilters, draftSort).length;
  }, [draftFilters, draftSort]);

  const handleApply = () => {
    filterStateStore.setFilters(draftFilters);
    filterStateStore.setSort(draftSort);
    router.back();
  };

  const handleReset = () => {
    setDraftFilters({ ...INITIAL_FILTERS });
    setDraftSort('atomic-asc');
  };

  const renderSectionTitle = (
    title: string,
    icon: keyof typeof Ionicons.glyphMap,
    color: string = theme.colors.accent
  ) => (
    <View style={styles.sectionHeaderRow}>
      <Ionicons name={icon} size={15} color={color} />
      <Text
        style={[
          theme.typography.titleMedium,
          styles.sectionTitle,
          { color: theme.colors.primaryText },
        ]}
      >
        {title}
      </Text>
    </View>
  );

  return (
    <ScreenContainer scrollable={false} contentContainerStyle={styles.container}>
      <AppTopBar
        title="فیلتر و مرتب‌سازی"
        subtitle={
          activeCount > 0
            ? `${toPersianDigits(activeCount)} فیلتر فعال`
            : 'نمایش تمام عناصر'
        }
        onBack={() => router.back()}
        backLabel="بستن"
        backIcon="close-outline"
        style={styles.topBar}
        rightSlot={
          activeCount > 0 ? (
            <Pressable
              onPress={handleReset}
              hitSlop={theme.interactive.hitSlopSm}
              style={styles.resetBtn}
            >
              <Text
                style={[
                  theme.typography.caption,
                  {
                    color: theme.colors.semantic.error,
                    fontFamily: theme.fontFamily.persianSemiBold,
                  },
                ]}
              >
                حذف همه
              </Text>
            </Pressable>
          ) : undefined
        }
      />

      <ScrollView
        style={styles.scrollBody}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* 1. Sort Selection */}
        <View style={styles.sectionBlock}>
          {renderSectionTitle('ترتیب نمایش نتایج', 'swap-vertical-outline')}
          <View
            style={[
              styles.listCard,
              {
                backgroundColor: theme.colors.surface,
                borderColor: theme.colors.border,
              },
            ]}
          >
            {SORT_OPTIONS.map((opt, idx) => {
              const active = draftSort === opt.id;
              return (
                <Pressable
                  key={opt.id}
                  onPress={() => setDraftSort(opt.id)}
                  style={({ pressed }) => [
                    styles.sortRow,
                    idx < SORT_OPTIONS.length - 1 && {
                      borderBottomColor: theme.colors.separator,
                      borderBottomWidth: 1,
                    },
                    active && { backgroundColor: theme.colors.accentSoft },
                    pressed && !active && { backgroundColor: theme.colors.surfaceElevated },
                  ]}
                  accessibilityRole="radio"
                  accessibilityState={{ selected: active }}
                >
                  <View style={styles.sortRowStart}>
                    <Ionicons
                      name={opt.icon}
                      size={15}
                      color={active ? theme.colors.accent : theme.colors.mutedText}
                    />
                    <Text
                      style={[
                        theme.typography.bodyMedium,
                        {
                          color: active
                            ? theme.colors.primaryText
                            : theme.colors.secondaryText,
                          fontFamily: active
                            ? theme.fontFamily.persianBold
                            : theme.fontFamily.persianRegular,
                        },
                      ]}
                    >
                      {opt.label}
                    </Text>
                  </View>
                  <Ionicons
                    name={active ? 'radio-button-on' : 'radio-button-off'}
                    size={18}
                    color={active ? theme.colors.accent : theme.colors.mutedText}
                  />
                </Pressable>
              );
            })}
          </View>
        </View>

        {/* 2. Metal Type Segmented Control */}
        <View style={styles.sectionBlock}>
          {renderSectionTitle('نوع فلزی', 'shapes-outline', theme.colors.oceanBlue)}
          <View
            style={[
              styles.segmentedBar,
              {
                backgroundColor: theme.colors.surfaceSubtle,
                borderColor: theme.colors.border,
              },
            ]}
          >
            {[
              { id: 'all' as const, label: 'همه' },
              ...METAL_TYPES,
            ].map((item) => {
              const active = draftFilters.metalType === item.id;
              return (
                <Pressable
                  key={item.id}
                  onPress={() =>
                    setDraftFilters({ ...draftFilters, metalType: item.id })
                  }
                  style={[
                    styles.segmentBtn,
                    active && {
                      backgroundColor: theme.colors.surfaceElevated,
                      borderColor: theme.colors.accentBorder,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.segmentText,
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
                    {item.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        {/* 3. Standard State Segmented Control */}
        <View style={styles.sectionBlock}>
          {renderSectionTitle('حالت در شرایط استاندارد (STP)', 'water-outline', theme.colors.purple)}
          <View
            style={[
              styles.segmentedBar,
              {
                backgroundColor: theme.colors.surfaceSubtle,
                borderColor: theme.colors.border,
              },
            ]}
          >
            {[
              { id: 'all' as const, label: 'همه' },
              ...STATES,
            ].map((item) => {
              const active = draftFilters.state === item.id;
              return (
                <Pressable
                  key={item.id}
                  onPress={() =>
                    setDraftFilters({ ...draftFilters, state: item.id })
                  }
                  style={[
                    styles.segmentBtn,
                    active && {
                      backgroundColor: theme.colors.surfaceElevated,
                      borderColor: theme.colors.accentBorder,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.segmentText,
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
                    {item.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        {/* 4. Electron Block Segmented Control */}
        <View style={styles.sectionBlock}>
          {renderSectionTitle('بلوک الکترونی', 'grid-outline', theme.colors.goldenAccent)}
          <View
            style={[
              styles.segmentedBar,
              {
                backgroundColor: theme.colors.surfaceSubtle,
                borderColor: theme.colors.border,
              },
            ]}
          >
            <Pressable
              onPress={() => setDraftFilters({ ...draftFilters, block: 'all' })}
              style={[
                styles.segmentBtn,
                draftFilters.block === 'all' && {
                  backgroundColor: theme.colors.surfaceElevated,
                  borderColor: theme.colors.accentBorder,
                },
              ]}
            >
              <Text
                style={[
                  styles.segmentText,
                  {
                    color:
                      draftFilters.block === 'all'
                        ? theme.colors.accent
                        : theme.colors.secondaryText,
                    fontFamily:
                      draftFilters.block === 'all'
                        ? theme.fontFamily.persianBold
                        : theme.fontFamily.persianMedium,
                  },
                ]}
              >
                همه
              </Text>
            </Pressable>
            {BLOCKS.map((blk) => {
              const active = draftFilters.block === blk;
              return (
                <Pressable
                  key={blk}
                  onPress={() =>
                    setDraftFilters({
                      ...draftFilters,
                      block: active ? 'all' : blk,
                    })
                  }
                  style={[
                    styles.segmentBtn,
                    active && {
                      backgroundColor: theme.colors.surfaceElevated,
                      borderColor: theme.colors.accentBorder,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.segmentText,
                      {
                        color: active
                          ? theme.colors.accent
                          : theme.colors.secondaryText,
                        fontFamily: theme.fontFamily.latinScientific,
                        fontWeight: active ? '700' : '600',
                      },
                    ]}
                  >
                    {blk}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        {/* 5. Period Selector Strip (1..7) */}
        <View style={styles.sectionBlock}>
          <View style={styles.sectionHeaderSpread}>
            {renderSectionTitle('دوره جدول (۱ تا ۷)', 'reorder-four-outline', theme.colors.coral)}
            {draftFilters.period !== 'all' ? (
              <Pressable
                onPress={() =>
                  setDraftFilters({ ...draftFilters, period: 'all' })
                }
              >
                <Text
                  style={[
                    theme.typography.caption,
                    { color: theme.colors.accent },
                  ]}
                >
                  همه دوره‌ها
                </Text>
              </Pressable>
            ) : null}
          </View>

          <View style={styles.periodStrip}>
            {PERIODS.map((p) => {
              const active = draftFilters.period === p;
              return (
                <Pressable
                  key={p}
                  onPress={() =>
                    setDraftFilters({
                      ...draftFilters,
                      period: active ? 'all' : p,
                    })
                  }
                  style={[
                    styles.numCell,
                    {
                      backgroundColor: active
                        ? theme.colors.accentSoft
                        : theme.colors.surface,
                      borderColor: active
                        ? theme.colors.accent
                        : theme.colors.border,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.numCellText,
                      {
                        color: active
                          ? theme.colors.accent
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

        {/* 6. Group Selector Grid (1..18) */}
        <View style={styles.sectionBlock}>
          <View style={styles.sectionHeaderSpread}>
            {renderSectionTitle('گروه شیمیایی (۱ تا ۱۸)', 'apps-outline')}
            {draftFilters.group !== 'all' ? (
              <Pressable
                onPress={() =>
                  setDraftFilters({ ...draftFilters, group: 'all' })
                }
              >
                <Text
                  style={[
                    theme.typography.caption,
                    { color: theme.colors.accent },
                  ]}
                >
                  همه گروه‌ها
                </Text>
              </Pressable>
            ) : null}
          </View>

          <View style={styles.groupGrid}>
            {GROUPS.map((g) => {
              const active = draftFilters.group === g;
              return (
                <Pressable
                  key={g}
                  onPress={() =>
                    setDraftFilters({
                      ...draftFilters,
                      group: active ? 'all' : g,
                    })
                  }
                  style={[
                    styles.groupCell,
                    {
                      backgroundColor: active
                        ? theme.colors.accentSoft
                        : theme.colors.surface,
                      borderColor: active
                        ? theme.colors.accent
                        : theme.colors.border,
                    },
                  ]}
                >
                  <Text
                    style={[
                      theme.typography.atomicNumber,
                      {
                        fontSize: 12,
                        color: active
                          ? theme.colors.accent
                          : theme.colors.primaryText,
                      },
                    ]}
                  >
                    {g}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        {/* 7. Chemical Family Categories */}
        <View style={styles.sectionBlock}>
          {renderSectionTitle(
            'خانواده‌های شیمیایی',
            'color-palette-outline',
            theme.colors.oceanBlue
          )}
          <View style={styles.chipsWrap}>
            <Chip
              label="همه خانواده‌ها"
              selected={draftFilters.category === 'all'}
              onPress={() =>
                setDraftFilters({ ...draftFilters, category: 'all' })
              }
            />
            {Object.entries(ELEMENT_CATEGORIES).map(([catKey, cat]) => (
              <Chip
                key={catKey}
                label={cat.nameFa}
                color={cat.color}
                selected={draftFilters.category === catKey}
                onPress={() =>
                  setDraftFilters({
                    ...draftFilters,
                    category:
                      draftFilters.category === catKey
                        ? 'all'
                        : (catKey as ElementCategory),
                  })
                }
              />
            ))}
          </View>
        </View>
      </ScrollView>

      {/* Bottom Apply Footer */}
      <View
        style={[
          styles.footerBar,
          {
            backgroundColor: theme.colors.surface,
            borderTopColor: theme.colors.border,
          },
        ]}
      >
        <Button
          title={`مشاهده ${toPersianDigits(matchedCount)} عنصر`}
          variant="primary"
          size="lg"
          onPress={handleApply}
          icon={
            <Ionicons
              name="checkmark-circle-outline"
              size={18}
              color={theme.colors.inverseText}
            />
          }
          accessibilityLabel={`مشاهده ${matchedCount} عنصر مطابق`}
        />
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 0,
  },
  topBar: {
    paddingHorizontal: 16,
    paddingTop: 8,
    marginBottom: 0,
  },
  resetBtn: {
    paddingHorizontal: 6,
    paddingVertical: 4,
  },
  scrollBody: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 28,
    gap: 18,
  },
  sectionBlock: {
    gap: 10,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },
  sectionHeaderSpread: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sectionTitle: {
    fontSize: 13.5,
  },
  listCard: {
    borderRadius: 12,
    borderWidth: 1,
    overflow: 'hidden',
  },
  sortRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  sortRowStart: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  segmentedBar: {
    flexDirection: 'row',
    padding: 4,
    borderRadius: 12,
    borderWidth: 1,
    gap: 4,
  },
  segmentBtn: {
    flex: 1,
    minHeight: 38,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'transparent',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 6,
  },
  segmentText: {
    fontSize: 11.5,
    textAlign: 'center',
  },
  periodStrip: {
    flexDirection: 'row',
    gap: 6,
    direction: 'ltr',
  },
  numCell: {
    flex: 1,
    height: 40,
    borderRadius: 9,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  numCellText: {
    fontSize: 13,
  },
  groupGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    direction: 'ltr',
  },
  groupCell: {
    width: '15.2%',
    flexGrow: 1,
    minWidth: 44,
    height: 38,
    borderRadius: 8,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chipsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  footerBar: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderTopWidth: 1,
  },
});
