import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect, useRouter } from 'expo-router';
import React, { useCallback, useMemo, useRef, useState } from 'react';
import {
  Alert,
  FlatList,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import {
  AppTopBar,
  Button,
  Card,
  Chip,
  EmptyState,
  ErrorState,
  LoadingState,
  ScreenContainer,
} from '@/components';
import { CATEGORY_COLOR_MAP } from '@/constants/colors';
import { ELEMENT_CATEGORIES } from '@/constants/element-categories';
import { ComparisonTable, ElementPickerModal } from '@/features/personal';
import { SearchResultCard } from '@/features/search/SearchResultCard';
import { elementRepository } from '@/services/elementService';
import { favoritesStorage } from '@/services/favoritesService';
import { historyStorage } from '@/services/historyService';
import {
  AchievementBadge,
  INITIAL_ACHIEVEMENTS,
  LearningProgress,
  learningProgressStorage,
} from '@/services/learningStorageService';
import { useTheme } from '@/theme';
import { ChemicalElement, ElementCategory } from '@/types/element';
import { ltrStyle, toPersianDigits } from '@/utils/rtl';

type StudyTab = 'favorites' | 'history' | 'compare' | 'progress';

const SUGGESTED_COMPARE_ATOMIC_NUMBERS = [1, 6, 8, 26, 79, 92]; // H, C, O, Fe, Au, U

const ACHIEVEMENT_ICON_MAP: Record<string, keyof typeof Ionicons.glyphMap> = {
  'first-quiz': 'flame-outline',
  'streak-3': 'sparkles-outline',
  'quiz-master-10': 'trophy-outline',
  'accuracy-90': 'ribbon-outline',
  'flashcards-20': 'albums-outline',
};

const EMPTY_PROGRESS: LearningProgress = {
  totalQuizzes: 0,
  totalQuestionsAnswered: 0,
  correctAnswers: 0,
  currentStreakDays: 0,
  lastStudyDate: '',
  flashcardsReviewed: 0,
  knownCards: [],
  achievements: INITIAL_ACHIEVEMENTS,
};

function getAchievementIcon(
  badge: AchievementBadge
): keyof typeof Ionicons.glyphMap {
  return ACHIEVEMENT_ICON_MAP[badge.id] ?? 'medal-outline';
}

export default function PersonalStudyScreen() {
  const router = useRouter();
  const theme = useTheme();

  const [activeTab, setActiveTab] = useState<StudyTab>('favorites');
  const [favoriteIds, setFavoriteIds] = useState<number[]>([]);
  const [historyIds, setHistoryIds] = useState<number[]>([]);
  const [learningProgress, setLearningProgress] =
    useState<LearningProgress>(EMPTY_PROGRESS);
  const [selectedFamily, setSelectedFamily] = useState<ElementCategory | 'all'>(
    'all'
  );
  const [compareIds, setCompareIds] = useState<number[]>([1, 6, 8]);
  const [isPickerVisible, setIsPickerVisible] = useState(false);

  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const hasLoadedOnceRef = useRef(false);

  const loadData = useCallback(async (forceSpinner = false) => {
    if (!hasLoadedOnceRef.current || forceSpinner) {
      setIsLoading(true);
    }
    setLoadError(null);

    try {
      const [favs, hists, progress] = await Promise.all([
        favoritesStorage.getFavorites(),
        historyStorage.getHistory(),
        learningProgressStorage.getProgress(),
      ]);
      setFavoriteIds(favs);
      setHistoryIds(hists);
      setLearningProgress(progress);
      hasLoadedOnceRef.current = true;
    } catch {
      setLoadError('دریافت اطلاعات مطالعه با خطا مواجه شد.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadData(false);
    }, [loadData])
  );

  const navigateToElement = (atomicNumber: number) => {
    router.push({
      pathname: '/element/[id]',
      params: { id: String(atomicNumber) },
    });
  };

  const favoriteElements = useMemo(() => {
    let list = favoriteIds
      .map((id) => elementRepository.getByAtomicNumber(id))
      .filter((el): el is ChemicalElement => el !== null);

    if (selectedFamily !== 'all') {
      list = list.filter((el) => el.classification.category === selectedFamily);
    }
    return list;
  }, [favoriteIds, selectedFamily]);

  const historyElements = useMemo(() => {
    return historyIds
      .map((id) => elementRepository.getByAtomicNumber(id))
      .filter((el): el is ChemicalElement => el !== null);
  }, [historyIds]);

  const comparedElements = useMemo(() => {
    return compareIds
      .map((id) => elementRepository.getByAtomicNumber(id))
      .filter((el): el is ChemicalElement => el !== null);
  }, [compareIds]);

  const familyCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    favoriteIds.forEach((id) => {
      const el = elementRepository.getByAtomicNumber(id);
      if (el) {
        counts[el.classification.category] =
          (counts[el.classification.category] || 0) + 1;
      }
    });
    return counts;
  }, [favoriteIds]);

  const accuracyPercent = useMemo(() => {
    if (learningProgress.totalQuestionsAnswered <= 0) return 0;
    return Math.round(
      (learningProgress.correctAnswers /
        learningProgress.totalQuestionsAnswered) *
        100
    );
  }, [
    learningProgress.correctAnswers,
    learningProgress.totalQuestionsAnswered,
  ]);

  const unlockedAchievementsCount = useMemo(
    () =>
      learningProgress.achievements.filter((a) => a.unlockedAt !== null).length,
    [learningProgress.achievements]
  );

  const masteryPercent = Math.min(
    100,
    Math.round((learningProgress.knownCards.length / 118) * 100)
  );

  const handleClearHistory = () => {
    Alert.alert(
      'پاک‌کردن تاریخچه',
      'آیا از پاک کردن کامل تاریخچه مشاهده اطمینان دارید؟',
      [
        { text: 'انصراف', style: 'cancel' },
        {
          text: 'پاک کردن',
          style: 'destructive',
          onPress: async () => {
            await historyStorage.clearHistory();
            setHistoryIds([]);
          },
        },
      ]
    );
  };

  const handleRemoveCompareElement = (atomicNumber: number) => {
    if (compareIds.length <= 1) {
      Alert.alert('حداقل عناصر', 'حداقل یک عنصر برای مقایسه باقی بماند.');
      return;
    }
    setCompareIds((prev) => prev.filter((id) => id !== atomicNumber));
  };

  const handleAddCompareElement = (atomicNumber: number) => {
    if (compareIds.includes(atomicNumber)) return;
    if (compareIds.length >= 3) {
      Alert.alert(
        'ظرفیت مقایسه',
        'حداکثر می‌توانید ۳ عنصر را همزمان مقایسه کنید.'
      );
      return;
    }
    setCompareIds((prev) => [...prev, atomicNumber]);
    setIsPickerVisible(false);
  };

  const openPickerForCompare = () => {
    if (compareIds.length >= 3) {
      Alert.alert(
        'ظرفیت مقایسه تکمیل است',
        'ابتدا یکی از ۳ عنصر فعلی را حذف کنید تا جایگاه خالی شود.'
      );
      return;
    }
    setIsPickerVisible(true);
  };

  const tabs: Array<{
    id: StudyTab;
    label: string;
    icon: keyof typeof Ionicons.glyphMap;
  }> = [
    {
      id: 'favorites',
      label: `نشان‌ها (${toPersianDigits(favoriteIds.length)})`,
      icon: 'heart-outline',
    },
    {
      id: 'history',
      label: `تاریخچه (${toPersianDigits(historyIds.length)})`,
      icon: 'time-outline',
    },
    {
      id: 'compare',
      label: `مقایسه (${toPersianDigits(compareIds.length)})`,
      icon: 'git-compare-outline',
    },
    {
      id: 'progress',
      label: 'دستاوردها',
      icon: 'trophy-outline',
    },
  ];

  const isScrollableTab = activeTab === 'compare' || activeTab === 'progress';

  return (
    <ScreenContainer scrollable={!isLoading && !loadError && isScrollableTab}>
      <AppTopBar
        title="میز شخصی مطالعه"
        subtitle="نشان‌شده‌ها، تاریخچه، مقایسه علمی و دستاوردها"
        onBack={() => router.replace('/')}
        backLabel="جدول"
      />

      {isLoading ? (
        <LoadingState message="در حال بارگذاری فضای مطالعه شخصی..." />
      ) : loadError ? (
        <ErrorState message={loadError} onRetry={() => loadData(true)} />
      ) : (
        <>
          {/* Segmented Navigation Bar */}
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={styles.tabsScroll}
            contentContainerStyle={styles.tabsRow}
          >
            {tabs.map((tab) => {
              const active = activeTab === tab.id;
              return (
                <Pressable
                  key={tab.id}
                  onPress={() => setActiveTab(tab.id)}
                  accessibilityRole="tab"
                  accessibilityState={{ selected: active }}
                  style={({ pressed }) => [
                    styles.tabBtn,
                    {
                      backgroundColor: active
                        ? theme.colors.accent
                        : theme.colors.surface,
                      borderColor: active
                        ? theme.colors.accent
                        : theme.colors.border,
                    },
                    pressed && { opacity: 0.85 },
                  ]}
                >
                  <Ionicons
                    name={tab.icon}
                    size={15}
                    color={
                      active
                        ? theme.colors.inverseText
                        : theme.colors.secondaryText
                    }
                  />
                  <Text
                    style={[
                      styles.tabBtnText,
                      {
                        color: active
                          ? theme.colors.inverseText
                          : theme.colors.primaryText,
                        fontFamily: active
                          ? theme.fontFamily.persianBold
                          : theme.fontFamily.persianSemiBold,
                      },
                    ]}
                    numberOfLines={1}
                  >
                    {tab.label}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>

          {/* TAB 1: Favorites */}
          {activeTab === 'favorites' && (
            <View style={styles.tabContent}>
              {favoriteIds.length > 0 && (
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  style={styles.filterScrollContainer}
                  contentContainerStyle={styles.familyFilterScroll}
                >
                  <Chip
                    label="همه"
                    count={favoriteIds.length}
                    selected={selectedFamily === 'all'}
                    onPress={() => setSelectedFamily('all')}
                    size="sm"
                  />

                  {Object.entries(ELEMENT_CATEGORIES).map(([catKey, meta]) => {
                    const count = familyCounts[catKey] || 0;
                    if (count === 0) return null;
                    const cat = catKey as ElementCategory;
                    const catColor =
                      CATEGORY_COLOR_MAP[cat] || theme.colors.accent;
                    return (
                      <Chip
                        key={catKey}
                        label={meta.nameFa}
                        count={count}
                        color={catColor}
                        selected={selectedFamily === cat}
                        onPress={() => setSelectedFamily(cat)}
                        size="sm"
                      />
                    );
                  })}
                </ScrollView>
              )}

              <FlatList
                data={favoriteElements}
                keyExtractor={(item) => String(item.identity.atomicNumber)}
                renderItem={({ item }) => (
                  <SearchResultCard
                    item={{ element: item, matchedBy: 'nameFa' }}
                    onPress={() =>
                      navigateToElement(item.identity.atomicNumber)
                    }
                  />
                )}
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.listContent}
                ListEmptyComponent={
                  <EmptyState
                    iconName="heart-outline"
                    title={
                      favoriteIds.length > 0
                        ? 'عنصری در این خانواده نیست'
                        : 'علاقه‌مندی ثبت نشده است'
                    }
                    message={
                      favoriteIds.length > 0
                        ? 'فیلتر دسته را تغییر دهید تا سایر عناصر نشان‌شده نمایش داده شوند.'
                        : 'برای ذخیره عناصر در این بخش، در صفحه جزئیات هر عنصر روی آیکون قلب ضربه بزنید.'
                    }
                    actionTitle={
                      favoriteIds.length > 0 ? 'نمایش همه' : 'مشاهده جدول تناوبی'
                    }
                    onAction={
                      favoriteIds.length > 0
                        ? () => setSelectedFamily('all')
                        : () => router.replace('/')
                    }
                  />
                }
              />
            </View>
          )}

          {/* TAB 2: Recently Viewed History */}
          {activeTab === 'history' && (
            <View style={styles.tabContent}>
              {historyIds.length > 0 && (
                <View style={styles.historyHeaderRow}>
                  <View style={styles.historyCountBadge}>
                    <Ionicons
                      name="time-outline"
                      size={14}
                      color={theme.colors.accent}
                    />
                    <Text
                      style={[
                        theme.typography.caption,
                        { color: theme.colors.secondaryText },
                      ]}
                    >
                      {toPersianDigits(historyIds.length)} عنصر اخیراً
                      مشاهده‌شده
                    </Text>
                  </View>

                  <Pressable
                    onPress={handleClearHistory}
                    accessibilityRole="button"
                    accessibilityLabel="پاک کردن تاریخچه"
                    style={({ pressed }) => [
                      styles.clearBtn,
                      {
                        backgroundColor: theme.colors.semantic.errorSoft,
                        borderColor: `${theme.colors.semantic.error}55`,
                      },
                      pressed && { opacity: 0.78 },
                    ]}
                  >
                    <Ionicons
                      name="trash-outline"
                      size={14}
                      color={theme.colors.semantic.error}
                    />
                    <Text
                      style={[
                        theme.typography.caption,
                        {
                          color: theme.colors.semantic.error,
                          fontFamily: theme.fontFamily.persianBold,
                        },
                      ]}
                    >
                      پاک‌کردن تاریخچه
                    </Text>
                  </Pressable>
                </View>
              )}

              <FlatList
                data={historyElements}
                keyExtractor={(item) => String(item.identity.atomicNumber)}
                renderItem={({ item }) => (
                  <SearchResultCard
                    item={{ element: item, matchedBy: 'other' }}
                    onPress={() =>
                      navigateToElement(item.identity.atomicNumber)
                    }
                  />
                )}
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.listContent}
                ListEmptyComponent={
                  <EmptyState
                    iconName="time-outline"
                    title="تاریخچه‌ای ثبت نشده است"
                    message="عناصری که در جدول تناوبی و جستجو مشاهده می‌کنید به‌صورت خودکار در این بخش ذخیره می‌شوند."
                    actionTitle="مشاهده جدول تناوبی"
                    onAction={() => router.replace('/')}
                  />
                }
              />
            </View>
          )}

          {/* TAB 3: Element Comparison */}
          {activeTab === 'compare' && (
            <View style={styles.compareContainer}>
              <Card variant="elevated" padding="lg" style={styles.compareCard}>
                <View style={styles.instructionHeader}>
                  <View style={styles.instructionTitleWrap}>
                    <Ionicons
                      name="git-compare"
                      size={18}
                      color={theme.colors.accent}
                    />
                    <Text
                      style={[
                        theme.typography.titleMedium,
                        { color: theme.colors.primaryText },
                      ]}
                    >
                      مقایسه همزمان (حداکثر ۳ عنصر)
                    </Text>
                  </View>

                  <Pressable
                    onPress={openPickerForCompare}
                    accessibilityRole="button"
                    accessibilityLabel="افزودن عنصر از جدول"
                    style={({ pressed }) => [
                      styles.pickerTriggerBtn,
                      {
                        backgroundColor:
                          compareIds.length < 3
                            ? theme.colors.accentSoft
                            : theme.colors.surfaceSubtle,
                        borderColor:
                          compareIds.length < 3
                            ? theme.colors.accentBorder
                            : theme.colors.border,
                      },
                      pressed && { opacity: 0.8 },
                    ]}
                  >
                    <Ionicons
                      name="add-outline"
                      size={15}
                      color={
                        compareIds.length < 3
                          ? theme.colors.accent
                          : theme.colors.mutedText
                      }
                    />
                    <Text
                      style={[
                        theme.typography.caption,
                        {
                          color:
                            compareIds.length < 3
                              ? theme.colors.accent
                              : theme.colors.mutedText,
                          fontFamily: theme.fontFamily.persianBold,
                        },
                      ]}
                    >
                      انتخاب از ۱۱۸ عنصر
                    </Text>
                  </Pressable>
                </View>

                <Text
                  style={[
                    theme.typography.bodySmall,
                    {
                      color: theme.colors.secondaryText,
                      textAlign: 'right',
                    },
                  ]}
                >
                  خواص فیزیکی، ترمودینامیکی و آرایش الکترونی عناصر منتخب را
                  هم‌تراز مقایسه کنید.
                </Text>

                {/* Slots */}
                <View style={styles.slotsRow}>
                  {comparedElements.map((el) => {
                    const catColor =
                      CATEGORY_COLOR_MAP[el.classification.category] ||
                      theme.colors.accent;
                    return (
                      <View
                        key={`slot-${el.identity.atomicNumber}`}
                        style={[
                          styles.slotCard,
                          {
                            backgroundColor: theme.colors.surfaceSubtle,
                            borderColor: `${catColor}66`,
                          },
                        ]}
                      >
                        <View
                          style={[
                            styles.slotSymbolBox,
                            {
                              backgroundColor: `${catColor}18`,
                              borderColor: `${catColor}88`,
                            },
                          ]}
                        >
                          <Text
                            style={[
                              styles.slotSymbolText,
                              ltrStyle,
                              {
                                color: theme.colors.primaryText,
                                fontFamily: theme.fontFamily.latinScientific,
                              },
                            ]}
                          >
                            {el.identity.symbol}
                          </Text>
                        </View>

                        <View style={styles.slotInfo}>
                          <Text
                            style={[
                              theme.typography.caption,
                              {
                                color: theme.colors.primaryText,
                                fontFamily: theme.fontFamily.persianBold,
                              },
                            ]}
                            numberOfLines={1}
                          >
                            {el.identity.nameFa}
                          </Text>
                          <Text
                            style={[
                              theme.typography.atomicNumber,
                              ltrStyle,
                              { color: theme.colors.secondaryText },
                            ]}
                          >
                            Z = {el.identity.atomicNumber}
                          </Text>
                        </View>

                        <Pressable
                          style={styles.slotRemoveBtn}
                          onPress={() =>
                            handleRemoveCompareElement(
                              el.identity.atomicNumber
                            )
                          }
                          accessibilityRole="button"
                          accessibilityLabel={`حذف ${el.identity.nameFa}`}
                        >
                          <Ionicons
                            name="close-circle"
                            size={18}
                            color={theme.colors.semantic.error}
                          />
                        </Pressable>
                      </View>
                    );
                  })}

                  {compareIds.length < 3 && (
                    <Pressable
                      onPress={() => setIsPickerVisible(true)}
                      accessibilityRole="button"
                      accessibilityLabel="افزودن عنصر به جایگاه خالی"
                      style={({ pressed }) => [
                        styles.slotPlaceholderCard,
                        {
                          backgroundColor: theme.colors.surfaceSubtle,
                          borderColor: theme.colors.accentBorder,
                        },
                        pressed && { opacity: 0.8 },
                      ]}
                    >
                      <Ionicons
                        name="add-circle-outline"
                        size={20}
                        color={theme.colors.accent}
                      />
                      <Text
                        style={[
                          theme.typography.caption,
                          {
                            color: theme.colors.accent,
                            fontFamily: theme.fontFamily.persianSemiBold,
                          },
                        ]}
                      >
                        افزودن عنصر
                      </Text>
                    </Pressable>
                  )}
                </View>

                {/* Quick Add Suggestions */}
                {compareIds.length < 3 && (
                  <View
                    style={[
                      styles.quickAddSection,
                      { borderTopColor: theme.colors.borderSubtle },
                    ]}
                  >
                    <Text
                      style={[
                        theme.typography.caption,
                        {
                          color: theme.colors.secondaryText,
                          textAlign: 'right',
                        },
                      ]}
                    >
                      افزودن سریع عناصر کلیدی:
                    </Text>
                    <View style={styles.quickAddChipsRow}>
                      {SUGGESTED_COMPARE_ATOMIC_NUMBERS.map((num) => {
                        if (compareIds.includes(num)) return null;
                        const quickEl = elementRepository.getByAtomicNumber(num);
                        if (!quickEl) return null;
                        return (
                          <Pressable
                            key={`quick-${num}`}
                            onPress={() => handleAddCompareElement(num)}
                            style={({ pressed }) => [
                              styles.quickAddBtn,
                              {
                                backgroundColor: theme.colors.accentSoft,
                                borderColor: theme.colors.accentBorder,
                              },
                              pressed && { opacity: 0.8 },
                            ]}
                          >
                            <Text
                              style={[
                                theme.typography.caption,
                                {
                                  color: theme.colors.accent,
                                  fontFamily: theme.fontFamily.persianSemiBold,
                                },
                              ]}
                            >
                              + {quickEl.identity.symbol} ({quickEl.identity.nameFa})
                            </Text>
                          </Pressable>
                        );
                      })}
                    </View>
                  </View>
                )}
              </Card>

              <ComparisonTable
                elements={comparedElements}
                onPressElement={navigateToElement}
              />

              <ElementPickerModal
                visible={isPickerVisible}
                onClose={() => setIsPickerVisible(false)}
                onSelect={handleAddCompareElement}
                selectedIds={compareIds}
              />

              <View style={styles.bottomSpacer} />
            </View>
          )}

          {/* TAB 4: Learning Progress & Achievements */}
          {activeTab === 'progress' && (
            <View style={styles.progressContainer}>
              {/* Learning Summary Card */}
              <Card
                variant="elevated"
                padding="lg"
                accentColor={theme.colors.accent}
                accentPosition="top"
                style={styles.progressCard}
              >
                <View style={styles.progressHeader}>
                  <View style={styles.progressTitleWrap}>
                    <Ionicons
                      name="analytics-outline"
                      size={18}
                      color={theme.colors.accent}
                    />
                    <Text
                      style={[
                        theme.typography.sectionHeading,
                        { color: theme.colors.primaryText },
                      ]}
                    >
                      روند یادگیری شما
                    </Text>
                  </View>

                  <View
                    style={[
                      styles.streakBadge,
                      {
                        backgroundColor: theme.colors.semantic.warningSoft,
                        borderColor: `${theme.colors.semantic.warning}55`,
                      },
                    ]}
                  >
                    <Ionicons
                      name="flame-outline"
                      size={14}
                      color={theme.colors.semantic.warning}
                    />
                    <Text
                      style={[
                        theme.typography.caption,
                        {
                          color: theme.colors.semantic.warning,
                          fontFamily: theme.fontFamily.persianBold,
                        },
                      ]}
                    >
                      {toPersianDigits(learningProgress.currentStreakDays)} روز
                      پیاپی
                    </Text>
                  </View>
                </View>

                {/* Mastery Progress Bar */}
                <View style={styles.masteryBlock}>
                  <View style={styles.masteryLabelRow}>
                    <Text
                      style={[
                        theme.typography.caption,
                        { color: theme.colors.secondaryText },
                      ]}
                    >
                      تسلط بر عناصر در فلش‌کارت
                    </Text>
                    <Text
                      style={[
                        theme.typography.caption,
                        {
                          color: theme.colors.accent,
                          fontFamily: theme.fontFamily.persianBold,
                        },
                      ]}
                    >
                      {toPersianDigits(learningProgress.knownCards.length)} از{' '}
                      {toPersianDigits(118)} ({toPersianDigits(masteryPercent)}٪)
                    </Text>
                  </View>
                  <View
                    style={[
                      styles.masteryTrack,
                      { backgroundColor: theme.colors.surfaceSubtle },
                    ]}
                  >
                    <View
                      style={[
                        styles.masteryFill,
                        {
                          width: `${masteryPercent}%`,
                          backgroundColor: theme.colors.accent,
                        },
                      ]}
                    />
                  </View>
                </View>

                {/* 4 KPI Metrics */}
                <View style={styles.kpiGrid}>
                  <View
                    style={[
                      styles.kpiBox,
                      {
                        backgroundColor: theme.colors.surfaceSubtle,
                        borderColor: theme.colors.borderSubtle,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.kpiValue,
                        {
                          color: theme.colors.primaryText,
                          fontFamily: theme.fontFamily.persianBold,
                        },
                      ]}
                    >
                      {toPersianDigits(learningProgress.totalQuizzes)}
                    </Text>
                    <Text
                      style={[
                        theme.typography.caption,
                        { color: theme.colors.secondaryText },
                      ]}
                    >
                      آزمون‌های تکمیل‌شده
                    </Text>
                  </View>

                  <View
                    style={[
                      styles.kpiBox,
                      {
                        backgroundColor: theme.colors.surfaceSubtle,
                        borderColor: theme.colors.borderSubtle,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.kpiValue,
                        {
                          color: theme.colors.accent,
                          fontFamily: theme.fontFamily.persianBold,
                        },
                      ]}
                    >
                      {toPersianDigits(accuracyPercent)}٪
                    </Text>
                    <Text
                      style={[
                        theme.typography.caption,
                        { color: theme.colors.secondaryText },
                      ]}
                    >
                      دقت کل پاسخ‌ها
                    </Text>
                  </View>

                  <View
                    style={[
                      styles.kpiBox,
                      {
                        backgroundColor: theme.colors.surfaceSubtle,
                        borderColor: theme.colors.borderSubtle,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.kpiValue,
                        {
                          color: theme.colors.primaryText,
                          fontFamily: theme.fontFamily.persianBold,
                        },
                      ]}
                    >
                      {toPersianDigits(learningProgress.flashcardsReviewed)}
                    </Text>
                    <Text
                      style={[
                        theme.typography.caption,
                        { color: theme.colors.secondaryText },
                      ]}
                    >
                      کارت‌های مرور‌شده
                    </Text>
                  </View>

                  <View
                    style={[
                      styles.kpiBox,
                      {
                        backgroundColor: theme.colors.surfaceSubtle,
                        borderColor: theme.colors.borderSubtle,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.kpiValue,
                        {
                          color: theme.colors.primaryText,
                          fontFamily: theme.fontFamily.persianBold,
                        },
                      ]}
                    >
                      {toPersianDigits(learningProgress.correctAnswers)} /{' '}
                      {toPersianDigits(learningProgress.totalQuestionsAnswered)}
                    </Text>
                    <Text
                      style={[
                        theme.typography.caption,
                        { color: theme.colors.secondaryText },
                      ]}
                    >
                      پاسخ صحیح از کل
                    </Text>
                  </View>
                </View>

                <Button
                  title="ورود به آزمایشگاه یادگیری"
                  icon="school-outline"
                  onPress={() => router.push('/learning')}
                  variant="tonal"
                  size="md"
                />
              </Card>

              {/* Achievements Section */}
              <View style={styles.achievementsSection}>
                <View style={styles.achievementsHeader}>
                  <View style={styles.progressTitleWrap}>
                    <Ionicons
                      name="trophy-outline"
                      size={18}
                      color={theme.colors.semantic.warning}
                    />
                    <Text
                      style={[
                        theme.typography.sectionHeading,
                        { color: theme.colors.primaryText },
                      ]}
                    >
                      نشان‌ها و دستاوردها
                    </Text>
                  </View>
                  <Text
                    style={[
                      theme.typography.caption,
                      { color: theme.colors.secondaryText },
                    ]}
                  >
                    {toPersianDigits(unlockedAchievementsCount)} از{' '}
                    {toPersianDigits(learningProgress.achievements.length)} باز
                    شده
                  </Text>
                </View>

                <View style={styles.badgesList}>
                  {learningProgress.achievements.map((badge) => {
                    const isUnlocked = badge.unlockedAt !== null;
                    return (
                      <Card
                        key={badge.id}
                        variant={isUnlocked ? 'elevated' : 'outlined'}
                        padding="md"
                        style={[
                          styles.badgeCard,
                          {
                            borderColor: isUnlocked
                              ? theme.colors.accentBorder
                              : theme.colors.borderSubtle,
                            opacity: isUnlocked ? 1 : 0.72,
                          },
                        ]}
                      >
                        <View
                          style={[
                            styles.badgeIconBox,
                            {
                              backgroundColor: isUnlocked
                                ? theme.colors.accentSoft
                                : theme.colors.surfaceSubtle,
                              borderColor: isUnlocked
                                ? theme.colors.accentBorder
                                : theme.colors.border,
                            },
                          ]}
                        >
                          <Ionicons
                            name={getAchievementIcon(badge)}
                            size={20}
                            color={
                              isUnlocked
                                ? theme.colors.accent
                                : theme.colors.mutedText
                            }
                          />
                        </View>

                        <View style={styles.badgeInfo}>
                          <Text
                            style={[
                              theme.typography.titleMedium,
                              { color: theme.colors.primaryText },
                            ]}
                          >
                            {badge.titleFa}
                          </Text>
                          <Text
                            style={[
                              theme.typography.caption,
                              {
                                color: theme.colors.secondaryText,
                                textAlign: 'right',
                              },
                            ]}
                          >
                            {badge.descriptionFa}
                          </Text>
                        </View>

                        {isUnlocked ? (
                          <View
                            style={[
                              styles.unlockedPill,
                              {
                                backgroundColor: theme.colors.accentSoft,
                              },
                            ]}
                          >
                            <Ionicons
                              name="checkmark-circle"
                              size={15}
                              color={theme.colors.accent}
                            />
                            <Text
                              style={[
                                theme.typography.caption,
                                {
                                  color: theme.colors.accent,
                                  fontFamily: theme.fontFamily.persianBold,
                                },
                              ]}
                            >
                              کسب‌شده
                            </Text>
                          </View>
                        ) : (
                          <Ionicons
                            name="lock-closed-outline"
                            size={16}
                            color={theme.colors.mutedText}
                          />
                        )}
                      </Card>
                    );
                  })}
                </View>
              </View>

              <View style={styles.bottomSpacer} />
            </View>
          )}
        </>
      )}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  tabsScroll: {
    flexGrow: 0,
    marginBottom: 12,
  },
  tabsRow: {
    flexDirection: 'row',
    gap: 8,
    paddingHorizontal: 2,
  },
  tabBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1,
  },
  tabBtnText: {
    fontSize: 12.5,
  },
  tabContent: {
    flex: 1,
  },
  filterScrollContainer: {
    flexGrow: 0,
    marginBottom: 12,
  },
  familyFilterScroll: {
    flexDirection: 'row',
    gap: 8,
    paddingVertical: 2,
  },
  listContent: {
    paddingBottom: 32,
  },
  historyHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  historyCountBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  clearBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 10,
    borderWidth: 1,
  },
  compareContainer: {
    gap: 14,
  },
  compareCard: {
    gap: 12,
  },
  instructionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 8,
  },
  instructionTitleWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  pickerTriggerBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 9,
    borderWidth: 1,
  },
  slotsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  slotCard: {
    flex: 1,
    minWidth: 104,
    borderRadius: 12,
    borderWidth: 1,
    padding: 8,
    alignItems: 'center',
    gap: 6,
    position: 'relative',
  },
  slotSymbolBox: {
    width: 42,
    height: 42,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  slotSymbolText: {
    fontSize: 16,
    fontWeight: '700',
  },
  slotInfo: {
    alignItems: 'center',
    gap: 2,
  },
  slotRemoveBtn: {
    position: 'absolute',
    top: -6,
    end: -6,
  },
  slotPlaceholderCard: {
    flex: 1,
    minWidth: 104,
    minHeight: 96,
    borderRadius: 12,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    padding: 8,
  },
  quickAddSection: {
    paddingTop: 10,
    borderTopWidth: 1,
    gap: 8,
  },
  quickAddChipsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  quickAddBtn: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 9,
    borderWidth: 1,
  },
  progressContainer: {
    gap: 16,
  },
  progressCard: {
    gap: 14,
  },
  progressHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  progressTitleWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  streakBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    borderWidth: 1,
  },
  masteryBlock: {
    gap: 6,
  },
  masteryLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  masteryTrack: {
    height: 8,
    borderRadius: 4,
    overflow: 'hidden',
  },
  masteryFill: {
    height: '100%',
    borderRadius: 4,
  },
  kpiGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  kpiBox: {
    width: '48.5%',
    borderRadius: 12,
    borderWidth: 1,
    padding: 12,
    alignItems: 'flex-start',
    gap: 4,
  },
  kpiValue: {
    fontSize: 18,
  },
  achievementsSection: {
    gap: 10,
  },
  achievementsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  badgesList: {
    gap: 10,
  },
  badgeCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  badgeIconBox: {
    width: 44,
    height: 44,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeInfo: {
    flex: 1,
    gap: 2,
  },
  unlockedPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  bottomSpacer: {
    height: 36,
  },
});
