import AsyncStorage from '@react-native-async-storage/async-storage';

const LEARNING_PROGRESS_KEY = '@mars_element_learning_progress';

export interface AchievementBadge {
  id: string;
  titleFa: string;
  descriptionFa: string;
  icon: string;
  unlockedAt: string | null;
}

export interface LearningProgress {
  totalQuizzes: number;
  totalQuestionsAnswered: number;
  correctAnswers: number;
  currentStreakDays: number;
  lastStudyDate: string; // Local calendar YYYY-MM-DD
  flashcardsReviewed: number;
  knownCards: number[]; // atomic numbers
  achievements: AchievementBadge[];
}

export const INITIAL_ACHIEVEMENTS: AchievementBadge[] = [
  {
    id: 'first-quiz',
    titleFa: 'شروع مسیر کیمیاگری',
    descriptionFa: 'اولین کوییز شیمی را با موفقیت تکمیل کنید.',
    icon: 'flame-outline',
    unlockedAt: null,
  },
  {
    id: 'streak-3',
    titleFa: 'پیوستگی یادگیری',
    descriptionFa: '۳ روز متوالی به یادگیری شیمی بپردازید.',
    icon: 'sparkles-outline',
    unlockedAt: null,
  },
  {
    id: 'quiz-master-10',
    titleFa: 'استاد آزمایشگاه',
    descriptionFa: '۱۰ آزمون یا کوییز را به پایان برسانید.',
    icon: 'trophy-outline',
    unlockedAt: null,
  },
  {
    id: 'accuracy-90',
    titleFa: 'دقت آزمایشگاهی',
    descriptionFa: 'در یک آزمون به دقت بالاتر از ۹۰ درصد برسید.',
    icon: 'ribbon-outline',
    unlockedAt: null,
  },
  {
    id: 'flashcards-20',
    titleFa: 'کارت‌خوان هوشمند',
    descriptionFa: '۲۰ فلش‌کارت را مرور و یادگیری کنید.',
    icon: 'albums-outline',
    unlockedAt: null,
  },
];

/**
 * Formats a Date into local calendar YYYY-MM-DD without UTC timezone drift.
 */
export function getLocalDateString(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function parseDateKeyToUtcDayMs(dateKey: string): number | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateKey.trim());
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  if (month < 1 || month > 12 || day < 1 || day > 31) return null;
  return Date.UTC(year, month - 1, day);
}

/**
 * Computes exact integer calendar day difference (toDateKey - fromDateKey).
 */
export function getCalendarDayDiff(
  fromDateKey: string,
  toDateKey: string
): number | null {
  const fromMs = parseDateKeyToUtcDayMs(fromDateKey);
  const toMs = parseDateKeyToUtcDayMs(toDateKey);
  if (fromMs === null || toMs === null) return null;
  return Math.round((toMs - fromMs) / 86_400_000);
}

function createDefaultProgress(today: string = getLocalDateString()): LearningProgress {
  return {
    totalQuizzes: 0,
    totalQuestionsAnswered: 0,
    correctAnswers: 0,
    currentStreakDays: 1,
    lastStudyDate: today,
    flashcardsReviewed: 0,
    knownCards: [],
    achievements: INITIAL_ACHIEVEMENTS.map((a) => ({ ...a })),
  };
}

function normalizeProgress(
  raw: Partial<LearningProgress> | null | undefined,
  today: string
): LearningProgress {
  const base = createDefaultProgress(today);
  if (!raw || typeof raw !== 'object') return base;

  const existingById = new Map(
    Array.isArray(raw.achievements)
      ? raw.achievements.map((a) => [a.id, a])
      : []
  );

  const mergedAchievements = INITIAL_ACHIEVEMENTS.map((template) => {
    const saved = existingById.get(template.id);
    return saved
      ? { ...template, unlockedAt: saved.unlockedAt ?? null }
      : { ...template };
  });

  const knownCards = Array.isArray(raw.knownCards)
    ? Array.from(
        new Set(
          raw.knownCards.filter(
            (n): n is number => typeof n === 'number' && Number.isInteger(n)
          )
        )
      )
    : [];

  return {
    totalQuizzes:
      typeof raw.totalQuizzes === 'number' && raw.totalQuizzes >= 0
        ? raw.totalQuizzes
        : 0,
    totalQuestionsAnswered:
      typeof raw.totalQuestionsAnswered === 'number' &&
      raw.totalQuestionsAnswered >= 0
        ? raw.totalQuestionsAnswered
        : 0,
    correctAnswers:
      typeof raw.correctAnswers === 'number' && raw.correctAnswers >= 0
        ? raw.correctAnswers
        : 0,
    currentStreakDays:
      typeof raw.currentStreakDays === 'number' && raw.currentStreakDays >= 1
        ? raw.currentStreakDays
        : 1,
    lastStudyDate:
      typeof raw.lastStudyDate === 'string' && raw.lastStudyDate.trim()
        ? raw.lastStudyDate
        : today,
    flashcardsReviewed:
      typeof raw.flashcardsReviewed === 'number' && raw.flashcardsReviewed >= 0
        ? raw.flashcardsReviewed
        : knownCards.length,
    knownCards,
    achievements: mergedAchievements,
  };
}

