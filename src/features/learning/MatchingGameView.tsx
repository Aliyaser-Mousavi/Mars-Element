import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Button, Card } from '@/components';
import { elementRepository } from '@/services/elementService';
import { useTheme } from '@/theme';
import { toPersianDigits } from '@/utils/rtl';

interface MatchingGameViewProps {
  onBack: () => void;
  onFinish: (correctMatches: number, totalAttempts: number) => Promise<void> | void;
}

interface MatchPairItem {
  id: string;
  atomicNumber: number;
  label: string;
  type: 'name' | 'symbol';
}

const PAIRS_COUNT = 6;

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function createBoardItems(): MatchPairItem[] {
  const all = elementRepository.getAllElements();
  const chosen = shuffle(all.filter((e) => e.identity.atomicNumber <= 36)).slice(
    0,
    PAIRS_COUNT
  );

  const cards: MatchPairItem[] = [];
  chosen.forEach((el) => {
    cards.push({
      id: `name-${el.identity.atomicNumber}`,
      atomicNumber: el.identity.atomicNumber,
      label: el.identity.nameFa,
      type: 'name',
    });
    cards.push({
      id: `sym-${el.identity.atomicNumber}`,
      atomicNumber: el.identity.atomicNumber,
      label: el.identity.symbol,
      type: 'symbol',
    });
  });

  return shuffle(cards);
}

