import React, { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, {
  Easing,
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { Button } from '@/components';
import { CATEGORY_COLOR_MAP } from '@/constants/colors';
import { ELEMENT_CATEGORIES } from '@/constants/element-categories';
import { useTheme } from '@/theme';
import { ChemicalElement } from '@/types/element';
import { formatAtomicMass } from '@/utils/format';
import { ltrStyle, toPersianDigits } from '@/utils/rtl';

interface FlashcardViewProps {
  element: ChemicalElement;
  isKnown: boolean;
  onMarkKnown: () => void;
  onNext: () => void;
  onPrev: () => void;
  currentIndex: number;
  totalCards: number;
}

export const FlashcardView: React.FC<FlashcardViewProps> = ({
  element,
  isKnown,
  onMarkKnown,
  onNext,
  onPrev,
  currentIndex,
  totalCards,
}) => {
  const theme = useTheme();
  const [isFlipped, setIsFlipped] = useState(false);
  const flipProgress = useSharedValue(0);

  // Reset card to front side whenever user navigates to a different card
  useEffect(() => {
    setIsFlipped(false);
    flipProgress.value = withTiming(0, { duration: 160 });
  }, [currentIndex, element.identity.atomicNumber, flipProgress]);

  const categoryColor =
    CATEGORY_COLOR_MAP[element.classification.category] || theme.colors.accent;
  const categoryMeta = ELEMENT_CATEGORIES[element.classification.category];
  const progressRatio = totalCards > 0 ? (currentIndex + 1) / totalCards : 0;

  const handleFlip = () => {
    const next = !isFlipped;
    setIsFlipped(next);
    flipProgress.value = withTiming(next ? 1 : 0, {
      duration: 280,
      easing: Easing.out(Easing.cubic),
    });
  };

  const cardMotionStyle = useAnimatedStyle(() => {
    const scale = interpolate(flipProgress.value, [0, 0.5, 1], [1, 0.96, 1]);
    return {
      transform: [{ scale }],
    };
  });

  return (
    <View style={styles.container}>
      {/* Counter & Mastery Header */}
      <View style={styles.headerBox}>
        <View style={styles.counterRow}>
          <View style={styles.counterBadge}>
            <Ionicons
              name="albums-outline"
              size={16}
              color={theme.colors.accent}
            />
            <Text
              style={[
                theme.typography.subtitle,
                { color: theme.colors.primaryText },
              ]}
            >
              کارت {toPersianDigits(currentIndex + 1)} از{' '}
              {toPersianDigits(totalCards)}
            </Text>
          </View>

          {isKnown ? (
            <View
              style={[
                styles.knownBadge,
                {
                  backgroundColor: theme.colors.accentSoft,
                  borderColor: theme.colors.accentBorder,
                },
              ]}
            >
              <Ionicons
                name="checkmark-circle"
                size={14}
                color={theme.colors.accent}
              />
              <Text
                style={[
                  styles.knownText,
                  {
                    color: theme.colors.accent,
                    fontFamily: theme.fontFamily.persianBold,
                  },
                ]}
              >
                ثبت‌شده در یادگرفته‌ها
              </Text>
            </View>
          ) : null}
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
                width: `${Math.max(progressRatio * 100, 1)}%`,
                backgroundColor: categoryColor,
              },
            ]}
          />
        </View>
      </View>

      {/* Interactive Flip / Reveal Card */}
      <Animated.View style={cardMotionStyle}>
        <Pressable
          onPress={handleFlip}
          style={({ pressed }) => [
            styles.card,
            {
              backgroundColor: theme.colors.surface,
              borderColor: isFlipped
                ? `${categoryColor}90`
                : theme.colors.borderStrong,
            },
            pressed && { opacity: 0.93 },
          ]}
          accessibilityRole="button"
          accessibilityLabel={
            isFlipped
              ? `${element.identity.nameFa}، لمس برای بازگشت به روی کارت`
              : `کارت ${element.identity.symbol}، لمس برای مشاهده مشخصات`
          }
        >
          <View
            style={[styles.cardAccentBar, { backgroundColor: categoryColor }]}
          />

          {!isFlipped ? (
            <View style={styles.cardFront}>
              <View
                style={[
                  styles.tilePreview,
                  {
                    borderColor: `${categoryColor}75`,
                    backgroundColor: `${categoryColor}16`,
                  },
                ]}
              >
                <Text
                  style={[
                    theme.typography.atomicNumber,
                    styles.tileNumber,
                    { color: categoryColor },
                  ]}
                >
                  {element.identity.atomicNumber}
                </Text>
                <Text
                  style={[
                    theme.typography.elementSymbol,
                    styles.tileSymbol,
                    { color: theme.colors.primaryText },
                  ]}
                >
                  {element.identity.symbol}
                </Text>
                <Text
                  style={[
                    theme.typography.caption,
                    styles.tileNameFa,
                    { color: theme.colors.secondaryText },
                  ]}
                >
                  {element.identity.nameFa}
                </Text>
              </View>

              <View
                style={[
                  styles.categoryHintBadge,
                  {
                    backgroundColor: `${categoryColor}1A`,
                    borderColor: `${categoryColor}45`,
                  },
                ]}
              >
                <View
                  style={[styles.categoryDot, { backgroundColor: categoryColor }]}
                />
                <Text
                  style={[
                    styles.categoryHintText,
                    {
                      color: categoryColor,
                      fontFamily: theme.fontFamily.persianSemiBold,
                    },
                  ]}
                >
                  {categoryMeta?.nameFa ?? element.classification.category}
                </Text>
              </View>

              <View style={styles.flipPromptRow}>
                <Ionicons
                  name="sync-outline"
                  size={15}
                  color={theme.colors.mutedText}
                />
                <Text
                  style={[
                    theme.typography.bodySmall,
                    { color: theme.colors.secondaryText },
                  ]}
                >
                  برای مشاهده مشخصات علمی کارت را لمس کنید
                </Text>
              </View>
            </View>
          ) : (
            <View style={styles.cardBack}>
              <View
                style={[
                  styles.backHeader,
                  { borderBottomColor: theme.colors.separator },
                ]}
              >
                <View style={styles.backHeaderTitleCol}>
                  <Text
                    style={[
                      theme.typography.pageHeading,
                      { color: theme.colors.primaryText, textAlign: 'right' },
                    ]}
                  >
                    {element.identity.nameFa}
                  </Text>
                  <Text
                    style={[
                      theme.typography.scientificValue,
                      ltrStyle,
                      { color: theme.colors.secondaryText, fontSize: 12.5 },
                    ]}
                  >
                    {element.identity.nameEn} • {element.identity.symbol} (Z ={' '}
                    {element.identity.atomicNumber})
                  </Text>
                </View>

                <View
                  style={[
                    styles.categoryPill,
                    {
                      backgroundColor: `${categoryColor}1C`,
                      borderColor: `${categoryColor}60`,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.categoryPillText,
                      {
                        color: categoryColor,
                        fontFamily: theme.fontFamily.persianSemiBold,
                      },
                    ]}
                  >
                    {categoryMeta?.nameFa ?? element.classification.category}
                  </Text>
                </View>
              </View>

              <View style={styles.factsList}>
                <View style={styles.factRow}>
                  <Text
                    style={[
                      theme.typography.bodySmall,
                      { color: theme.colors.secondaryText },
                    ]}
                  >
                    جرم اتمی استاندارد:
                  </Text>
                  <Text
                    style={[
                      theme.typography.scientificValue,
                      ltrStyle,
                      { color: theme.colors.primaryText },
                    ]}
                  >
                    {element.physicalProperties.atomicMass.value !== null
                      ? `${formatAtomicMass(
                          element.physicalProperties.atomicMass.value,
                          2
                        )} u`
                      : 'نامشخص'}
                  </Text>
                </View>

                <View style={styles.factRow}>
                  <Text
                    style={[
                      theme.typography.bodySmall,
                      { color: theme.colors.secondaryText },
                    ]}
                  >
                    موقعیت در جدول:
                  </Text>
                  <Text
                    style={[
                      theme.typography.bodySmall,
                      {
                        color: theme.colors.primaryText,
                        fontFamily: theme.fontFamily.persianSemiBold,
                      },
                    ]}
                  >
                    دوره {toPersianDigits(element.classification.period)} •{' '}
                    {element.classification.group !== null
                      ? `گروه ${toPersianDigits(element.classification.group)}`
                      : 'بلوک f'}
                  </Text>
                </View>

                <View style={styles.factRow}>
                  <Text
                    style={[
                      theme.typography.bodySmall,
                      { color: theme.colors.secondaryText },
                    ]}
                  >
                    آرایش الکترونی:
                  </Text>
                  <Text
                    style={[
                      theme.typography.chemicalFormula,
                      ltrStyle,
                      { color: theme.colors.accent, fontSize: 12.5 },
                    ]}
                  >
                    {element.atomicStructure.abbreviatedConfiguration}
                  </Text>
                </View>

                <View style={styles.factRow}>
                  <Text
                    style={[
                      theme.typography.bodySmall,
                      { color: theme.colors.secondaryText },
                    ]}
                  >
                    ظاهر:
                  </Text>
                  <Text
                    numberOfLines={2}
                    style={[
                      theme.typography.bodySmall,
                      {
                        color: theme.colors.primaryText,
                        fontFamily: theme.fontFamily.persianMedium,
                        flex: 1,
                        textAlign: 'left',
                      },
                    ]}
                  >
                    {element.physicalProperties.appearanceFa}
                  </Text>
                </View>
              </View>

              {element.additionalContent.funFactsFa.length > 0 ? (
                <View
                  style={[
                    styles.funFactBox,
                    {
                      backgroundColor: theme.colors.semantic.warningSoft,
                      borderColor: `${theme.colors.goldenAccent}45`,
                    },
                  ]}
                >
                  <View style={styles.funFactHeader}>
                    <Ionicons
                      name="sparkles-outline"
                      size={13}
                      color={theme.colors.goldenAccent}
                    />
                    <Text
                      style={[
                        styles.funFactTitle,
                        {
                          color: theme.colors.goldenAccent,
                          fontFamily: theme.fontFamily.persianBold,
                        },
                      ]}
                    >
                      نکته علمی
                    </Text>
                  </View>
                  <Text
                    style={[
                      theme.typography.bodySmall,
                      {
                        color: theme.colors.primaryText,
                        textAlign: 'right',
                      },
                    ]}
                    numberOfLines={2}
                  >
                    {element.additionalContent.funFactsFa[0]}
                  </Text>
                </View>
              ) : null}

              <View style={styles.flipBackHintRow}>
                <Ionicons
                  name="refresh-outline"
                  size={13}
                  color={theme.colors.mutedText}
                />
                <Text
                  style={[
                    theme.typography.caption,
                    { color: theme.colors.mutedText },
                  ]}
                >
                  لمس برای بازگشت به روی کارت
                </Text>
              </View>
            </View>
          )}
        </Pressable>
      </Animated.View>

      {/* Navigation & Known Action Controls */}
      <View style={styles.actionsRow}>
        <Button
          title="قبلی"
          variant="secondary"
          size="md"
          onPress={onPrev}
          icon={
            <Ionicons
              name="arrow-forward-outline"
              size={17}
              color={theme.colors.accent}
            />
          }
          style={styles.navButton}
        />

        <Button
          title={isKnown ? 'بلدم ✓' : 'یاد گرفتم'}
          variant={isKnown ? 'tonal' : 'primary'}
          size="md"
          onPress={onMarkKnown}
          disabled={isKnown}
          icon={
            <Ionicons
              name={isKnown ? 'checkmark-circle' : 'checkmark-circle-outline'}
              size={17}
              color={isKnown ? theme.colors.accent : theme.colors.inverseText}
            />
          }
          style={styles.knownButton}
        />

        <Button
          title="بعدی"
          variant="secondary"
          size="md"
          onPress={onNext}
          iconPosition="end"
          icon={
            <Ionicons
              name="arrow-back-outline"
              size={17}
              color={theme.colors.accent}
            />
          }
          style={styles.navButton}
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'space-between',
    gap: 14,
    paddingBottom: 8,
  },
  headerBox: {
    gap: 8,
  },
  counterRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  counterBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  knownBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: 999,
    borderWidth: 1,
  },
  knownText: {
    fontSize: 10.5,
  },
  progressBarTrack: {
    height: 5,
    borderRadius: 999,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    borderRadius: 999,
  },
  card: {
    borderRadius: 16,
    borderWidth: 1.25,
    minHeight: 320,
    padding: 20,
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
  cardAccentBar: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 3,
  },
  cardFront: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: 16,
    width: '100%',
    paddingVertical: 12,
  },
  tilePreview: {
    width: 128,
    height: 140,
    borderWidth: 1.5,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 12,
    position: 'relative',
  },
  tileNumber: {
    fontSize: 14,
    position: 'absolute',
    top: 8,
    left: 10,
  },
  tileSymbol: {
    fontSize: 44,
    lineHeight: 50,
    marginTop: 6,
  },
  tileNameFa: {
    fontSize: 12.5,
    marginTop: 4,
  },
  categoryHintBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 999,
    borderWidth: 1,
  },
  categoryDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  categoryHintText: {
    fontSize: 11.5,
  },
  flipPromptRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  cardBack: {
    width: '100%',
    gap: 10,
  },
  backHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingBottom: 10,
    borderBottomWidth: 1,
    gap: 8,
  },
  backHeaderTitleCol: {
    flex: 1,
    alignItems: 'flex-start',
  },
  categoryPill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    borderWidth: 1,
  },
  categoryPillText: {
    fontSize: 10.5,
  },
  factsList: {
    gap: 9,
  },
  factRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 10,
  },
  funFactBox: {
    marginTop: 4,
    padding: 10,
    borderRadius: 10,
    borderWidth: 1,
    gap: 4,
  },
  funFactHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  funFactTitle: {
    fontSize: 11,
  },
  flipBackHintRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    marginTop: 6,
  },
  actionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  navButton: {
    minWidth: 88,
  },
  knownButton: {
    flex: 1,
  },
});
