import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  FlatList,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import {
  AppTopBar,
  Card,
  EmptyState,
  ErrorState,
  LoadingState,
  ScreenContainer,
  SearchField,
} from '@/components';
import { ELEMENT_CATEGORIES } from '@/constants/element-categories';
import { SearchResultCard } from '@/features/search';
import { recentSearchesStorage } from '@/services/recentSearchesService';
import {
  filterStateStore,
  searchAndFilterElements,
  SearchFilterState,
  SortOption,
} from '@/services/searchService';
import { useTheme } from '@/theme';
import { toPersianDigits } from '@/utils/rtl';

const POPULAR_SUGGESTIONS = [
  'طلا',
  'آهن',
  'اکسیژن',
  'اورانیوم',
  'Fe',
  'Au',
  '79',
  'هیدروژن',
  'کربن',
  'مس',
  'نقره',
  'پلاتین',
];

const STATE_NAMES: Record<string, string> = {
  solid: 'جامد',
  liquid: 'مایع',
  gas: 'گاز',
};

const METAL_NAMES: Record<string, string> = {
  metal: 'فلز',
  metalloid: 'شبه‌فلز',
  nonmetal: 'نافلز',
};

const SORT_LABELS: Record<SortOption, string> = {
  'atomic-asc': 'عدد اتمی (صعودی)',
  'atomic-desc': 'عدد اتمی (نزولی)',
  'mass-asc': 'جرم اتمی (کم به زیاد)',
  'mass-desc': 'جرم اتمی (زیاد به کم)',
  'name-fa-asc': 'الفبای فارسی',
};