export const MatchingGameView: React.FC<MatchingGameViewProps> = ({
  onBack,
  onFinish,
}) => {
  const theme = useTheme();
  const [items, setItems] = useState<MatchPairItem[]>(() => createBoardItems());
  const [selectedItem, setSelectedItem] = useState<MatchPairItem | null>(null);
  const [matchedIds, setMatchedIds] = useState<string[]>([]);
  const [wrongPair, setWrongPair] = useState<[string, string] | null>(null);
  const [movesCount, setMovesCount] = useState(0);

  const hasRecordedRef = useRef(false);
  const wrongTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (wrongTimerRef.current) {
        clearTimeout(wrongTimerRef.current);
      }
    };
  }, []);

  const handleRestart = useCallback(() => {
    if (wrongTimerRef.current) {
      clearTimeout(wrongTimerRef.current);
    }
    hasRecordedRef.current = false;
    setWrongPair(null);
    setSelectedItem(null);
    setMatchedIds([]);
    setMovesCount(0);
    setItems(createBoardItems());
  }, []);

  const handleCardPress = (item: MatchPairItem) => {
    if (matchedIds.includes(item.id) || wrongPair) return;
    if (selectedItem?.id === item.id) {
      setSelectedItem(null);
      return;
    }

    if (!selectedItem) {
      setSelectedItem(item);
      return;
    }

    const nextMoves = movesCount + 1;
    setMovesCount(nextMoves);

    if (
      selectedItem.atomicNumber === item.atomicNumber &&
      selectedItem.type !== item.type
    ) {
      const newMatched = [...matchedIds, selectedItem.id, item.id];
      setMatchedIds(newMatched);
      setSelectedItem(null);

      if (
        newMatched.length === items.length &&
        items.length > 0 &&
        !hasRecordedRef.current
      ) {
        hasRecordedRef.current = true;
        onFinish(PAIRS_COUNT, Math.max(nextMoves, PAIRS_COUNT));
      }
    } else {
      setWrongPair([selectedItem.id, item.id]);
      wrongTimerRef.current = setTimeout(() => {
        setWrongPair(null);
        setSelectedItem(null);
      }, 650);
    }
  };

  const isGameOver = matchedIds.length === items.length && items.length > 0;
  const matchedPairsCount = Math.floor(matchedIds.length / 2);
  const accuracyPercent =
    movesCount > 0 ? Math.round((PAIRS_COUNT / movesCount) * 100) : 100;

  return (
    <View style={styles.container}>
      {/* Status & Controls Bar */}
      <View style={styles.header}>
        <View style={styles.statsCluster}>
          <View
            style={[
              styles.statBadge,
              {
                backgroundColor: theme.colors.surface,
                borderColor: theme.colors.border,
              },
            ]}
          >
            <Ionicons
              name="git-merge-outline"
              size={14}
              color={theme.colors.accent}
            />
            <Text
              style={[
                theme.typography.caption,
                { color: theme.colors.primaryText },
              ]}
            >
              {toPersianDigits(matchedPairsCount)} از {toPersianDigits(PAIRS_COUNT)} جفت
            </Text>
          </View>

          <View
            style={[
              styles.statBadge,
              {
                backgroundColor: theme.colors.surface,
                borderColor: theme.colors.border,
              },
            ]}
          >
            <Ionicons
              name="finger-print-outline"
              size={14}
              color={theme.colors.goldenAccent}
            />
            <Text
              style={[
                theme.typography.caption,
                { color: theme.colors.primaryText },
              ]}
            >
              {toPersianDigits(movesCount)} حرکت
            </Text>
          </View>
        </View>

        <Pressable
          onPress={handleRestart}
          hitSlop={theme.interactive.hitSlopSm}
          style={({ pressed }) => [
            styles.resetPill,
            {
              backgroundColor: pressed
                ? theme.colors.surfaceElevated
                : theme.colors.surface,
              borderColor: theme.colors.border,
            },
          ]}
          accessibilityRole="button"
          accessibilityLabel="چیدمان جدید کارت‌ها"
        >
          <Ionicons
            name="refresh-outline"
            size={14}
            color={theme.colors.secondaryText}
          />
          <Text
            style={[
              theme.typography.caption,
              { color: theme.colors.secondaryText },
            ]}
          >
            شروع مجدد
          </Text>
        </Pressable>
      </View>

      <Text
        style={[
          theme.typography.bodySmall,
          { color: theme.colors.secondaryText, textAlign: 'right' },
        ]}
      >
        نام فارسی هر عنصر را به نماد شیمیایی متناظر آن متصل کنید:
      </Text>

      {/* 3x4 Responsive Matching Grid */}
      <View style={styles.grid}>
        {items.map((it) => {
          const isMatched = matchedIds.includes(it.id);
          const isSelected = selectedItem?.id === it.id;
          const isWrong =
            wrongPair !== null &&
            (wrongPair[0] === it.id || wrongPair[1] === it.id);

          let cardBg = theme.colors.surface;
          let cardBorder = theme.colors.border;
          let textColor = theme.colors.primaryText;

          if (isMatched) {
            cardBg = theme.colors.semantic.successSoft;
            cardBorder = theme.colors.semantic.success;
            textColor = theme.colors.semantic.success;
          } else if (isWrong) {
            cardBg = theme.colors.semantic.errorSoft;
            cardBorder = theme.colors.semantic.error;
            textColor = theme.colors.semantic.error;
          } else if (isSelected) {
            cardBg = theme.colors.surfaceElevated;
            cardBorder = theme.colors.accent;
            textColor = theme.colors.accent;
          }

          return (
            <Pressable
              key={it.id}
              disabled={isMatched}
              onPress={() => handleCardPress(it)}
              style={({ pressed }) => [
                styles.card,
                {
                  backgroundColor: cardBg,
                  borderColor: cardBorder,
                },
                isMatched && styles.cardMatched,
                isSelected && theme.shadows.glow,
                pressed &&
                  !isMatched && {
                    opacity: 0.85,
                    transform: [{ scale: 0.96 }],
                  },
              ]}
              accessibilityRole="button"
              accessibilityState={{ selected: isSelected, disabled: isMatched }}
              accessibilityLabel={it.label}
            >
              <View style={styles.cardTypeTag}>
                <Text
                  style={[
                    styles.cardTypeText,
                    {
                      color: isMatched
                        ? theme.colors.semantic.success
                        : theme.colors.mutedText,
                      fontFamily: theme.fontFamily.persianMedium,
                    },
                  ]}
                >
                  {it.type === 'symbol' ? 'نماد' : 'نام'}
                </Text>
                {isMatched ? (
                  <Ionicons
                    name="checkmark-circle"
                    size={13}
                    color={theme.colors.semantic.success}
                  />
                ) : null}
              </View>

              <Text
                style={[
                  it.type === 'symbol'
                    ? [
                        theme.typography.elementSymbol,
                        styles.symbolText,
                      ]
                    : [
                        styles.nameText,
                        { fontFamily: theme.fontFamily.persianBold },
                      ],
                  { color: textColor },
                ]}
                numberOfLines={1}
              >
                {it.label}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {/* Completion Summary Card (remains visible until user chooses next action) */}
      {isGameOver ? (
        <Card
          variant="elevated"
          accentColor={theme.colors.accent}
          accentPosition="top"
          padding="lg"
          style={styles.winCard}
        >
          <View
            style={[
              styles.winIconCircle,
              {
                backgroundColor: theme.colors.semantic.warningSoft,
                borderColor: `${theme.colors.goldenAccent}55`,
              },
            ]}
          >
            <Ionicons
              name="trophy-outline"
              size={28}
              color={theme.colors.goldenAccent}
            />
          </View>

          <Text
            style={[
              theme.typography.sectionHeading,
              { color: theme.colors.primaryText, textAlign: 'center' },
            ]}
          >
            تمامی جفت‌ها با موفقیت تطبیق داده شدند
          </Text>

          <Text
            style={[
              theme.typography.bodySmall,
              { color: theme.colors.secondaryText, textAlign: 'center' },
            ]}
          >
            امتیاز ثبت‌شده: {toPersianDigits(PAIRS_COUNT)} جفت درست در{' '}
            {toPersianDigits(movesCount)} حرکت (دقت{' '}
            {toPersianDigits(accuracyPercent)}٪)
          </Text>

          <View style={styles.winActions}>
            <Button
              title="بازی جدید"
              variant="primary"
              size="md"
              onPress={handleRestart}
              style={styles.winActionBtn}
              icon={
                <Ionicons
                  name="refresh-outline"
                  size={16}
                  color={theme.colors.inverseText}
                />
              }
            />
            <Button
              title="بازگشت به آموزش"
              variant="secondary"
              size="md"
              onPress={onBack}
              style={styles.winActionBtn}
            />
          </View>
        </Card>
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    gap: 12,
    paddingBottom: 24,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
  },
  statsCluster: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  statBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
  },
  resetPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    justifyContent: 'space-between',
  },
  card: {
    width: '31.5%',
    minHeight: 84,
    borderRadius: 12,
    borderWidth: 1.25,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 8,
    position: 'relative',
  },
  cardMatched: {
    opacity: 0.78,
  },
  cardTypeTag: {
    position: 'absolute',
    top: 6,
    left: 7,
    right: 7,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  cardTypeText: {
    fontSize: 9,
  },
  nameText: {
    fontSize: 13,
    textAlign: 'center',
    marginTop: 8,
  },
  symbolText: {
    fontSize: 22,
    lineHeight: 26,
    textAlign: 'center',
    marginTop: 8,
  },
  winCard: {
    marginTop: 6,
    alignItems: 'center',
    gap: 10,
  },
  winIconCircle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  winActions: {
    flexDirection: 'row',
    gap: 8,
    width: '100%',
    marginTop: 4,
  },
  winActionBtn: {
    flex: 1,
  },
});