function applyStreakProgression(
  progress: LearningProgress,
  today: string
): { progress: LearningProgress; changed: boolean } {
  if (progress.lastStudyDate === today) {
    return { progress, changed: false };
  }

  const diffDays = getCalendarDayDiff(progress.lastStudyDate, today);
  if (diffDays !== null && diffDays < 0) {
    // Device clock moved backwards; do not clobber valid streak
    return { progress, changed: false };
  }

  let nextStreak = progress.currentStreakDays;
  if (diffDays === 1) {
    nextStreak += 1;
  } else {
    nextStreak = 1;
  }

  const nowIso = new Date().toISOString();
  const nextAchievements = progress.achievements.map((a) => {
    if (a.id === 'streak-3' && !a.unlockedAt && nextStreak >= 3) {
      return { ...a, unlockedAt: nowIso };
    }
    return a;
  });

  return {
    progress: {
      ...progress,
      currentStreakDays: nextStreak,
      lastStudyDate: today,
      achievements: nextAchievements,
    },
    changed: true,
  };
}

export const learningProgressStorage = {
  async getProgress(): Promise<LearningProgress> {
    const today = getLocalDateString();
    try {
      const data = await AsyncStorage.getItem(LEARNING_PROGRESS_KEY);
      if (!data) return createDefaultProgress(today);

      const parsed = JSON.parse(data) as Partial<LearningProgress>;
      const normalized = normalizeProgress(parsed, today);
      const { progress: synced, changed } = applyStreakProgression(
        normalized,
        today
      );

      if (changed) {
        await AsyncStorage.setItem(
          LEARNING_PROGRESS_KEY,
          JSON.stringify(synced)
        );
      }
      return synced;
    } catch {
      return createDefaultProgress(today);
    }
  },

  async recordQuizResult(
    answered: number,
    correct: number
  ): Promise<LearningProgress> {
    const today = getLocalDateString();
    const current = await this.getProgress();
    const safeAnswered = Math.max(0, Math.round(answered));
    const safeCorrect = Math.max(0, Math.min(safeAnswered, Math.round(correct)));

    const updated: LearningProgress = {
      ...current,
      totalQuizzes: current.totalQuizzes + 1,
      totalQuestionsAnswered: current.totalQuestionsAnswered + safeAnswered,
      correctAnswers: current.correctAnswers + safeCorrect,
      lastStudyDate: today,
    };

    const nowIso = new Date().toISOString();
    const accuracy = safeAnswered > 0 ? (safeCorrect / safeAnswered) * 100 : 0;

    updated.achievements = updated.achievements.map((a) => {
      if (a.unlockedAt) return a;
      if (a.id === 'first-quiz' && updated.totalQuizzes >= 1) {
        return { ...a, unlockedAt: nowIso };
      }
      if (a.id === 'quiz-master-10' && updated.totalQuizzes >= 10) {
        return { ...a, unlockedAt: nowIso };
      }
      if (a.id === 'accuracy-90' && accuracy >= 90 && safeAnswered >= 5) {
        return { ...a, unlockedAt: nowIso };
      }
      if (a.id === 'streak-3' && updated.currentStreakDays >= 3) {
        return { ...a, unlockedAt: nowIso };
      }
      return a;
    });

    await AsyncStorage.setItem(LEARNING_PROGRESS_KEY, JSON.stringify(updated));
    return updated;
  },

  async markFlashcardKnown(atomicNumber: number): Promise<LearningProgress> {
    const today = getLocalDateString();
    const current = await this.getProgress();
    const knownSet = new Set(current.knownCards);

    // Do not inflate flashcardsReviewed when an already-known card is marked again
    if (knownSet.has(atomicNumber)) {
      return current;
    }

    knownSet.add(atomicNumber);
    const updated: LearningProgress = {
      ...current,
      flashcardsReviewed: current.flashcardsReviewed + 1,
      knownCards: Array.from(knownSet),
      lastStudyDate: today,
    };

    if (updated.knownCards.length >= 20) {
      const nowIso = new Date().toISOString();
      updated.achievements = updated.achievements.map((a) => {
        if (a.id === 'flashcards-20' && !a.unlockedAt) {
          return { ...a, unlockedAt: nowIso };
        }
        return a;
      });
    }

    await AsyncStorage.setItem(LEARNING_PROGRESS_KEY, JSON.stringify(updated));
    return updated;
  },
};