export default function SearchScreen() {
  const router = useRouter();
  const theme = useTheme();

  const [query, setQuery] = useState('');
  const [filters, setFilters] = useState<SearchFilterState>(() =>
    filterStateStore.getFilters()
  );
  const [sort, setSort] = useState<SortOption>(() => filterStateStore.getSort());
  const [recentSearches, setRecentSearches] = useState<string[]>([]);
  const [loadingRecent, setLoadingRecent] = useState(true);
  const [searchError, setSearchError] = useState<string | null>(null);

  useEffect(() => {
    const unsubscribe = filterStateStore.subscribe(() => {
      setFilters(filterStateStore.getFilters());
      setSort(filterStateStore.getSort());
    });
    return unsubscribe;
  }, []);

  useEffect(() => {
    let mounted = true;
    recentSearchesStorage
      .getRecentSearches()
      .then((items) => {
        if (mounted) {
          setRecentSearches(items);
          setLoadingRecent(false);
        }
      })
      .catch(() => {
        if (mounted) setLoadingRecent(false);
      });
    return () => {
      mounted = false;
    };
  }, []);

  const activeFiltersCount = useMemo(() => {
    let count = 0;
    if (filters.category !== 'all') count++;
    if (filters.period !== 'all') count++;
    if (filters.group !== 'all') count++;
    if (filters.block !== 'all') count++;
    if (filters.state !== 'all') count++;
    if (filters.metalType !== 'all') count++;
    if (sort !== 'atomic-asc') count++;
    return count;
  }, [filters, sort]);

  const results = useMemo(() => {
    try {
      setSearchError(null);
      return searchAndFilterElements(query, filters, sort);
    } catch {
      setSearchError('خطایی در جستجوی عناصر رخ داد.');
      return [];
    }
  }, [query, filters, sort]);

  const handleSelectQuery = async (selectedQuery: string) => {
    setQuery(selectedQuery);
    const updated = await recentSearchesStorage.addSearch(selectedQuery);
    setRecentSearches(updated);
  };

  const handleSubmitSearch = async () => {
    if (query.trim()) {
      const updated = await recentSearchesStorage.addSearch(query.trim());
      setRecentSearches(updated);
    }
  };

  const handleClearRecent = async () => {
    await recentSearchesStorage.clearAll();
    setRecentSearches([]);
  };

  const handleRemoveRecentItem = async (item: string) => {
    const updated = await recentSearchesStorage.removeSearch(item);
    setRecentSearches(updated);
  };

  const handleElementPress = async (atomicNumber: number) => {
    if (query.trim()) {
      const updated = await recentSearchesStorage.addSearch(query.trim());
      setRecentSearches(updated);
    }
    router.push({
      pathname: '/element/[id]',
      params: { id: String(atomicNumber) },
    });
  };

  const handleResetFilters = useCallback(() => {
    filterStateStore.reset();
  }, []);

  const activeFilterPills = useMemo(() => {
    const pills: { key: string; label: string; isSort?: boolean; onClear: () => void }[] = [];
    if (filters.category !== 'all') {
      pills.push({
        key: 'category',
        label: `دسته: ${ELEMENT_CATEGORIES[filters.category]?.nameFa || filters.category}`,
        onClear: () => filterStateStore.setFilters({ ...filters, category: 'all' }),
      });
    }
    if (filters.period !== 'all') {
      pills.push({
        key: 'period',
        label: `دوره: ${toPersianDigits(filters.period)}`,
        onClear: () => filterStateStore.setFilters({ ...filters, period: 'all' }),
      });
    }
    if (filters.group !== 'all') {
      pills.push({
        key: 'group',
        label: `گروه: ${toPersianDigits(filters.group)}`,
        onClear: () => filterStateStore.setFilters({ ...filters, group: 'all' }),
      });
    }
    if (filters.block !== 'all') {
      pills.push({
        key: 'block',
        label: `بلوک: ${filters.block}`,
        onClear: () => filterStateStore.setFilters({ ...filters, block: 'all' }),
      });
    }
    if (filters.state !== 'all') {
      pills.push({
        key: 'state',
        label: `حالت: ${STATE_NAMES[filters.state] || filters.state}`,
        onClear: () => filterStateStore.setFilters({ ...filters, state: 'all' }),
      });
    }
    if (filters.metalType !== 'all') {
      pills.push({
        key: 'metalType',
        label: `نوع: ${METAL_NAMES[filters.metalType] || filters.metalType}`,
        onClear: () => filterStateStore.setFilters({ ...filters, metalType: 'all' }),
      });
    }
    if (sort !== 'atomic-asc') {
      pills.push({
        key: 'sort',
        label: `مرتب‌سازی: ${SORT_LABELS[sort]}`,
        isSort: true,
        onClear: () => filterStateStore.setSort('atomic-asc'),
      });
    }
    return pills;
  }, [filters, sort]);

  const renderDiscoveryHeader = () => {
    if (query.trim()) return null;

    return (
      <Card variant="outlined" padding="md" style={styles.discoveryCard}>
        {/* Popular Suggestions */}
        <View style={styles.sectionWrap}>
          <View style={styles.sectionLabelRow}>
            <Ionicons
              name="sparkles-outline"
              size={14}
              color={theme.colors.goldenAccent}
            />
            <Text
              style={[
                theme.typography.caption,
                { color: theme.colors.secondaryText },
              ]}
            >
              پیشنهادهای جستجو
            </Text>
          </View>
          <View style={styles.chipsFlow}>
            {POPULAR_SUGGESTIONS.map((item) => (
              <Pressable
                key={item}
                onPress={() => handleSelectQuery(item)}
                style={({ pressed }) => [
                  styles.suggestionChip,
                  {
                    backgroundColor: pressed
                      ? theme.colors.surfaceElevated
                      : theme.colors.surfaceSubtle,
                    borderColor: theme.colors.border,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.suggestionChipText,
                    {
                      color: theme.colors.primaryText,
                      fontFamily: /^[A-Za-z0-9]+$/.test(item)
                        ? theme.fontFamily.latinScientific
                        : theme.fontFamily.persianMedium,
                    },
                  ]}
                >
                  {item}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>

        {/* Recent Searches */}
        {loadingRecent ? (
          <View style={[styles.recentWrap, { borderTopColor: theme.colors.separator }]}>
            <LoadingState message="در حال بازیابی تاریخچه جستجو..." style={styles.miniLoader} />
          </View>
        ) : recentSearches.length > 0 ? (
          <View style={[styles.recentWrap, { borderTopColor: theme.colors.separator }]}>
            <View style={styles.recentHeaderRow}>
              <View style={styles.sectionLabelRow}>
                <Ionicons
                  name="time-outline"
                  size={14}
                  color={theme.colors.secondaryText}
                />
                <Text
                  style={[
                    theme.typography.caption,
                    { color: theme.colors.secondaryText },
                  ]}
                >
                  جستجوهای اخیر
                </Text>
              </View>
              <Pressable
                onPress={handleClearRecent}
                hitSlop={theme.interactive.hitSlopSm}
              >
                <Text
                  style={[
                    styles.clearHistoryText,
                    {
                      color: theme.colors.semantic.error,
                      fontFamily: theme.fontFamily.persianMedium,
                    },
                  ]}
                >
                  پاک‌کردن
                </Text>
              </Pressable>
            </View>

            <View style={styles.chipsFlow}>
              {recentSearches.map((item) => (
                <View
                  key={item}
                  style={[
                    styles.recentChip,
                    {
                      backgroundColor: theme.colors.surfaceElevated,
                      borderColor: theme.colors.border,
                    },
                  ]}
                >
                  <Pressable
                    style={styles.recentChipBtn}
                    onPress={() => handleSelectQuery(item)}
                  >
                    <Text
                      style={[
                        styles.recentChipText,
                        {
                          color: theme.colors.primaryText,
                          fontFamily: theme.fontFamily.persianRegular,
                        },
                      ]}
                    >
                      {item}
                    </Text>
                  </Pressable>
                  <Pressable
                    onPress={() => handleRemoveRecentItem(item)}
                    style={styles.recentChipRemove}
                    hitSlop={theme.interactive.hitSlopSm}
                    accessibilityRole="button"
                    accessibilityLabel={`حذف ${item}`}
                  >
                    <Ionicons name="close" size={12} color={theme.colors.mutedText} />
                  </Pressable>
                </View>
              ))}
            </View>
          </View>
        ) : null}
      </Card>
    );
  };

  return (
    <ScreenContainer
      scrollable={false}
      withKeyboardAvoidance
      contentContainerStyle={styles.containerPadding}
    >
      {/* Top Bar */}
      <AppTopBar
        title="جستجوی عناصر"
        subtitle="نام، نماد، عدد اتمی یا ویژگی"
        onBack={() => router.back()}
        backLabel="بازگشت"
        rightSlot={
          <Pressable
            onPress={() => router.push('/filter')}
            style={({ pressed }) => [
              styles.filterBtn,
              {
                backgroundColor:
                  activeFiltersCount > 0
                    ? theme.colors.accent
                    : pressed
                    ? theme.colors.surfaceMuted
                    : theme.colors.surfaceElevated,
                borderColor:
                  activeFiltersCount > 0
                    ? theme.colors.accent
                    : theme.colors.border,
              },
            ]}
            accessibilityRole="button"
            accessibilityLabel={`فیلترها، ${activeFiltersCount} فیلتر فعال`}
          >
            <Ionicons
              name="options-outline"
              size={16}
              color={
                activeFiltersCount > 0
                  ? theme.colors.inverseText
                  : theme.colors.accent
              }
            />
            <Text
              style={[
                styles.filterBtnText,
                {
                  color:
                    activeFiltersCount > 0
                      ? theme.colors.inverseText
                      : theme.colors.primaryText,
                  fontFamily: theme.fontFamily.persianSemiBold,
                },
              ]}
            >
              فیلتر
            </Text>
            {activeFiltersCount > 0 ? (
              <View
                style={[
                  styles.filterBadge,
                  { backgroundColor: theme.colors.inverseText },
                ]}
              >
                <Text
                  style={[
                    styles.filterBadgeText,
                    { color: theme.colors.accent },
                  ]}
                >
                  {toPersianDigits(activeFiltersCount)}
                </Text>
              </View>
            ) : null}
          </Pressable>
        }
      />

      {/* Dominant Search Input */}
      <SearchField
        value={query}
        onChangeText={setQuery}
        onSubmit={handleSubmitSearch}
        placeholder="نام فارسی، نماد (Fe, Au)، عدد اتمی یا نام انگلیسی..."
        autoFocus={true}
        style={styles.searchField}
      />

      {/* Active Filter Pills */}
      {activeFilterPills.length > 0 ? (
        <View style={styles.activeFiltersStrip}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.activeFiltersScroll}
          >
            {activeFilterPills.map((pill) => {
              const accent = pill.isSort
                ? theme.colors.goldenAccent
                : theme.colors.accent;
              return (
                <View
                  key={pill.key}
                  style={[
                    styles.activePill,
                    {
                      backgroundColor: `${accent}1A`,
                      borderColor: `${accent}55`,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.activePillText,
                      {
                        color: theme.colors.primaryText,
                        fontFamily: theme.fontFamily.persianMedium,
                      },
                    ]}
                  >
                    {pill.label}
                  </Text>
                  <Pressable
                    onPress={pill.onClear}
                    hitSlop={theme.interactive.hitSlopSm}
                    accessibilityRole="button"
                    accessibilityLabel={`حذف ${pill.label}`}
                  >
                    <Ionicons name="close-circle" size={14} color={accent} />
                  </Pressable>
                </View>
              );
            })}

            <Pressable
              onPress={handleResetFilters}
              style={styles.clearAllFiltersBtn}
              hitSlop={theme.interactive.hitSlopSm}
            >
              <Text
                style={[
                  styles.clearAllFiltersText,
                  {
                    color: theme.colors.semantic.error,
                    fontFamily: theme.fontFamily.persianSemiBold,
                  },
                ]}
              >
                حذف همه
              </Text>
            </Pressable>
          </ScrollView>
        </View>
      ) : null}

      {/* Result Count Bar */}
      <View style={styles.resultsCounterRow}>
        <Text
          style={[
            theme.typography.caption,
            { color: theme.colors.secondaryText },
          ]}
        >
          {results.length > 0
            ? `${toPersianDigits(results.length)} عنصر منطبق`
            : 'نتیجه‌ای یافت نشد'}
        </Text>
        {query.trim() ? (
          <Pressable onPress={() => setQuery('')} hitSlop={theme.interactive.hitSlopSm}>
            <Text
              style={[
                theme.typography.caption,
                { color: theme.colors.accent },
              ]}
            >
              نمایش همه
            </Text>
          </Pressable>
        ) : null}
      </View>

      {/* Error State or Results List */}
      {searchError ? (
        <ErrorState
          title="خطا در جستجو"
          message={searchError}
          onRetry={() => setQuery('')}
          retryTitle="پاک‌سازی جستجو"
        />
      ) : (
        <FlatList
          data={results}
          keyExtractor={(item) => String(item.element.identity.atomicNumber)}
          ListHeaderComponent={renderDiscoveryHeader}
          renderItem={({ item }) => (
            <SearchResultCard
              item={item}
              onPress={() =>
                handleElementPress(item.element.identity.atomicNumber)
              }
            />
          )}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
          initialNumToRender={16}
          maxToRenderPerBatch={16}
          ListEmptyComponent={
            <EmptyState
              title="عنصری یافت نشد"
              message="هیچ عنصری با عبارت جستجو یا فیلترهای انتخابی مطابقت ندارد."
              actionTitle={
                activeFiltersCount > 0 ? 'بازنشانی فیلترها' : undefined
              }
              onAction={
                activeFiltersCount > 0 ? handleResetFilters : undefined
              }
            />
          }
        />
      )}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  containerPadding: {
    padding: 16,
    paddingBottom: 0,
  },
  filterBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    height: 36,
    borderRadius: 10,
    borderWidth: 1,
    gap: 5,
  },
  filterBtnText: {
    fontSize: 12,
  },
  filterBadge: {
    paddingHorizontal: 5,
    paddingVertical: 1,
    borderRadius: 999,
    minWidth: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  filterBadgeText: {
    fontSize: 9.5,
    fontWeight: '700',
  },
  searchField: {
    marginBottom: 10,
  },
  activeFiltersStrip: {
    marginBottom: 8,
  },
  activeFiltersScroll: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 2,
  },
  activePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 8,
    borderWidth: 1,
  },
  activePillText: {
    fontSize: 11,
  },
  clearAllFiltersBtn: {
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  clearAllFiltersText: {
    fontSize: 11,
  },
  resultsCounterRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 2,
    marginBottom: 6,
  },
  discoveryCard: {
    marginBottom: 10,
    gap: 10,
  },
  sectionWrap: {
    gap: 8,
  },
  sectionLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  chipsFlow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  suggestionChip: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
    borderWidth: 1,
  },
  suggestionChipText: {
    fontSize: 11.5,
  },
  recentWrap: {
    borderTopWidth: 1,
    paddingTop: 10,
    gap: 8,
  },
  recentHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  clearHistoryText: {
    fontSize: 11,
  },
  recentChip: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 8,
    borderWidth: 1,
    paddingEnd: 4,
  },
  recentChipBtn: {
    paddingHorizontal: 9,
    paddingVertical: 5,
  },
  recentChipText: {
    fontSize: 11.5,
  },
  recentChipRemove: {
    padding: 4,
  },
  miniLoader: {
    padding: 8,
  },
  listContent: {
    paddingBottom: 28,
  },
});
