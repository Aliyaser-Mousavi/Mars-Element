import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { CATEGORY_COLOR_MAP } from '@/constants/colors';
import { useTheme } from '@/theme';
import { ElementBase, ElementCategory } from '@/types';
import { toPersianDigits } from '@/utils/rtl';
import { PeriodicCell } from './PeriodicCell';

export interface PeriodicMatrixProps {
  elements: ElementBase[];
  onSelectElement: (element: ElementBase) => void;
  selectedCategory: ElementCategory | null;
  onSelectCategory?: (category: ElementCategory | null) => void;
  selectedElementNumber?: number | null;
  cellSize?: number;
}

const GROUP_NUMBERS = Array.from({ length: 18 }, (_, i) => i + 1);
const PERIOD_NUMBERS = [1, 2, 3, 4, 5, 6, 7];

interface BlockJumpTarget {
  id: string;
  label: string;
  startGroup: number;
}

const BLOCK_JUMPS: BlockJumpTarget[] = [
  { id: 's', label: 'گروه ۱-۲ (s)', startGroup: 1 },
  { id: 'd', label: 'واسطه ۳-۱۲ (d)', startGroup: 3 },
  { id: 'p', label: 'اصلی ۱۳-۱۸ (p)', startGroup: 13 },
];

export const PeriodicMatrix: React.FC<PeriodicMatrixProps> = ({
  elements,
  onSelectElement,
  selectedCategory,
  onSelectCategory,
  selectedElementNumber,
  cellSize = 64,
}) => {
  const theme = useTheme();
  const scrollRef = useRef<React.ElementRef<typeof ScrollView>>(null);
  const initialScrollDone = useRef(false);
  const [activeJump, setActiveJump] = useState<string>('s');

  const cellGap = 4;
  const cellHeight = Math.round(cellSize * 1.18);
  const periodColWidth = 26;

  // Partition 118 elements cleanly into main 7x18 grid and f-block rows (57-71, 89-103)
  const { gridMap, lanthanides, actinides } = useMemo(() => {
    const map: Record<string, ElementBase> = {};
    const lan: ElementBase[] = [];
    const act: ElementBase[] = [];

    for (const el of elements) {
      const z = el.atomicNumber;
      if (z >= 57 && z <= 71) {
        lan.push(el);
      } else if (z >= 89 && z <= 103) {
        act.push(el);
      } else if (el.group !== null) {
        map[`${el.period}-${el.group}`] = el;
      }
    }

    lan.sort((a, b) => a.atomicNumber - b.atomicNumber);
    act.sort((a, b) => a.atomicNumber - b.atomicNumber);

    return { gridMap: map, lanthanides: lan, actinides: act };
  }, [elements]);

  const isDimmed = (el: ElementBase) => {
    if (!selectedCategory) return false;
    return el.category !== selectedCategory;
  };

  const isSelected = (el: ElementBase) => {
    return selectedElementNumber === el.atomicNumber;
  };

  // Enforce Group 1 (Hydrogen) at the left origin of the LTR periodic matrix
  const scrollToHydrogen = useCallback(() => {
    scrollRef.current?.scrollTo({ x: 0, y: 0, animated: false });
  }, []);

  useEffect(() => {
    scrollToHydrogen();
    const timer = setTimeout(scrollToHydrogen, 80);
    return () => clearTimeout(timer);
  }, [scrollToHydrogen]);

  const handleContentSizeChange = useCallback(() => {
    if (!initialScrollDone.current) {
      initialScrollDone.current = true;
      scrollToHydrogen();
    }
  }, [scrollToHydrogen]);

  const handleJumpToGroup = (jump: BlockJumpTarget) => {
    setActiveJump(jump.id);
    const targetX =
      jump.startGroup === 1
        ? 0
        : periodColWidth + cellGap + (jump.startGroup - 1) * (cellSize + cellGap);
    scrollRef.current?.scrollTo({ x: Math.max(0, targetX - 8), y: 0, animated: true });
  };

  const lanColor = CATEGORY_COLOR_MAP['lanthanide'];
  const actColor = CATEGORY_COLOR_MAP['actinide'];
  const isLanActive = selectedCategory === 'lanthanide';
  const isActActive = selectedCategory === 'actinide';

  return (
    <View
      style={[
        styles.matrixFrame,
        {
          backgroundColor: theme.colors.surfaceSubtle,
          borderColor: theme.colors.borderSubtle,
        },
      ]}
    >
      {/* Matrix Toolbar: Quick Block Navigation + LTR Direction Hint */}
      <View
        style={[
          styles.matrixToolbar,
          { borderBottomColor: theme.colors.borderSubtle },
        ]}
      >
        <View style={styles.toolbarTitleRow}>
          <Text
            style={[
              styles.toolbarLabel,
              {
                color: theme.colors.secondaryText,
                fontFamily: theme.fontFamily.persianMedium,
              },
            ]}
          >
            جهت گروه‌ها: ۱ ← ۱۸
          </Text>
        </View>

        <View style={styles.jumpGroup}>
          {BLOCK_JUMPS.map((jump) => {
            const isActive = activeJump === jump.id;
            return (
              <Pressable
                key={jump.id}
                onPress={() => handleJumpToGroup(jump)}
                style={({ pressed }) => [
                  styles.jumpChip,
                  {
                    backgroundColor: isActive
                      ? theme.colors.accentSoft
                      : theme.colors.surface,
                    borderColor: isActive
                      ? theme.colors.accentBorder
                      : theme.colors.border,
                  },
                  pressed && { opacity: 0.8 },
                ]}
                accessibilityRole="button"
                accessibilityLabel={`پرش به ${jump.label}`}
              >
                <Text
                  style={[
                    styles.jumpChipText,
                    {
                      color: isActive ? theme.colors.accent : theme.colors.secondaryText,
                      fontFamily: theme.fontFamily.persianMedium,
                    },
                  ]}
                >
                  {jump.label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      {/* Scrollable Periodic Matrix (Strictly LTR Groups 1..18) */}
      <View style={styles.matrixContainer}>
        <ScrollView
          ref={scrollRef}
          horizontal
          nestedScrollEnabled={true}
          showsHorizontalScrollIndicator={true}
          contentOffset={{ x: 0, y: 0 }}
          style={[styles.scrollHorizontal, { direction: 'ltr' }]}
          contentContainerStyle={[styles.scrollContent, { direction: 'ltr' }]}
          onContentSizeChange={handleContentSizeChange}
          onLayout={() => {
            if (!initialScrollDone.current) {
              scrollToHydrogen();
            }
          }}
        >
          <View style={styles.tableWrapper}>
            {/* Top Group Numbers Header (1 to 18) */}
            <View style={[styles.row, { marginBottom: cellGap }]}>
              <View style={[styles.periodNumberCell, { width: periodColWidth }]}>
                <Text
                  style={[
                    styles.periodHeaderLabel,
                    {
                      color: theme.colors.mutedText,
                      fontFamily: theme.fontFamily.persianMedium,
                    },
                  ]}
                >
                  دوره
                </Text>
              </View>

              {GROUP_NUMBERS.map((grp) => (
                <View
                  key={`grp-${grp}`}
                  style={[
                    styles.headerCell,
                    {
                      width: cellSize,
                      backgroundColor: theme.colors.surface,
                      borderColor: theme.colors.borderSubtle,
                    },
                  ]}
                >
                  <Text
                    style={[
                      theme.typography.atomicNumber,
                      styles.headerText,
                      { color: theme.colors.secondaryText },
                    ]}
                  >
                    {grp}
                  </Text>
                </View>
              ))}
            </View>

            {/* Periods 1 to 7 */}
            {PERIOD_NUMBERS.map((period) => (
              <View
                key={`period-${period}`}
                style={[styles.row, { marginBottom: cellGap }]}
              >
                {/* Period Axis Column */}
                <View
                  style={[
                    styles.periodNumberCell,
                    {
                      width: periodColWidth,
                      height: cellHeight,
                      backgroundColor: theme.colors.surface,
                      borderColor: theme.colors.borderSubtle,
                      borderWidth: 1,
                      borderRadius: 6,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.periodText,
                      {
                        color: theme.colors.secondaryText,
                        fontFamily: theme.fontFamily.persianBold,
                      },
                    ]}
                  >
                    {toPersianDigits(period)}
                  </Text>
                </View>

                {/* Groups 1 to 18 */}
                {GROUP_NUMBERS.map((group) => {
                  // Period 6, Group 3 -> Lanthanides Bridge (57-71)
                  if (period === 6 && group === 3) {
                    const isFBlockDimmed =
                      selectedCategory !== null && selectedCategory !== 'lanthanide';

                    return (
                      <Pressable
                        key="slot-lanthanide"
                        onPress={() =>
                          onSelectCategory?.(isLanActive ? null : 'lanthanide')
                        }
                        style={({ pressed }) => [
                          styles.placeholderCell,
                          {
                            width: cellSize,
                            height: cellHeight,
                            borderColor: isLanActive ? lanColor : `${lanColor}66`,
                            backgroundColor: isLanActive
                              ? `${lanColor}24`
                              : `${lanColor}12`,
                            opacity: isFBlockDimmed ? 0.28 : 1,
                          },
                          pressed && { opacity: 0.85, transform: [{ scale: 0.95 }] },
                        ]}
                        accessibilityRole="button"
                        accessibilityLabel="بازه لانتانیدها ۵۷ تا ۷۱"
                      >
                        <Text
                          style={[
                            theme.typography.atomicNumber,
                            styles.slotRangeText,
                            { color: lanColor },
                          ]}
                        >
                          57–71
                        </Text>
                        <Text
                          numberOfLines={1}
                          style={[
                            styles.slotNameText,
                            {
                              color: theme.colors.primaryText,
                              fontFamily: theme.fontFamily.persianSemiBold,
                            },
                          ]}
                        >
                          لانتانید
                        </Text>
                        <Text style={[styles.arrowDownText, { color: lanColor }]}>↓</Text>
                      </Pressable>
                    );
                  }

                  // Period 7, Group 3 -> Actinides Bridge (89-103)
                  if (period === 7 && group === 3) {
                    const isFBlockDimmed =
                      selectedCategory !== null && selectedCategory !== 'actinide';

                    return (
                      <Pressable
                        key="slot-actinide"
                        onPress={() =>
                          onSelectCategory?.(isActActive ? null : 'actinide')
                        }
                        style={({ pressed }) => [
                          styles.placeholderCell,
                          {
                            width: cellSize,
                            height: cellHeight,
                            borderColor: isActActive ? actColor : `${actColor}66`,
                            backgroundColor: isActActive
                              ? `${actColor}24`
                              : `${actColor}12`,
                            opacity: isFBlockDimmed ? 0.28 : 1,
                          },
                          pressed && { opacity: 0.85, transform: [{ scale: 0.95 }] },
                        ]}
                        accessibilityRole="button"
                        accessibilityLabel="بازه آکتینیدها ۸۹ تا ۱۰۳"
                      >
                        <Text
                          style={[
                            theme.typography.atomicNumber,
                            styles.slotRangeText,
                            { color: actColor },
                          ]}
                        >
                          89–103
                        </Text>
                        <Text
                          numberOfLines={1}
                          style={[
                            styles.slotNameText,
                            {
                              color: theme.colors.primaryText,
                              fontFamily: theme.fontFamily.persianSemiBold,
                            },
                          ]}
                        >
                          آکتینید
                        </Text>
                        <Text style={[styles.arrowDownText, { color: actColor }]}>↓</Text>
                      </Pressable>
                    );
                  }

                  const el = gridMap[`${period}-${group}`];
                  if (!el) {
                    return (
                      <View
                        key={`empty-${period}-${group}`}
                        style={{ width: cellSize, height: cellHeight }}
                      />
                    );
                  }

                  return (
                    <PeriodicCell
                      key={`cell-${el.atomicNumber}`}
                      element={el}
                      onPress={onSelectElement}
                      isDimmed={isDimmed(el)}
                      isSelected={isSelected(el)}
                      size={cellSize}
                    />
                  );
                })}
              </View>
            ))}

            {/* Divider between main block and f-block */}
            <View style={styles.fBlockSeparator}>
              <View
                style={[styles.separatorLine, { backgroundColor: theme.colors.borderSubtle }]}
              />
              <View
                style={[
                  styles.fBlockBadge,
                  {
                    backgroundColor: theme.colors.surface,
                    borderColor: theme.colors.border,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.fBlockBadgeText,
                    {
                      color: theme.colors.secondaryText,
                      fontFamily: theme.fontFamily.persianMedium,
                    },
                  ]}
                >
                  بلوک f — لانتانیدها و آکتینیدها
                </Text>
              </View>
              <View
                style={[styles.separatorLine, { backgroundColor: theme.colors.borderSubtle }]}
              />
            </View>

            {/* Lanthanides Row (57-71) aligned with Group 3 */}
            <View style={[styles.row, { marginBottom: cellGap }]}>
              <Pressable
                onPress={() => onSelectCategory?.(isLanActive ? null : 'lanthanide')}
                style={[
                  styles.fBlockLabelCell,
                  {
                    width: periodColWidth + cellSize * 2 + cellGap * 2,
                    height: cellHeight,
                    backgroundColor: isLanActive ? `${lanColor}24` : `${lanColor}12`,
                    borderColor: isLanActive ? lanColor : `${lanColor}45`,
                  },
                ]}
              >
                <View style={[styles.colorBar, { backgroundColor: lanColor }]} />
                <View style={styles.fBlockLabelTextCol}>
                  <Text
                    style={[
                      styles.fBlockLabelTitle,
                      {
                        color: theme.colors.primaryText,
                        fontFamily: theme.fontFamily.persianBold,
                      },
                    ]}
                  >
                    لانتانیدها
                  </Text>
                  <Text
                    style={[
                      theme.typography.atomicNumber,
                      styles.fBlockLabelRange,
                      { color: lanColor },
                    ]}
                  >
                    57 – 71
                  </Text>
                </View>
              </Pressable>

              {lanthanides.map((el) => (
                <PeriodicCell
                  key={`cell-lan-${el.atomicNumber}`}
                  element={el}
                  onPress={onSelectElement}
                  isDimmed={isDimmed(el)}
                  isSelected={isSelected(el)}
                  size={cellSize}
                />
              ))}
            </View>

            {/* Actinides Row (89-103) aligned with Group 3 */}
            <View style={styles.row}>
              <Pressable
                onPress={() => onSelectCategory?.(isActActive ? null : 'actinide')}
                style={[
                  styles.fBlockLabelCell,
                  {
                    width: periodColWidth + cellSize * 2 + cellGap * 2,
                    height: cellHeight,
                    backgroundColor: isActActive ? `${actColor}24` : `${actColor}12`,
                    borderColor: isActActive ? actColor : `${actColor}45`,
                  },
                ]}
              >
                <View style={[styles.colorBar, { backgroundColor: actColor }]} />
                <View style={styles.fBlockLabelTextCol}>
                  <Text
                    style={[
                      styles.fBlockLabelTitle,
                      {
                        color: theme.colors.primaryText,
                        fontFamily: theme.fontFamily.persianBold,
                      },
                    ]}
                  >
                    آکتینیدها
                  </Text>
                  <Text
                    style={[
                      theme.typography.atomicNumber,
                      styles.fBlockLabelRange,
                      { color: actColor },
                    ]}
                  >
                    89 – 103
                  </Text>
                </View>
              </Pressable>

              {actinides.map((el) => (
                <PeriodicCell
                  key={`cell-act-${el.atomicNumber}`}
                  element={el}
                  onPress={onSelectElement}
                  isDimmed={isDimmed(el)}
                  isSelected={isSelected(el)}
                  size={cellSize}
                />
              ))}
            </View>
          </View>
        </ScrollView>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  matrixFrame: {
    marginHorizontal: 12,
    borderRadius: 14,
    borderWidth: 1,
    overflow: 'hidden',
  },
  matrixToolbar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderBottomWidth: 1,
    gap: 8,
    flexWrap: 'wrap',
  },
  toolbarTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  toolbarLabel: {
    fontSize: 10.5,
  },
  jumpGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  jumpChip: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    borderWidth: 1,
  },
  jumpChipText: {
    fontSize: 10,
  },
  matrixContainer: {
    width: '100%',
    direction: 'ltr',
  },
  scrollHorizontal: {
    width: '100%',
    direction: 'ltr',
  },
  scrollContent: {
    paddingHorizontal: 12,
    paddingTop: 10,
    paddingBottom: 14,
    direction: 'ltr',
  },
  tableWrapper: {
    flexDirection: 'column',
    direction: 'ltr',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    direction: 'ltr',
  },
  periodNumberCell: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  periodHeaderLabel: {
    fontSize: 9,
  },
  periodText: {
    fontSize: 11,
  },
  headerCell: {
    alignItems: 'center',
    justifyContent: 'center',
    height: 22,
    borderRadius: 5,
    borderWidth: 1,
  },
  headerText: {
    fontSize: 10,
    fontWeight: '700',
  },
  placeholderCell: {
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderStyle: 'dashed',
    borderRadius: 8,
    padding: 3,
  },
  slotRangeText: {
    fontSize: 9.5,
    fontWeight: '700',
  },
  slotNameText: {
    fontSize: 9.5,
    marginTop: 2,
    textAlign: 'center',
  },
  arrowDownText: {
    fontSize: 11,
    fontWeight: '700',
  },
  fBlockSeparator: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 10,
    gap: 10,
    paddingHorizontal: 12,
  },
  separatorLine: {
    flex: 1,
    height: 1,
  },
  fBlockBadge: {
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 999,
    borderWidth: 1,
  },
  fBlockBadgeText: {
    fontSize: 10,
  },
  fBlockLabelCell: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 8,
    gap: 8,
    borderRadius: 8,
    borderWidth: 1,
  },
  colorBar: {
    width: 3,
    height: 26,
    borderRadius: 2,
  },
  fBlockLabelTextCol: {
    alignItems: 'center',
  },
  fBlockLabelTitle: {
    fontSize: 11,
  },
  fBlockLabelRange: {
    fontSize: 9.5,
    fontWeight: '700',
    marginTop: 1,
  },
});
