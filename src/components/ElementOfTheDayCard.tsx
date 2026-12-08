import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { CATEGORY_COLOR_MAP } from '@/constants/colors';
import { ELEMENT_CATEGORIES } from '@/constants/element-categories';
import { getElementOfTheDay } from '@/services/dailyElementService';
import { useTheme } from '@/theme';

export const ElementOfTheDayCard: React.FC = () => {
  const router = useRouter();
  const theme = useTheme();
  const { element, funFact } = getElementOfTheDay();
  const categoryColor =
    CATEGORY_COLOR_MAP[element.classification.category] || theme.colors.accent;
  const categoryMeta = ELEMENT_CATEGORIES[element.classification.category];

  return (
    <Pressable
      style={({ pressed }) => [
        styles.container,
        {
          backgroundColor: pressed ? theme.colors.surfaceElevated : theme.colors.card,
          borderColor: theme.colors.cardBorder,
          borderStartColor: categoryColor,
          borderStartWidth: 3,
          borderRadius: theme.layout.cardBorderRadius,
        },
        pressed && { transform: [{ scale: theme.interactive.pressedScale }] },
      ]}
      onPress={() =>
        router.push({
          pathname: '/element/[id]',
          params: { id: String(element.identity.atomicNumber) },
        })
      }
      accessibilityRole="button"
      accessibilityLabel={`عنصر منتخب امروز، ${element.identity.nameFa}، ${funFact}`}
    >
      <View
        style={[
          styles.miniTile,
          {
            borderColor: `${categoryColor}75`,
            backgroundColor: `${categoryColor}1A`,
            borderRadius: theme.borderRadius.sm,
          },
        ]}
      >
        <Text
          style={[
            theme.typography.atomicNumber,
            styles.tileNumber,
            { color: theme.colors.secondaryText },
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
      </View>

      <View style={styles.infoCol}>
        <View style={styles.badgeLine}>
          <View style={styles.headerTag}>
            <Ionicons name="sparkles" size={11} color={theme.colors.goldenAccent} />
            <Text
              style={[
                styles.headerTagText,
                {
                  color: theme.colors.goldenAccent,
                  fontFamily: theme.fontFamily.persianBold,
                },
              ]}
            >
              عنصر منتخب امروز
            </Text>
          </View>

          <View
            style={[
              styles.categoryTag,
              {
                backgroundColor: `${categoryColor}1C`,
                borderColor: `${categoryColor}45`,
              },
            ]}
          >
            <View style={[styles.categoryDot, { backgroundColor: categoryColor }]} />
            <Text
              style={[
                styles.categoryText,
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

        <View style={styles.nameRow}>
          <Text
            style={[
              styles.nameFa,
              {
                color: theme.colors.primaryText,
                fontFamily: theme.fontFamily.persianBold,
              },
            ]}
          >
            {element.identity.nameFa}
          </Text>
          <Text
            style={[
              styles.nameEn,
              {
                color: theme.colors.mutedText,
                fontFamily: theme.fontFamily.latinScientific,
              },
            ]}
          >
            {element.identity.nameEn}
          </Text>
        </View>

        <Text
          style={[
            styles.funFactText,
            {
              color: theme.colors.secondaryText,
              fontFamily: theme.fontFamily.persianRegular,
            },
          ]}
          numberOfLines={1}
        >
          {funFact}
        </Text>
      </View>

      <View
        style={[
          styles.chevronWrapper,
          {
            backgroundColor: theme.colors.accentSoft,
            borderColor: theme.colors.accentBorder,
          },
        ]}
      >
        <Ionicons
          name="chevron-back"
          size={theme.iconSize.sm}
          color={theme.colors.accent}
        />
      </View>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 12,
    marginHorizontal: 16,
    marginVertical: 4,
    borderWidth: 1,
    gap: 10,
  },
  miniTile: {
    width: 46,
    height: 52,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'space-between',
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
  infoCol: {
    flex: 1,
    justifyContent: 'center',
    gap: 3,
  },
  badgeLine: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 6,
  },
  headerTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  headerTagText: {
    fontSize: 10,
  },
  categoryTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 7,
    paddingVertical: 1.5,
    borderRadius: 10,
    borderWidth: 0.8,
  },
  categoryDot: {
    width: 5,
    height: 5,
    borderRadius: 2.5,
  },
  categoryText: {
    fontSize: 9.5,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 6,
  },
  nameFa: {
    fontSize: 14,
    lineHeight: 20,
  },
  nameEn: {
    fontSize: 11,
  },
  funFactText: {
    fontSize: 11,
    lineHeight: 16,
  },
  chevronWrapper: {
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
