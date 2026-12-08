import React, { useCallback, useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import {
  AppTopBar,
  Card,
  ErrorState,
  LoadingState,
  ScreenContainer,
  SectionHeader,
} from '@/components';
import {
  FlashcardView,
  LearningDashboard,
  MatchingGameView,
  QuizCard,
  QuizResultView,
} from '@/features/learning';
import { elementRepository } from '@/services/elementService';
import {
  LearningProgress,
  learningProgressStorage,
} from '@/services/learningStorageService';
import {
  DifficultyLevel,
  generateQuizQuestions,
  QuizQuestion,
  QuizType,
} from '@/services/quizGeneratorService';
import { useTheme } from '@/theme';
import { toPersianDigits } from '@/utils/rtl';

type ActiveMode = 'home' | 'quiz' | 'flashcards' | 'game' | 'results';

interface QuizTypeItem {
  id: QuizType;
  titleFa: string;
  descFa: string;
  icon: keyof typeof Ionicons.glyphMap;
  tagFa: string;
}

const QUIZ_TYPES: QuizTypeItem[] = [
  {
    id: 'guess-element',
    titleFa: 'حدس نام عنصر',
    descFa: 'مشاهده نماد شیمیایی و انتخاب نام فارسی دقیق',
    icon: 'text-outline',
    tagFa: 'نام‌شناسی',
  },
  {
    id: 'guess-symbol',
    titleFa: 'حدس نماد شیمیایی',
    descFa: 'مشاهده نام فارسی و انتخاب نماد استاندارد لاتین',
    icon: 'flask-outline',
    tagFa: 'نمادها',
  },
  {
    id: 'atomic-number',
    titleFa: 'چالش عدد اتمی',
    descFa: 'تشخیص تعداد پروتون‌های هسته و شماره اتمی (Z)',
    icon: 'nuclear-outline',
    tagFa: 'هسته و پروتون',
  },
  {
    id: 'family',
    titleFa: 'شناسایی خانواده و گروه',
    descFa: 'تعیین دسته‌بندی شیمیایی، فلزات، گازهای نجیب و...',
    icon: 'shapes-outline',
    tagFa: 'دسته‌بندی',
  },
  {
    id: 'electron-distribution',
    titleFa: 'توزیع لایه‌ای الکترون‌ها',
    descFa: 'تشخیص آرایش الکترونی لایه‌های اصلی K تا Q',
    icon: 'layers-outline',
    tagFa: 'کوانتومی',
  },
  {
    id: 'period-group',
    titleFa: 'موقعیت دوره و گروه',
    descFa: 'تشخیص سطر تناوب و ستون گروه در جدول تناوبی',
    icon: 'grid-outline',
    tagFa: 'مختصات جدول',
  },
];

const DIFFICULTY_LEVELS: { id: DifficultyLevel; label: string; sub: string }[] = [
  { id: 'beginner', label: 'مقدماتی', sub: '۲۰ عنصر اول' },
  { id: 'intermediate', label: 'متوسط', sub: '۵۶ عنصر' },
  { id: 'advanced', label: 'پیشرفته', sub: 'کل ۱۱۸ عنصر' },
];

const MODE_TITLES: Record<ActiveMode, { title: string; subtitle: string }> = {
  home: { title: 'مرکز آموزش شیمی', subtitle: 'یادگیری تعاملی و خودآزمایی' },
  quiz: { title: 'آزمون موضوعی', subtitle: 'پاسخ‌گویی و تحلیل علمی' },
  results: { title: 'کارنامه آزمون', subtitle: 'نتایج و مرور پاسخ‌ها' },
  flashcards: { title: 'فلش‌کارت عناصر', subtitle: 'مرور پشت و روی ۱۱۸ عنصر' },
  game: { title: 'جفت‌سازی سریع', subtitle: 'تطبیق نام و نماد شیمیایی' },
};

export default function LearningScreen() {
  const router = useRouter();
  const theme = useTheme();

  const [mode, setMode] = useState<ActiveMode>('home');
  const [progress, setProgress] = useState<LearningProgress | null>(null);
  const [isLoadingProgress, setIsLoadingProgress] = useState(true);
  const [progressError, setProgressError] = useState<string | null>(null);

  // Quiz setup & state
  const [selectedQuizType, setSelectedQuizType] =
    useState<QuizType>('guess-element');
  const [difficulty, setDifficulty] = useState<DifficultyLevel>('beginner');
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [currentQuestionIdx, setCurrentQuestionIdx] = useState(0);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const [userAnswers, setUserAnswers] = useState<Record<string, string>>({});

  // Flashcards state
  const [allElements] = useState(() => elementRepository.getAllElements());
  const [cardIdx, setCardIdx] = useState(0);

  const loadProgress = useCallback(async () => {
    setIsLoadingProgress(true);
    setProgressError(null);
    try {
      const data = await learningProgressStorage.getProgress();
      setProgress(data);
    } catch {
      setProgressError('خطا در بازیابی اطلاعات پیشرفت یادگیری.');
    } finally {
      setIsLoadingProgress(false);
    }
  }, []);

  useEffect(() => {
    loadProgress();
  }, [loadProgress]);

  const refreshProgress = async () => {
    try {
      const updated = await learningProgressStorage.getProgress();
      setProgress(updated);
    } catch {
      // Preserve current state if refresh fails transiently
    }
  };

  const handleStartQuiz = (type: QuizType) => {
    setSelectedQuizType(type);
    const generated = generateQuizQuestions(type, difficulty, 5);
    setQuestions(generated);
    setCurrentQuestionIdx(0);
    setSelectedOption(null);
    setHasSubmitted(false);
    setUserAnswers({});
    setMode('quiz');
  };

  const handleSelectOption = (opt: string) => {
    setSelectedOption(opt);
  };

  const handleSubmitQuestion = () => {
    if (!selectedOption) return;
    const currentQ = questions[currentQuestionIdx];
    setUserAnswers((prev) => ({ ...prev, [currentQ.id]: selectedOption }));
    setHasSubmitted(true);
  };

  const handleNextQuestion = async () => {
    if (currentQuestionIdx < questions.length - 1) {
      setCurrentQuestionIdx((prev) => prev + 1);
      setSelectedOption(null);
      setHasSubmitted(false);
    } else {
      const correctCount = questions.filter(
        (q) => userAnswers[q.id] === q.correctAnswer
      ).length;
      const updated = await learningProgressStorage.recordQuizResult(
        questions.length,
        correctCount
      );
      setProgress(updated);
      setMode('results');
    }
  };

  const handleMarkKnownCard = async () => {
    const el = allElements[cardIdx];
    const updated = await learningProgressStorage.markFlashcardKnown(
      el.identity.atomicNumber
    );
    setProgress(updated);
  };

  const handleMatchingFinish = async (
    correctMatches: number,
    totalAttempts: number
  ) => {
    const updated = await learningProgressStorage.recordQuizResult(
      totalAttempts,
      correctMatches
    );
    setProgress(updated);
  };

  const headerMeta = MODE_TITLES[mode];

  return (
    <ScreenContainer
      scrollable={mode !== 'flashcards'}
      contentContainerStyle={styles.containerPadding}
    >
      <AppTopBar
        title={headerMeta.title}
        subtitle={headerMeta.subtitle}
        onBack={() => {
          if (mode !== 'home') {
            setMode('home');
          } else {
            router.replace('/');
          }
        }}
        backLabel={mode === 'home' ? 'جدول' : 'آموزش'}
        rightSlot={
          <View
            style={[
              styles.streakBadgeTop,
              {
                backgroundColor: theme.colors.semantic.warningSoft,
                borderColor: `${theme.colors.goldenAccent}45`,
              },
            ]}
          >
            <Ionicons
              name="flame"
              size={14}
              color={theme.colors.goldenAccent}
            />
            <Text
              style={[
                styles.streakBadgeText,
                {
                  color: theme.colors.goldenAccent,
                  fontFamily: theme.fontFamily.persianBold,
                },
              ]}
            >
              {toPersianDigits(progress?.currentStreakDays ?? 1)}
            </Text>
          </View>
        }
      />

      {/* MODE 1: Learning Home Dashboard */}
      {mode === 'home' ? (
        isLoadingProgress ? (
          <LoadingState message="در حال بارگذاری کارنامه و پیشرفت..." />
        ) : progressError || !progress ? (
          <ErrorState
            title="عدم دسترسی به آمار پیشرفت"
            message={progressError ?? 'اطلاعات یادگیری بارگذاری نشد.'}
            onRetry={loadProgress}
          />
        ) : (
          <View style={styles.homeContainer}>
            <LearningDashboard progress={progress} />

            <SectionHeader
              title="فعالیت‌های تعاملی"
              subtitle="مرور با فلش‌کارت و تطبیق سریع"
              icon={
                <Ionicons
                  name="sparkles-outline"
                  size={17}
                  color={theme.colors.accent}
                />
              }
              style={styles.sectionHeader}
            />

            <View style={styles.interactiveGrid}>
              <Card
                variant="outlined"
                padding="md"
                onPress={() => {
                  setCardIdx(0);
                  setMode('flashcards');
                }}
                style={styles.interactiveCard}
                accessibilityLabel="شروع فلش‌کارت‌های عناصر"
              >
                <View
                  style={[
                    styles.interactiveIcon,
                    {
                      backgroundColor: `${theme.colors.purple}1C`,
                      borderColor: `${theme.colors.purple}45`,
                    },
                  ]}
                >
                  <Ionicons
                    name="albums-outline"
                    size={22}
                    color={theme.colors.purple}
                  />
                </View>
                <Text
                  style={[
                    theme.typography.titleMedium,
                    styles.interactiveTitle,
                    { color: theme.colors.primaryText },
                  ]}
                >
                  فلش‌کارت‌ها
                </Text>
                <Text
                  style={[
                    theme.typography.caption,
                    styles.interactiveDesc,
                    { color: theme.colors.secondaryText },
                  ]}
                >
                  مرور پشت و روی ۱۱۸ عنصر
                </Text>
                <View style={styles.cardActionPill}>
                  <Text
                    style={[
                      theme.typography.caption,
                      {
                        color: theme.colors.accent,
                        fontFamily: theme.fontFamily.persianBold,
                      },
                    ]}
                  >
                    شروع مرور
                  </Text>
                  <Ionicons
                    name="arrow-back"
                    size={12}
                    color={theme.colors.accent}
                  />
                </View>
              </Card>

              <Card
                variant="outlined"
                padding="md"
                onPress={() => setMode('game')}
                style={styles.interactiveCard}
                accessibilityLabel="شروع بازی جفت‌سازی سریع"
              >
                <View
                  style={[
                    styles.interactiveIcon,
                    {
                      backgroundColor: theme.colors.semantic.warningSoft,
                      borderColor: `${theme.colors.goldenAccent}45`,
                    },
                  ]}
                >
                  <Ionicons
                    name="game-controller-outline"
                    size={22}
                    color={theme.colors.goldenAccent}
                  />
                </View>
                <Text
                  style={[
                    theme.typography.titleMedium,
                    styles.interactiveTitle,
                    { color: theme.colors.primaryText },
                  ]}
                >
                  جفت‌سازی سریع
                </Text>
                <Text
                  style={[
                    theme.typography.caption,
                    styles.interactiveDesc,
                    { color: theme.colors.secondaryText },
                  ]}
                >
                  تطبیق نام و نماد شیمیایی
                </Text>
                <View style={styles.cardActionPill}>
                  <Text
                    style={[
                      theme.typography.caption,
                      {
                        color: theme.colors.accent,
                        fontFamily: theme.fontFamily.persianBold,
                      },
                    ]}
                  >
                    شروع بازی
                  </Text>
                  <Ionicons
                    name="arrow-back"
                    size={12}
                    color={theme.colors.accent}
                  />
                </View>
              </Card>
            </View>

            {/* Difficulty Switcher */}
            <Card variant="outlined" padding="md" style={styles.difficultyCard}>
              <View style={styles.diffHeaderRow}>
                <Ionicons
                  name="speedometer-outline"
                  size={16}
                  color={theme.colors.accent}
                />
                <Text
                  style={[
                    theme.typography.subtitle,
                    { color: theme.colors.primaryText },
                  ]}
                >
                  سطح دشواری آزمون‌ها
                </Text>
              </View>

              <View
                style={[
                  styles.diffSegmentWrap,
                  {
                    backgroundColor: theme.colors.surfaceSubtle,
                    borderColor: theme.colors.border,
                  },
                ]}
              >
                {DIFFICULTY_LEVELS.map((lvl) => {
                  const active = difficulty === lvl.id;
                  return (
                    <Pressable
                      key={lvl.id}
                      onPress={() => setDifficulty(lvl.id)}
                      style={[
                        styles.diffBtn,
                        active && {
                          backgroundColor: theme.colors.surfaceElevated,
                          borderColor: theme.colors.accentBorder,
                        },
                      ]}
                    >
                      <Text
                        style={[
                          styles.diffBtnLabel,
                          {
                            color: active
                              ? theme.colors.accent
                              : theme.colors.primaryText,
                            fontFamily: active
                              ? theme.fontFamily.persianBold
                              : theme.fontFamily.persianMedium,
                          },
                        ]}
                      >
                        {lvl.label}
                      </Text>
                      <Text
                        style={[
                          styles.diffBtnSub,
                          {
                            color: active
                              ? theme.colors.secondaryText
                              : theme.colors.mutedText,
                            fontFamily: theme.fontFamily.persianRegular,
                          },
                        ]}
                      >
                        {lvl.sub}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </Card>

            <SectionHeader
              title="آزمون‌های موضوعی شیمی"
              subtitle="۵ پرسش تصادفی در سطح انتخاب‌شده"
              icon={
                <Ionicons
                  name="school-outline"
                  size={17}
                  color={theme.colors.oceanBlue}
                />
              }
              style={styles.sectionHeader}
            />

            <View style={styles.quizList}>
              {QUIZ_TYPES.map((qt) => (
                <Card
                  key={qt.id}
                  variant="outlined"
                  padding="md"
                  onPress={() => handleStartQuiz(qt.id)}
                  style={styles.quizRowCard}
                  accessibilityLabel={`${qt.titleFa}، ${qt.descFa}`}
                >
                  <View style={styles.quizRowInner}>
                    <View
                      style={[
                        styles.quizIconBox,
                        {
                          backgroundColor: theme.colors.accentSoft,
                          borderColor: theme.colors.accentBorder,
                        },
                      ]}
                    >
                      <Ionicons
                        name={qt.icon}
                        size={20}
                        color={theme.colors.accent}
                      />
                    </View>

                    <View style={styles.quizInfoCol}>
                      <View style={styles.quizTitleRow}>
                        <Text
                          style={[
                            theme.typography.titleMedium,
                            { color: theme.colors.primaryText },
                          ]}
                        >
                          {qt.titleFa}
                        </Text>
                        <View
                          style={[
                            styles.quizTagBadge,
                            {
                              backgroundColor: theme.colors.surfaceSubtle,
                              borderColor: theme.colors.borderSubtle,
                            },
                          ]}
                        >
                          <Text
                            style={[
                              styles.quizTagText,
                              {
                                color: theme.colors.secondaryText,
                                fontFamily: theme.fontFamily.persianMedium,
                              },
                            ]}
                          >
                            {qt.tagFa}
                          </Text>
                        </View>
                      </View>
                      <Text
                        style={[
                          theme.typography.caption,
                          { color: theme.colors.secondaryText, textAlign: 'right' },
                        ]}
                      >
                        {qt.descFa}
                      </Text>
                    </View>

                    <Ionicons
                      name="chevron-back"
                      size={17}
                      color={theme.colors.mutedText}
                    />
                  </View>
                </Card>
              ))}
            </View>
          </View>
        )
      ) : null}

      {/* MODE 2: Active Quiz */}
      {mode === 'quiz' && questions.length > 0 ? (
        <QuizCard
          question={questions[currentQuestionIdx]}
          questionNumber={currentQuestionIdx + 1}
          totalQuestions={questions.length}
          selectedOption={selectedOption}
          hasSubmitted={hasSubmitted}
          onSelectOption={handleSelectOption}
          onSubmit={handleSubmitQuestion}
          onNext={handleNextQuestion}
        />
      ) : null}

      {/* MODE 3: Quiz Results */}
      {mode === 'results' ? (
        <QuizResultView
          questions={questions}
          userAnswers={userAnswers}
          onRestart={() => handleStartQuiz(selectedQuizType)}
          onBackToDashboard={async () => {
            await refreshProgress();
            setMode('home');
          }}
        />
      ) : null}

      {/* MODE 4: Flashcards */}
      {mode === 'flashcards' ? (
        <FlashcardView
          element={allElements[cardIdx]}
          isKnown={
            progress
              ? progress.knownCards.includes(
                  allElements[cardIdx].identity.atomicNumber
                )
              : false
          }
          onMarkKnown={handleMarkKnownCard}
          onNext={() =>
            setCardIdx((prev) => (prev < allElements.length - 1 ? prev + 1 : 0))
          }
          onPrev={() =>
            setCardIdx((prev) => (prev > 0 ? prev - 1 : allElements.length - 1))
          }
          currentIndex={cardIdx}
          totalCards={allElements.length}
        />
      ) : null}

      {/* MODE 5: Matching Game */}
      {mode === 'game' ? (
        <MatchingGameView
          onBack={async () => {
            await refreshProgress();
            setMode('home');
          }}
          onFinish={handleMatchingFinish}
        />
      ) : null}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  containerPadding: {
    padding: 16,
    paddingBottom: 32,
  },
  streakBadgeTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    borderWidth: 1,
  },
  streakBadgeText: {
    fontSize: 12,
  },
  homeContainer: {
    gap: 12,
    paddingBottom: 20,
  },
  sectionHeader: {
    marginTop: 6,
    marginBottom: 2,
  },
  interactiveGrid: {
    flexDirection: 'row',
    gap: 10,
  },
  interactiveCard: {
    flex: 1,
    alignItems: 'center',
    gap: 4,
  },
  interactiveIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  interactiveTitle: {
    textAlign: 'center',
  },
  interactiveDesc: {
    textAlign: 'center',
  },
  cardActionPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 6,
  },
  difficultyCard: {
    gap: 10,
  },
  diffHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  diffSegmentWrap: {
    flexDirection: 'row',
    padding: 4,
    borderRadius: 10,
    borderWidth: 1,
    gap: 4,
  },
  diffBtn: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 7,
    borderWidth: 1,
    borderColor: 'transparent',
    alignItems: 'center',
  },
  diffBtnLabel: {
    fontSize: 12,
  },
  diffBtnSub: {
    fontSize: 9.5,
    marginTop: 2,
  },
  quizList: {
    gap: 8,
  },
  quizRowCard: {},
  quizRowInner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  quizIconBox: {
    width: 42,
    height: 42,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  quizInfoCol: {
    flex: 1,
    gap: 3,
  },
  quizTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flexWrap: 'wrap',
  },
  quizTagBadge: {
    paddingHorizontal: 7,
    paddingVertical: 1.5,
    borderRadius: 6,
    borderWidth: 1,
  },
  quizTagText: {
    fontSize: 9.5,
  },
});
