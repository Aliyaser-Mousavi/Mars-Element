import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Button, Card } from '@/components';
import { QuizQuestion } from '@/services/quizGeneratorService';
import { useTheme } from '@/theme';
import { toPersianDigits } from '@/utils/rtl';

interface QuizResultViewProps {
  questions: QuizQuestion[];
  userAnswers: Record<string, string>;
  onRestart: () => void;
  onBackToDashboard: () => void;
}

export const QuizResultView: React.FC<QuizResultViewProps> = ({
  questions,
  userAnswers,
  onRestart,
  onBackToDashboard,
}) => {
  const theme = useTheme();
  const total = questions.length;
  const correctCount = questions.filter(
    (q) => userAnswers[q.id] === q.correctAnswer
  ).length;
  const wrongCount = total - correctCount;
  const percentage = total > 0 ? Math.round((correctCount / total) * 100) : 0;

  const isExcellent = percentage >= 80;
  const isGood = percentage >= 50;

  const badgeBg = isExcellent
    ? theme.colors.semantic.warningSoft
    : isGood
    ? theme.colors.semantic.successSoft
    : theme.colors.semantic.errorSoft;

  const badgeColor = isExcellent
    ? theme.colors.goldenAccent
    : isGood
    ? theme.colors.accent
    : theme.colors.semantic.error;

  return (
    <View style={styles.container}>
      {/* Score Summary */}
      <Card
        variant="elevated"
        accentColor={badgeColor}
        accentPosition="top"
        padding="xl"
        style={styles.scoreBox}
      >
        <View
          style={[
            styles.trophyIcon,
            { backgroundColor: badgeBg, borderColor: `${badgeColor}50` },
          ]}
        >
          <Ionicons
            name={
              isExcellent
                ? 'trophy-outline'
                : isGood
                ? 'medal-outline'
                : 'refresh-circle-outline'
            }
            size={36}
            color={badgeColor}
          />
        </View>

        <Text
          style={[
            theme.typography.sectionHeading,
            { color: theme.colors.primaryText, textAlign: 'center' },
          ]}
        >
          {isExcellent
            ? 'عملکرد درخشان و دقیق!'
            : isGood
            ? 'عملکرد خوب — با تمرین تسلط بیشتری می‌یابید'
            : 'نیاز به مرور و تمرین بیشتر'}
        </Text>

        <Text
          style={[
            styles.percentageText,
            {
              color: badgeColor,
              fontFamily: theme.fontFamily.persianBold,
            },
          ]}
        >
          {toPersianDigits(percentage)}٪
        </Text>

        <View style={styles.statsPillRow}>
          <View
            style={[
              styles.statPill,
              {
                backgroundColor: theme.colors.semantic.successSoft,
                borderColor: `${theme.colors.semantic.success}55`,
              },
            ]}
          >
            <Ionicons
              name="checkmark-circle"
              size={15}
              color={theme.colors.semantic.success}
            />
            <Text
              style={[
                styles.statPillText,
                {
                  color: theme.colors.semantic.success,
                  fontFamily: theme.fontFamily.persianBold,
                },
              ]}
            >
              {toPersianDigits(correctCount)} درست
            </Text>
          </View>

          <View
            style={[
              styles.statPill,
              {
                backgroundColor: theme.colors.semantic.errorSoft,
                borderColor: `${theme.colors.semantic.error}55`,
              },
            ]}
          >
            <Ionicons
              name="close-circle"
              size={15}
              color={theme.colors.semantic.error}
            />
            <Text
              style={[
                styles.statPillText,
                {
                  color: theme.colors.semantic.error,
                  fontFamily: theme.fontFamily.persianBold,
                },
              ]}
            >
              {toPersianDigits(wrongCount)} نادرست
            </Text>
          </View>

          <View
            style={[
              styles.statPill,
              {
                backgroundColor: theme.colors.surfaceSubtle,
                borderColor: theme.colors.border,
              },
            ]}
          >
            <Ionicons
              name="layers-outline"
              size={15}
              color={theme.colors.secondaryText}
            />
            <Text
              style={[
                styles.statPillText,
                {
                  color: theme.colors.primaryText,
                  fontFamily: theme.fontFamily.persianBold,
                },
              ]}
            >
              کل: {toPersianDigits(total)}
            </Text>
          </View>
        </View>
      </Card>

      {/* Answer Review */}
      <View style={styles.reviewHeaderRow}>
        <Ionicons
          name="reader-outline"
          size={17}
          color={theme.colors.accent}
        />
        <Text
          style={[
            theme.typography.titleMedium,
            { color: theme.colors.primaryText },
          ]}
        >
          مرور پاسخ‌ها و تحلیل علمی
        </Text>
      </View>

      <View style={styles.reviewList}>
        {questions.map((q, idx) => {
          const userAns = userAnswers[q.id];
          const isCorrect = userAns === q.correctAnswer;
          const statusColor = isCorrect
            ? theme.colors.semantic.success
            : theme.colors.semantic.error;

          return (
            <Card
              key={q.id}
              variant="outlined"
              accentColor={statusColor}
              accentPosition="start"
              padding="md"
              style={styles.reviewCard}
            >
              <View style={styles.qHeader}>
                <Text
                  style={[
                    theme.typography.caption,
                    { color: theme.colors.mutedText },
                  ]}
                >
                  پرسش {toPersianDigits(idx + 1)}
                </Text>
                <View style={styles.statusBadge}>
                  <Ionicons
                    name={isCorrect ? 'checkmark-circle' : 'close-circle'}
                    size={16}
                    color={statusColor}
                  />
                  <Text
                    style={[
                      theme.typography.caption,
                      {
                        color: statusColor,
                        fontFamily: theme.fontFamily.persianBold,
                      },
                    ]}
                  >
                    {isCorrect ? 'صحیح' : 'نادرست'}
                  </Text>
                </View>
              </View>

              <Text
                style={[
                  theme.typography.subtitle,
                  { color: theme.colors.primaryText, textAlign: 'right' },
                ]}
              >
                {q.promptFa}
              </Text>

              <View
                style={[
                  styles.answersBox,
                  {
                    backgroundColor: theme.colors.surfaceSubtle,
                    borderColor: theme.colors.borderSubtle,
                  },
                ]}
              >
                <View style={styles.answerRow}>
                  <Text
                    style={[
                      theme.typography.caption,
                      { color: theme.colors.secondaryText },
                    ]}
                  >
                    پاسخ شما:
                  </Text>
                  <Text
                    style={[
                      theme.typography.bodySmall,
                      {
                        color: statusColor,
                        fontFamily: theme.fontFamily.persianBold,
                      },
                    ]}
                  >
                    {userAns || 'بدون پاسخ'}
                  </Text>
                </View>

                {!isCorrect ? (
                  <View
                    style={[
                      styles.answerRow,
                      {
                        borderTopWidth: 1,
                        borderTopColor: theme.colors.separator,
                        paddingTop: 6,
                        marginTop: 6,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        theme.typography.caption,
                        { color: theme.colors.secondaryText },
                      ]}
                    >
                      پاسخ صحیح:
                    </Text>
                    <Text
                      style={[
                        theme.typography.bodySmall,
                        {
                          color: theme.colors.semantic.success,
                          fontFamily: theme.fontFamily.persianBold,
                        },
                      ]}
                    >
                      {q.correctAnswer}
                    </Text>
                  </View>
                ) : null}
              </View>

              <View style={styles.explanationRow}>
                <Ionicons
                  name="information-circle-outline"
                  size={15}
                  color={theme.colors.accent}
                />
                <Text
                  style={[
                    theme.typography.bodySmall,
                    {
                      color: theme.colors.secondaryText,
                      flex: 1,
                      textAlign: 'right',
                    },
                  ]}
                >
                  {q.explanationFa}
                </Text>
              </View>
            </Card>
          );
        })}
      </View>

      {/* Bottom Actions */}
      <View style={styles.btnRow}>
        <Button
          title="شروع مجدد آزمون"
          variant="primary"
          size="lg"
          onPress={onRestart}
          icon={
            <Ionicons
              name="refresh-outline"
              size={18}
              color={theme.colors.inverseText}
            />
          }
        />
        <Button
          title="بازگشت به مرکز آموزش"
          variant="secondary"
          size="lg"
          onPress={onBackToDashboard}
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    gap: 14,
    paddingBottom: 24,
  },
  scoreBox: {
    alignItems: 'center',
    gap: 8,
  },
  trophyIcon: {
    width: 68,
    height: 68,
    borderRadius: 34,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  percentageText: {
    fontSize: 38,
    lineHeight: 46,
  },
  statsPillRow: {
    flexDirection: 'row',
    gap: 8,
    justifyContent: 'center',
    flexWrap: 'wrap',
    marginTop: 4,
  },
  statPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
  },
  statPillText: {
    fontSize: 12,
  },
  reviewHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 4,
  },
  reviewList: {
    gap: 10,
  },
  reviewCard: {
    gap: 8,
  },
  qHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  answersBox: {
    borderRadius: 8,
    padding: 10,
    borderWidth: 1,
  },
  answerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  explanationRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 6,
  },
  btnRow: {
    marginTop: 6,
    gap: 10,
  },
});
