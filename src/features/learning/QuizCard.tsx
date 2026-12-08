import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Button, Card } from '@/components';
import { QuizQuestion } from '@/services/quizGeneratorService';
import { useTheme } from '@/theme';
import { ltrStyle, toPersianDigits } from '@/utils/rtl';

interface QuizCardProps {
  question: QuizQuestion;
  questionNumber: number;
  totalQuestions: number;
  selectedOption: string | null;
  hasSubmitted: boolean;
  onSelectOption: (option: string) => void;
  onSubmit: () => void;
  onNext: () => void;
}

export const QuizCard: React.FC<QuizCardProps> = ({
  question,
  questionNumber,
  totalQuestions,
  selectedOption,
  hasSubmitted,
  onSelectOption,
  onSubmit,
  onNext,
}) => {
  const theme = useTheme();
  const progressRatio = totalQuestions > 0 ? questionNumber / totalQuestions : 0;

  return (
    <Card variant="outlined" padding="lg" style={styles.card}>
      {/* Top Progress Header */}
      <View style={styles.topHeader}>
        <View style={styles.counterRow}>
          <View
            style={[
              styles.stepBadge,
              {
                backgroundColor: theme.colors.accentSoft,
                borderColor: theme.colors.accentBorder,
              },
            ]}
          >
            <Ionicons
              name="help-circle-outline"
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
              پرسش {toPersianDigits(questionNumber)} از{' '}
              {toPersianDigits(totalQuestions)}
            </Text>
          </View>

          <Text
            style={[
              theme.typography.caption,
              { color: theme.colors.secondaryText },
            ]}
          >
            {toPersianDigits(Math.round(progressRatio * 100))}٪
          </Text>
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
                width: `${Math.max(progressRatio * 100, 5)}%`,
                backgroundColor: theme.colors.accent,
              },
            ]}
          />
        </View>
      </View>

      {/* Prompt */}
      <Text
        style={[
          theme.typography.sectionHeading,
          styles.promptFa,
          { color: theme.colors.primaryText },
        ]}
      >
        {question.promptFa}
      </Text>

      {/* Target Highlight Box */}
      {question.highlightText ? (
        <View
          style={[
            styles.highlightBox,
            {
              backgroundColor: theme.colors.surfaceSubtle,
              borderColor: theme.colors.accentBorder,
            },
          ]}
        >
          <Text
            style={[
              styles.highlightText,
              {
                color: theme.colors.accent,
                fontFamily: /^[A-Za-z0-9\s]+$/.test(question.highlightText)
                  ? theme.fontFamily.latinScientific
                  : theme.fontFamily.persianBold,
              },
            ]}
          >
            {question.highlightText}
          </Text>
        </View>
      ) : null}

      {/* Options */}
      <View style={styles.optionsList}>
        {question.options.map((opt, idx) => {
          const isSelected = selectedOption === opt;
          const isCorrect = opt === question.correctAnswer;
          const isLatinOpt = /^[A-Za-z0-9\s\-,.]+$/.test(opt);

          let itemBg = theme.colors.surfaceSubtle;
          let itemBorder = theme.colors.border;
          let badgeBg = theme.colors.surfaceElevated;
          let badgeText = theme.colors.secondaryText;
          let textColor = theme.colors.primaryText;

          if (hasSubmitted) {
            if (isCorrect) {
              itemBg = theme.colors.semantic.successSoft;
              itemBorder = theme.colors.semantic.success;
              badgeBg = theme.colors.semantic.success;
              badgeText = theme.colors.inverseText;
              textColor = theme.colors.semantic.success;
            } else if (isSelected && !isCorrect) {
              itemBg = theme.colors.semantic.errorSoft;
              itemBorder = theme.colors.semantic.error;
              badgeBg = theme.colors.semantic.error;
              badgeText = theme.colors.inverseText;
              textColor = theme.colors.semantic.error;
            }
          } else if (isSelected) {
            itemBg = theme.colors.accentSoft;
            itemBorder = theme.colors.accent;
            badgeBg = theme.colors.accent;
            badgeText = theme.colors.inverseText;
            textColor = theme.colors.primaryText;
          }

          return (
            <Pressable
              key={`opt-${idx}`}
              disabled={hasSubmitted}
              onPress={() => onSelectOption(opt)}
              style={({ pressed }) => [
                styles.optionItem,
                {
                  backgroundColor: itemBg,
                  borderColor: itemBorder,
                },
                pressed &&
                  !hasSubmitted && {
                    opacity: 0.86,
                    transform: [{ scale: 0.99 }],
                  },
              ]}
              accessibilityRole="button"
              accessibilityState={{ selected: isSelected, disabled: hasSubmitted }}
            >
              <View style={[styles.optIndexBox, { backgroundColor: badgeBg }]}>
                <Text
                  style={[
                    styles.optIndexText,
                    {
                      color: badgeText,
                      fontFamily: theme.fontFamily.persianBold,
                    },
                  ]}
                >
                  {toPersianDigits(idx + 1)}
                </Text>
              </View>

              <Text
                style={[
                  styles.optionText,
                  isLatinOpt ? ltrStyle : undefined,
                  {
                    color: textColor,
                    fontFamily: isLatinOpt
                      ? theme.fontFamily.latinScientific
                      : theme.fontFamily.persianMedium,
                    textAlign: isLatinOpt ? 'left' : 'right',
                  },
                ]}
              >
                {opt}
              </Text>

              {hasSubmitted && isCorrect ? (
                <Ionicons
                  name="checkmark-circle"
                  size={20}
                  color={theme.colors.semantic.success}
                />
              ) : null}
              {hasSubmitted && isSelected && !isCorrect ? (
                <Ionicons
                  name="close-circle"
                  size={20}
                  color={theme.colors.semantic.error}
                />
              ) : null}
            </Pressable>
          );
        })}
      </View>

      {/* Scientific Explanation Callout */}
      {hasSubmitted ? (
        <View
          style={[
            styles.explanationBox,
            {
              backgroundColor: theme.colors.surfaceSubtle,
              borderStartColor: theme.colors.accent,
              borderColor: theme.colors.border,
            },
          ]}
        >
          <View style={styles.explanationHeader}>
            <Ionicons
              name="bulb-outline"
              size={16}
              color={theme.colors.accent}
            />
            <Text
              style={[
                theme.typography.subtitle,
                { color: theme.colors.primaryText },
              ]}
            >
              تحلیل علمی پاسخ
            </Text>
          </View>
          <Text
            style={[
              theme.typography.bodySmall,
              {
                color: theme.colors.secondaryText,
                textAlign: 'right',
                lineHeight: 20,
              },
            ]}
          >
            {question.explanationFa}
          </Text>
        </View>
      ) : null}

      {/* Bottom Action */}
      <View style={styles.actionRow}>
        {!hasSubmitted ? (
          <Button
            title="بررسی پاسخ"
            variant="primary"
            size="lg"
            disabled={!selectedOption}
            onPress={onSubmit}
            icon={
              <Ionicons
                name="checkmark-outline"
                size={18}
                color={
                  selectedOption
                    ? theme.colors.inverseText
                    : theme.colors.mutedText
                }
              />
            }
          />
        ) : (
          <Button
            title={
              questionNumber < totalQuestions
                ? 'پرسش بعدی'
                : 'مشاهده کارنامه آزمون'
            }
            variant="primary"
            size="lg"
            onPress={onNext}
            iconPosition="end"
            icon={
              <Ionicons
                name="arrow-back-outline"
                size={18}
                color={theme.colors.inverseText}
              />
            }
          />
        )}
      </View>
    </Card>
  );
};

const styles = StyleSheet.create({
  card: {
    marginVertical: 4,
    gap: 14,
  },
  topHeader: {
    gap: 8,
  },
  counterRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  stepBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    borderWidth: 1,
  },
  progressBarTrack: {
    height: 6,
    borderRadius: 999,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    borderRadius: 999,
  },
  promptFa: {
    textAlign: 'right',
    lineHeight: 26,
  },
  highlightBox: {
    borderWidth: 1,
    borderRadius: 12,
    paddingVertical: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  highlightText: {
    fontSize: 34,
    letterSpacing: 0.8,
  },
  optionsList: {
    gap: 10,
  },
  optionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 12,
    paddingVertical: 13,
    paddingHorizontal: 12,
    borderWidth: 1.25,
    gap: 12,
    minHeight: 50,
  },
  optIndexBox: {
    width: 26,
    height: 26,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  optIndexText: {
    fontSize: 12,
  },
  optionText: {
    fontSize: 14,
    flex: 1,
  },
  explanationBox: {
    borderRadius: 10,
    padding: 12,
    borderWidth: 1,
    borderStartWidth: 3,
    gap: 5,
  },
  explanationHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  actionRow: {
    marginTop: 2,
  },
});
