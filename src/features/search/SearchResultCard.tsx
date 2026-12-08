import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { CATEGORY_COLOR_MAP } from '@/constants/colors';
import { ELEMENT_CATEGORIES } from '@/constants/element-categories';
import { MatchDetails } from '@/services/searchService';
import { useTheme } from '@/theme';
import { formatAtomicMass } from '@/utils/format';
import { ltrStyle, toPersianDigits } from '@/utils/rtl';

interface SearchResultCardProps {
  item: MatchDetails;
  onPress: () => void;
}

const STATE_FA: Record<string, string> = {
  solid: 'جامد',
  liquid: 'مایع',
  gas: 'گاز',
  unknown: 'نامشخص',
};

const MATCH_LABELS: Record<string, string> = {
  atomicNumber: 'تطابق با عدد اتمی',
  symbol: 'تطابق با نماد',
  nameEn: 'تطابق با نام لاتین',
  other: 'تطابق در شرح علمی',
};

export const SearchResultCard: React.FC<SearchResultCardProps> = ({
  item,
  onPress,
}) => {
  const theme = useTheme();
  const { element, matchedBy, matchSnippet } = item;
  const categoryColor =
    CATEGORY_COLOR_MAP[element.classification.category] || theme.colors.accent;
  const categoryMeta = ELEMENT_CATEGORIES[element.classification.category];

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.card,
        {
          backgroundColor: pressed
            ? theme.colors.surfaceElevated
            : theme.colors.card,
          borderColor: pressed ? `${categoryColor}80` : theme.colors.cardBorder,
          borderStartColor: categoryColor,
          borderStartWidth: 3,
          borderRadius: theme.layout.cardBorderRadius,
        },
        pressed && { transform: [{ scale: theme.interactive.pressedScale }] },
      ]}
      accessibilityRole="button"
      accessibilityLabel={`${element.identity.nameFa}، نماد ${element.identity.symbol}، عدد اتمی ${element.identity.atomicNumber}`}
    >
      {/* Element Specimen Mini Tile */}
      <View
        style={[
          styles.tileBox,
          {
            borderColor: `${categoryColor}66`,
            backgroundColor: `${categoryColor}16`,
            borderRadius: theme.borderRadius.sm,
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
          numberOfLines={1}
          style={[
            theme.typography.scientificValue,
            styles.tileMass,
            { color: theme.colors.secondaryText },
          ]}
        >
          {formatAtomicMass(element.physicalProperties.atomicMass.value ?? 0, 1)}
        </Text>
      </View>

      {/* Main Scientific Summary */}
      <View style={styles.contentCol}>
        <View style={styles.topRow}>
          <View style={styles.namesWrap}>
            <Text
              numberOfLines={1}
              style={[
                theme.typography.titleMedium,
                { color: theme.colors.primaryText },
              ]}
            >
              {element.identity.nameFa}
            </Text>
            <Text
              numberOfLines={1}
              style={[
                theme.typography.scientificValue,
                ltrStyle,
                { color: theme.colors.mutedText, fontSize: 11.5 },
              ]}
            >
              {element.identity.nameEn}
            </Text>
          </View>

          <View
            style={[
              styles.categoryBadge,
              {
                backgroundColor: `${categoryColor}1A`,
                borderColor: `${categoryColor}45`,
              },
            ]}
          >
            <View style={[styles.categoryDot, { backgroundColor: categoryColor }]} />
            <Text
              numberOfLines={1}
              style={[
                styles.categoryBadgeText,
                {
                  color: categoryColor,
                  fontFamily: theme.fontFamily.persianMedium,
                },
              ]}
            >
              {categoryMeta?.nameFa ?? element.classification.category}
            </Text>
          </View>
        </View>

        <Text
          numberOfLines={1}
          style={[
            theme.typography.caption,
            styles.detailText,
            { color: theme.colors.secondaryText },
          ]}
        >
          دوره {toPersianDigits(element.classification.period)} •{' '}
          {element.classification.group !== null
            ? `گروه ${toPersianDigits(element.classification.group)}`
            : 'بلوک f'}{' '}
          • بلوک{' '}
          <Text style={{ fontFamily: theme.fontFamily.latinScientific }}>
            {element.classification.block}
          </Text>{' '}
          • {STATE_FA[element.classification.standardState] || 'نامشخص'}
        </Text>

        <View style={styles.bottomRow}>
          <View style={styles.configContainer}>
            <Text
              style={[
                styles.configLabel,
                {
                  color: theme.colors.mutedText,
                  fontFamily: theme.fontFamily.persianRegular,
                },
              ]}
            >
              آرایش:
            </Text>
            <Text
              numberOfLines={1}
              style={[
                styles.configText,
                ltrStyle,
                {
                  color: theme.colors.accent,
                  fontFamily: theme.fontFamily.latinMono,
                },
              ]}
            >
              {element.atomicStructure.abbreviatedConfiguration}
            </Text>
          </View>

          {matchedBy && matchedBy !== 'nameFa' && matchedBy !== 'other' ? (
            <View
              style={[
                styles.matchTag,
                {
                  backgroundColor: theme.colors.accentSoft,
                  borderColor: theme.colors.accentBorder,
                },
              ]}
            >
              <Text
                style={[
                  styles.matchTagText,
                  {
                    color: theme.colors.accent,
                    fontFamily: theme.fontFamily.persianMedium,
                  },
                ]}
              >
                {matchSnippet || MATCH_LABELS[matchedBy] || 'تطابق'}
              </Text>
            </View>
          ) : null}
        </View>
      </View>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    padding: 12,
    marginVertical: 4,
    borderWidth: 1,
    alignItems: 'center',
    gap: 12,
  },
  tileBox: {
    width: 56,
    height: 64,
    borderWidth: 1,
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 4,
    paddingHorizontal: 4,
  },
  tileNumber: {
    fontSize: 9.5,
    lineHeight: 12,
    alignSelf: 'flex-start',
  },
  tileSymbol: {
    fontSize: 19,
    lineHeight: 22,
  },
  tileMass: {
    fontSize: 8.5,
    lineHeight: 11,
  },
  contentCol: {
    flex: 1,
    justifyContent: 'center',
    gap: 4,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 6,
  },
  namesWrap: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 6,
    flex: 1,
  },
  categoryBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 999,
    borderWidth: 0.8,
    maxWidth: 135,
  },
  categoryDot: {
    width: 5,
    height: 5,
    borderRadius: 2.5,
  },
  categoryBadgeText: {
    fontSize: 9.5,
  },
  detailText: {
    textAlign: 'right',
    lineHeight: 16,
  },
  bottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    marginTop: 1,
  },
  configContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    flex: 1,
  },
  configLabel: {
    fontSize: 10.5,
  },
  configText: {
    fontSize: 11,
  },
  matchTag: {
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 6,
    borderWidth: 0.8,
  },
  matchTagText: {
    fontSize: 9.5,
  },
});
