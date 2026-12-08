import React, { useState } from 'react';
import {
  Pressable,
  StyleProp,
  StyleSheet,
  Text,
  TextInput,
  TextStyle,
  View,
  ViewStyle,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '@/theme';

export interface SearchFieldProps {
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
  onClear?: () => void;
  onSubmit?: () => void;
  style?: StyleProp<ViewStyle>;
  inputStyle?: StyleProp<TextStyle>;
  autoFocus?: boolean;
  error?: string | null;
  hasError?: boolean;
  editable?: boolean;
  iconName?: keyof typeof Ionicons.glyphMap;
  accessibilityLabel?: string;
}

export const SearchField: React.FC<SearchFieldProps> = ({
  value,
  onChangeText,
  placeholder = 'جستجوی عنصر، نماد یا عدد اتمی...',
  onClear,
  onSubmit,
  style,
  inputStyle,
  autoFocus = false,
  error,
  hasError = false,
  editable = true,
  iconName = 'search-outline',
  accessibilityLabel,
}) => {
  const theme = useTheme();
  const [isFocused, setIsFocused] = useState(false);

  const showError = Boolean(hasError || error);

  const handleClear = () => {
    onChangeText('');
    onClear?.();
  };

  const borderColor = showError
    ? theme.colors.semantic.error
    : isFocused
    ? theme.colors.focusBorder
    : theme.colors.inputBorder;

  const iconColor = showError
    ? theme.colors.semantic.error
    : isFocused
    ? theme.colors.accent
    : theme.colors.mutedText;

  return (
    <View style={style}>
      <View
        style={[
          styles.container,
          {
            backgroundColor: editable
              ? theme.colors.inputBackground
              : theme.colors.surfaceSubtle,
            borderColor,
            borderRadius: theme.layout.inputBorderRadius,
            paddingHorizontal: theme.spacing.md,
            opacity: editable ? 1 : 0.6,
          },
          isFocused && !showError ? theme.shadows.glow : undefined,
        ]}
      >
        <Ionicons
          name={iconName}
          size={theme.iconSize.md}
          color={iconColor}
          style={styles.searchIcon}
        />

        <TextInput
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor={theme.colors.mutedText}
          autoFocus={autoFocus}
          editable={editable}
          returnKeyType="search"
          onSubmitEditing={onSubmit}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          selectionColor={theme.colors.accent}
          accessibilityLabel={accessibilityLabel || placeholder}
          style={[
            styles.input,
            theme.typography.bodyMedium,
            {
              color: theme.colors.primaryText,
              fontFamily: theme.fontFamily.persianRegular,
            },
            inputStyle,
          ]}
        />

        {value.length > 0 && editable ? (
          <Pressable
            onPress={handleClear}
            hitSlop={theme.interactive.hitSlopSm}
            style={({ pressed }) => [
              styles.clearButton,
              pressed && { opacity: 0.65 },
            ]}
            accessibilityRole="button"
            accessibilityLabel="پاک کردن متن جستجو"
          >
            <Ionicons
              name="close-circle"
              size={18}
              color={theme.colors.secondaryText}
            />
          </Pressable>
        ) : null}
      </View>

      {error ? (
        <View style={styles.errorRow}>
          <Ionicons
            name="alert-circle-outline"
            size={13}
            color={theme.colors.semantic.error}
          />
          <Text
            style={[
              theme.typography.caption,
              {
                color: theme.colors.semantic.error,
                fontFamily: theme.fontFamily.persianMedium,
                flex: 1,
                textAlign: 'right',
              },
            ]}
          >
            {error}
          </Text>
        </View>
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 48,
    borderWidth: 1.25,
  },
  searchIcon: {
    marginEnd: 8,
  },
  input: {
    flex: 1,
    height: '100%',
    textAlign: 'right',
    paddingVertical: 0,
  },
  clearButton: {
    padding: 4,
    marginStart: 4,
  },
  errorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginTop: 6,
    paddingHorizontal: 2,
  },
});
