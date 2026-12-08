import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Card } from '@/components';
import {
  AchievementBadge,
  LearningProgress,
} from '@/services/learningStorageService';
import { useTheme } from '@/theme';
import { toPersianDigits } from '@/utils/rtl';

interface LearningDashboardProps {
  progress: LearningProgress;
}

export const LearningDashboard: React.FC<LearningDashboardProps> = ({
  progress,
}) => {
  const theme = useTheme();
  const [selectedAchievement, setSelectedAchievement] =
    useState<AchievementBadge | null>(null);

  const accuracy =
    progress.totalQuestionsAnswered > 0
      ? Math.round(
          (progress.correctAnswers / progress.totalQuestionsAnswered) * 100
        )
      : 0;

  const unlockedCount = progress.achievements.filter(
    (a) => a.unlockedAt !== null
  ).length;
  const totalAchievements = progress.achievements.length;
  const masteryRatio = Math.min(progress.knownCards.length / 118, 1);
  const masteryPercent = Math.round(masteryRatio * 100);
  const isNewLearner =
    progress.totalQuizzes === 0 && progress.knownCards.length === 0;

  const metrics: {
    key: string;
    label: string;
    value: string;
    icon: keyof typeof Ionicons.glyphMap;
    color: string;
  }[] = [
    {
      key: 'streak',
      label: 'پیوستگی مطالعه',
      value: `${toPersianDigits(progress.currentStreakDays)} روز`,
      icon: 'flame-outline',
      color: theme.colors.goldenAccent,
    },
    {
      key: 'quizzes',
      label: 'آزمون‌های تکمیل‌شده',
      value: toPersianDigits(progress.totalQuizzes),
      icon: 'clipboard-outline',
      color: theme.colors.oceanBlue,
    },
    {
      key: 'accuracy',
      label: 'میانگین دقت',
      value:
        progress.totalQuestionsAnswered > 0
          ? `${toPersianDigits(accuracy)}٪`
          : '—',
      icon: 'checkmark-done-outline',
      color: theme.colors.accent,
    },
    {
      key: 'cards',
      label: 'کارت‌های آموخته‌شده',
      value: toPersianDigits(progress.knownCards.length),
      icon: 'albums-outline',
      color: theme.colors.purple,
    },
  ];

  return (
    <View style={styles.container}>
      {/* Mastery Progress Overview */}
      <Card variant="outlined" padding="lg">
        <View style={styles.overviewHeader}>
          <View style={styles.overviewTitleRow}>
            <View
              style={[
                styles.overviewIconCircle,
                {
                  backgroundColor: theme.colors.accentSoft,
                  borderColor: theme.colors.accentBorder,
                },
              ]}
            >
              <Ionicons
                name="school-outline"
                size={20}
                color={theme.colors.accent}
              />
            </View>
            <View style={styles.overviewCopy}>
              <Text
                style={[
                  theme.typography.titleMedium,
                  { color: theme.colors.primaryText, textAlign: 'right' },
                ]}
              >
                تسلط بر ۱۱۸ عنصر
              </Text>
              <Text
                style={[
                  theme.typography.caption,
                  { color: theme.colors.secondaryText, textAlign: 'right' },
                ]}
              >
                {toPersianDigits(progress.knownCards.length)} از ۱۱۸ عنصر ثبت شده
              </Text>
            </View>
          </View>

          <View
            style={[
              styles.percentPill,
              {
                backgroundColor: theme.colors.accentSoft,
                borderColor: theme.colors.accentBorder,
              },
            ]}
          >
            <Text
              style={[
                styles.percentPillText,
                {
                  color: theme.colors.accent,
                  fontFamily: theme.fontFamily.persianBold,
                },
              ]}
            >
              {toPersianDigits(masteryPercent)}٪
            </Text>
          </View>
        </View>

        <View
          style={[
            styles.progressBarTrack,
            { backgroundColor: theme.colors.surfaceSubtle },
          ]}
        >
          <View
            style={[
              styles.progressBarFill,
              {
                width: `${masteryPercent}%`,
                backgroundColor: theme.colors.accent,
              },
            ]}
          />
        </View>

        {isNewLearner ? (
          <View
            style={[
              styles.onboardingBanner,
              {
                backgroundColor: theme.colors.surfaceSubtle,
                borderColor: theme.colors.borderSubtle,
              },
            ]}
          >
            <Ionicons
              name="compass-outline"
              size={15}
              color={theme.colors.accent}
            />
            <Text
              style={[
                theme.typography.caption,
                { color: theme.colors.secondaryText, flex: 1, textAlign: 'right' },
              ]}
            >
              اولین آزمون یا فلش‌کارت خود را شروع کنید تا آمار پیشرفت و نشان‌های شما ثبت شود.
            </Text>
          </View>
        ) : null}
      </Card>

      {/* 4 Telemetry Metrics */}
      <View style={styles.metricsGrid}>
        {metrics.map((m) => (
          <View
            key={m.key}
            style={[
              styles.metricCard,
              {
                backgroundColor: theme.colors.surface,
                borderColor: theme.colors.border,
              },
            ]}
          >
            <View
              style={[
                styles.metricHeader,
              ]}
            >
              <View
                style={[
                  styles.iconCircle,
                  {
                    backgroundColor: `${m.color}1C`,
                    borderColor: `${m.color}40`,
                  },
                ]}
              >
                <Ionicons name={m.icon} size={17} color={m.color} />
              </View>
              <Text
                style={[
                  styles.metricValue,
                  {
                    color: theme.colors.primaryText,
                    fontFamily: theme.fontFamily.persianBold,
                  },
                ]}
              >
                {m.value}
              </Text>
            </View>
            <Text
              style={[
                theme.typography.caption,
                styles.metricLabel,
                { color: theme.colors.secondaryText },
              ]}
            >
              {m.label}
            </Text>
          </View>
        ))}
      </View>

      {/* Achievements / Badges Section */}
      <Card variant="outlined" padding="lg">
        <View style={styles.badgesHeader}>
          <View style={styles.badgeHeaderStart}>
            <Ionicons
              name="trophy-outline"
              size={17}
              color={theme.colors.goldenAccent}
            />
            <Text
              style={[
                theme.typography.titleMedium,
                { color: theme.colors.primaryText },
              ]}
            >
              نشان‌های علمی
            </Text>
          </View>
          <Text
            style={[
              theme.typography.caption,
              { color: theme.colors.secondaryText },
            ]}
          >
            {toPersianDigits(unlockedCount)} از {toPersianDigits(totalAchievements)} باز شده
          </Text>
        </View>

        <View style={styles.badgesRow}>
          {progress.achievements.map((ach) => {
            const isUnlocked = ach.unlockedAt !== null;
            const isSelected = selectedAchievement?.id === ach.id;
            return (
              <Pressable
                key={ach.id}
                onPress={() => setSelectedAchievement(isSelected ? null : ach)}
                style={({ pressed }) => [
                  styles.badgeItem,
                  !isUnlocked && styles.badgeItemLocked,
                  pressed && { opacity: 0.8 },
                ]}
                accessibilityRole="button"
                accessibilityState={{ selected: isSelected }}
                accessibilityLabel={`${ach.titleFa}، ${isUnlocked ? 'کسب شده' : 'قفل شده'}`}
              >
                <View
                  style={[
                    styles.badgeIconBox,
                    {
                      backgroundColor: isUnlocked
                        ? theme.colors.accentSoft
                        : theme.colors.surfaceSubtle,
                      borderColor: isSelected
                        ? theme.colors.goldenAccent
                        : isUnlocked
                        ? theme.colors.accentBorder
                        : theme.colors.border,
                    },
                  ]}
                >
                  <Ionicons
                    name={ach.icon as keyof typeof Ionicons.glyphMap}
                    size={20}
                    color={
                      isUnlocked ? theme.colors.accent : theme.colors.mutedText
                    }
                  />
                  {isUnlocked ? (
                    <View
                      style={[
                        styles.unlockedDot,
                        {
                          backgroundColor: theme.colors.accent,
                          borderColor: theme.colors.surface,
                        },
                      ]}
                    >
                      <Ionicons
                        name="checkmark"
                        size={9}
                        color={theme.colors.inverseText}
                      />
                    </View>
                  ) : null}
                </View>
                <Text
                  style={[
                    styles.badgeTitle,
                    {
                      color: isUnlocked
                        ? theme.colors.primaryText
                        : theme.colors.mutedText,
                      fontFamily: theme.fontFamily.persianMedium,
                    },
                  ]}
                  numberOfLines={1}
                >
                  {ach.titleFa}
                </Text>
              </Pressable>
            );
          })}
        </View>

        {selectedAchievement ? (
          <View
            style={[
              styles.achievementDetailBox,
              {
                backgroundColor: theme.colors.surfaceSubtle,
                borderColor: selectedAchievement.unlockedAt
                  ? theme.colors.accentBorder
                  : theme.colors.border,
              },
            ]}
          >
            <View style={styles.detailHeader}>
              <Ionicons
                name={
                  selectedAchievement.unlockedAt
                    ? 'ribbon-outline'
                    : 'lock-closed-outline'
                }
                size={15}
                color={
                  selectedAchievement.unlockedAt
                    ? theme.colors.accent
                    : theme.colors.mutedText
                }
              />
              <Text
                style={[
                  theme.typography.subtitle,
                  { color: theme.colors.primaryText, flex: 1, textAlign: 'right' },
                ]}
              >
                {selectedAchievement.titleFa}
              </Text>
              <Text
                style={[
                  theme.typography.caption,
                  {
                    color: selectedAchievement.unlockedAt
                      ? theme.colors.accent
                      : theme.colors.mutedText,
                  },
                ]}
              >
                {selectedAchievement.unlockedAt ? 'کسب شده' : 'قفل شده'}
              </Text>
            </View>
            <Text
              style={[
                theme.typography.bodySmall,
                { color: theme.colors.secondaryText, textAlign: 'right' },
              ]}
            >
              {selectedAchievement.descriptionFa}
            </Text>
          </View>
        ) : null}
      </Card>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    gap: 12,
    marginBottom: 8,
  },
  overviewHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  overviewTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  overviewCopy: {
    flex: 1,
  },
  overviewIconCircle: {
    width: 40,
    height: 40,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  percentPill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    borderWidth: 1,
  },
  percentPillText: {
    fontSize: 12,
  },
  progressBarTrack: {
    height: 7,
    borderRadius: 999,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    borderRadius: 999,
  },
  onboardingBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 12,
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
  },
  metricsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    justifyContent: 'space-between',
  },
  metricCard: {
    width: '48.7%',
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    gap: 6,
  },
  metricHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  iconCircle: {
    width: 32,
    height: 32,
    borderRadius: 9,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  metricValue: {
    fontSize: 17,
  },
  metricLabel: {
    textAlign: 'right',
  },
  badgesHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  badgeHeaderStart: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  badgesRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 6,
  },
  badgeItem: {
    alignItems: 'center',
    flex: 1,
    paddingVertical: 4,
  },
  badgeItemLocked: {
    opacity: 0.65,
  },
  badgeIconBox: {
    width: 44,
    height: 44,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.25,
    marginBottom: 5,
    position: 'relative',
  },
  unlockedDot: {
    position: 'absolute',
    bottom: -3,
    right: -3,
    width: 15,
    height: 15,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
  },
  badgeTitle: {
    fontSize: 9.5,
    textAlign: 'center',
  },
  achievementDetailBox: {
    marginTop: 12,
    padding: 11,
    borderRadius: 10,
    borderWidth: 1,
    gap: 4,
  },
  detailHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
});
