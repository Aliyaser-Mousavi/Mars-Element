import React from 'react';
import {
  Pressable,
  StyleProp,
  StyleSheet,
  Text,
  View,
  ViewStyle,
} from 'react-native';
import { CATEGORY_COLOR_MAP } from '@/constants/colors';
import { useTheme } from '@/theme';
import { ElementBase } from '@/types';
import { formatAtomicMass } from '@/utils/format';

export type ElementTileSize = 'compact' | 'standard' | 'large';

export interface ElementTileProps {
  element: ElementBase;
  size?: ElementTileSize;
  onPress?: (element: ElementBase) => void;
  style?: StyleProp<ViewStyle>;
  highlighted?: boolean;
}

export const ElementTile: React.FC<ElementTileProps> = ({
  element,
  size = 'standard',
  onPress,
  style,
  highlighted = false,
}) => {
  const theme = useTheme();
  const categoryColor = CATEGORY_COLOR_MAP[element.category] || theme.colors.border;

  const getDimensions = () => {
    switch (size) {
      case 'compact':
        return {
          width: 52,
          height: 62,
          borderRadius: theme.borderRadius.sm,
          padding: 4,
          symbolFontSize: 17,
          symbolLineHeight: 20,
          numberFontSize: 9.5,
          nameFontSize: 9,
          showName: true,
          showMass: false,
        };
      case 'large':
        return {
          width: 104,
          height: 122,
          borderRadius: theme.borderRadius.md,
          padding: 8,
          symbolFontSize: 34,
          symbolLineHeight: 38,
          numberFontSize: 12.5,
          nameFontSize: 12.5,
          showName: true,
          showMass: true,
        };
      case 'standard':
      default:
        return {
          width: 72,
          height: 84,
          borderRadius: theme.borderRadius.sm + 2,
          padding: 6,
          symbolFontSize: 22,
          symbolLineHeight: 25,
          numberFontSize: 10.5,
          nameFontSize: 10.5,
          showName: true,
          showMass: false,
        };
    }
  };

  const dim = getDimensions();

  const containerStyle: ViewStyle = {
    width: dim.width,
    height: dim.height,
    borderRadius: dim.borderRadius,
    backgroundColor: highlighted ? theme.colors.surfaceElevated : theme.colors.surface,
    borderColor: highlighted ? theme.colors.accent : `${categoryColor}75`,
    borderWidth: highlighted ? 1.5 : 1,
    padding: dim.padding,
    justifyContent: 'space-between',
    ...(highlighted ? theme.shadows.glow : {}),
  };

  const content = (
    <View style={styles.inner}>
      <View style={styles.topRow}>
        <Text
          style={[
            theme.typography.atomicNumber,
            {
              fontSize: dim.numberFontSize,
              color: highlighted ? theme.colors.accent : theme.colors.secondaryText,
            },
          ]}
        >
          {element.atomicNumber}
        </Text>
        <View style={[styles.accentDot, { backgroundColor: categoryColor }]} />
      </View>

      <View style={styles.symbolContainer}>
        <Text
          style={[
            theme.typography.elementSymbol,
            {
              fontSize: dim.symbolFontSize,
              lineHeight: dim.symbolLineHeight,
              color: theme.colors.primaryText,
            },
          ]}
        >
          {element.symbol}
        </Text>
      </View>

      {dim.showName ? (
        <Text
          numberOfLines={1}
          style={[
            theme.typography.caption,
            styles.persianName,
            {
              fontSize: dim.nameFontSize,
              color: theme.colors.secondaryText,
              fontFamily: theme.fontFamily.persianMedium,
            },
          ]}
        >
          {element.nameFa}
        </Text>
      ) : null}

      {dim.showMass ? (
        <Text
          numberOfLines={1}
          style={[
            theme.typography.scientificValue,
            styles.massText,
            { color: theme.colors.mutedText },
          ]}
        >
          {formatAtomicMass(element.atomicMass)}
        </Text>
      ) : null}
    </View>
  );

  if (onPress) {
    return (
      <Pressable
        onPress={() => onPress(element)}
        style={({ pressed }) => [
          containerStyle,
          pressed && styles.pressed,
          style,
        ]}
        accessibilityRole="button"
        accessibilityLabel={`${element.nameFa}، نماد ${element.symbol}`}
      >
        {content}
      </Pressable>
    );
  }

  return <View style={[containerStyle, style]}>{content}</View>;
};

const styles = StyleSheet.create({
  inner: {
    flex: 1,
    justifyContent: 'space-between',
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    direction: 'ltr',
  },
  accentDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  symbolContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  persianName: {
    textAlign: 'center',
  },
  massText: {
    textAlign: 'center',
    fontSize: 10,
  },
  pressed: {
    opacity: 0.84,
    transform: [{ scale: 0.96 }],
  },
});
