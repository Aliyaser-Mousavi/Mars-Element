import React from 'react';
import {
  Pressable,
  StyleProp,
  StyleSheet,
  Text,
  TextStyle,
  View,
  ViewStyle,
} from 'react-native';
import { useTheme } from '@/theme';
import { toPersianDigits } from '@/utils/rtl';

export interface ChipProps {
  label: string;
  selected?: boolean;
  color?: string;
  count?: number | string;
  icon?: React.ReactNode;
  onPress?: () => void;
  disabled?: boolean;
  size?: 'sm' | 'md';
  variant?: 'filled' | 'outlined' | 'subtle';
  style?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextStyle>;
  accessibilityLabel?: string;
}

export const Chip: React.FC<ChipProps> = ({
  label,
  selected = false,
  color,
  count,
  icon,
  onPress,
  disabled = false,
  size = 'md',
  variant = 'subtle',
  style,
  textStyle,
  accessibilityLabel,
}) => {
  const theme = useTheme();
  const accentColor = color || theme.colors.accent;

  const isSmall = size === 'sm';
  const minHeight = isSmall ? 30 : 36;
  const paddingHorizontal = isSmall ? theme.spacing.sm + 2 : theme.spacing.md;
  const fontSize = isSmall ? 11 : 12;

  let backgroundColor = theme.colors.chipBackground;
  let borderColor = theme.colors.chipBorder;
  let textColor = theme.colors.secondaryText;

  if (selected) {
    if (variant === 'filled') {
      backgroundColor = accentColor;
      borderColor = accentColor;
      textColor = theme.colors.inverseText;
    } else {
      backgroundColor = `${accentColor}24`;
      borderColor = accentColor;
      textColor = theme.colors.primaryText;
    }
  } else if (variant === 'outlined') {
    backgroundColor = 'transparent';
    borderColor = theme.colors.border;
    textColor = theme.colors.secondaryText;
  } else if (variant === 'filled') {
    backgroundColor = theme.colors.surfaceElevated;
    borderColor = theme.colors.borderSubtle;
    textColor = theme.colors.secondaryText;
  }

  const containerStyle: ViewStyle = {
    minHeight,
    paddingHorizontal,
    paddingVertical: isSmall ? 3 : 5,
    borderRadius: theme.borderRadius.full,
    borderWidth: selected ? 1.25 : 1,
    backgroundColor,
    borderColor,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    opacity: disabled ? 0.45 : 1,
  };

  const content = (
    <>
      {color && !selected ? (
        <View style={[styles.dot, { backgroundColor: color }]} />
      ) : null}
      {icon ? <View style={styles.iconWrapper}>{icon}</View> : null}
      <Text
        style={[
          theme.typography.chipLabel,
          {
            color: textColor,
            fontSize,
            fontFamily: selected
              ? theme.fontFamily.persianBold
              : theme.fontFamily.persianMedium,
          },
          textStyle,
        ]}
      >
        {label}
      </Text>
      {count !== undefined && count !== null ? (
        <View
          style={[
            styles.countBadge,
            {
              backgroundColor: selected
                ? variant === 'filled'
                  ? 'rgba(8, 12, 18, 0.18)'
                  : `${accentColor}30`
                : theme.colors.surfaceSubtle,
            },
          ]}
        >
          <Text
            style={[
              styles.countText,
              {
                color: selected
                  ? variant === 'filled'
                    ? theme.colors.inverseText
                    : accentColor
                  : theme.colors.mutedText,
                fontFamily: theme.fontFamily.persianMedium,
              },
            ]}
          >
            {toPersianDigits(count)}
          </Text>
        </View>
      ) : null}
    </>
  );

  if (onPress) {
    return (
      <Pressable
        onPress={onPress}
        disabled={disabled}
        hitSlop={theme.interactive.hitSlopSm}
        style={({ pressed }) => [
          containerStyle,
          pressed &&
            !disabled && {
              opacity: 0.85,
              transform: [{ scale: 0.97 }],
            },
          style,
        ]}
        accessibilityRole="button"
        accessibilityState={{ selected, disabled }}
        accessibilityLabel={accessibilityLabel || label}
      >
        {content}
      </Pressable>
    );
  }

  return <View style={[containerStyle, style]}>{content}</View>;
};

const styles = StyleSheet.create({
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginEnd: 6,
  },
  iconWrapper: {
    marginEnd: 5,
  },
  countBadge: {
    marginStart: 6,
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: 8,
  },
  countText: {
    fontSize: 10,
    lineHeight: 14,
  },
});
