import { Ionicons } from '@expo/vector-icons';
import React, { useMemo, useState } from 'react';
import {
  FlatList,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { EmptyState, SearchField } from '@/components';
import { CATEGORY_COLOR_MAP } from '@/constants/colors';
import { ELEMENT_CATEGORIES } from '@/constants/element-categories';
import { elementRepository } from '@/services/elementService';
import { useTheme } from '@/theme';
import { ElementBase } from '@/types/element';
import { ltrStyle, toPersianDigits } from '@/utils/rtl';

interface ElementPickerModalProps {
  visible: boolean;
  onClose: () => void;
  onSelect: (atomicNumber: number) => void;
  selectedIds: number[];
}

function normalizeSearchQuery(raw: string): string {
  return raw
    .trim()
    .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x06f0))
    .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660))
    .toLowerCase();
}

export const ElementPickerModal: React.FC<ElementPickerModalProps> = ({
  visible,
  onClose,
  onSelect,
  selectedIds,
}) => {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const [query, setQuery] = useState('');

  const allElements = useMemo(() => elementRepository.getAllBaseElements(), []);

  const filteredElements = useMemo(() => {
    const q = normalizeSearchQuery(query);
    if (!q) return allElements;

    return allElements.filter((el) => {
      const catMeta = ELEMENT_CATEGORIES[el.category];
      return (
        String(el.atomicNumber) === q ||
        String(el.atomicNumber).includes(q) ||
        el.symbol.toLowerCase().includes(q) ||
        el.nameEn.toLowerCase().includes(q) ||
        el.nameFa.includes(q) ||
        (catMeta?.nameFa.includes(q) ?? false)
      );
    });
  }, [allElements, query]);

  const handleClose = () => {
    setQuery('');
    onClose();
  };

  const handlePick = (atomicNumber: number) => {
    setQuery('');
    onSelect(atomicNumber);
  };

  const renderElementRow = ({ item }: { item: ElementBase }) => {
    const isSelected = selectedIds.includes(item.atomicNumber);
    const catColor =
      CATEGORY_COLOR_MAP[item.category] || theme.colors.accent;
    const catNameFa = ELEMENT_CATEGORIES[item.category]?.nameFa ?? '';

    return (
      <Pressable
        disabled={isSelected}
        onPress={() => handlePick(item.atomicNumber)}
        accessibilityRole="button"
        accessibilityLabel={`${item.nameFa} ${item.symbol}`}
        style={({ pressed }) => [
          styles.rowCard,
          {
            backgroundColor: isSelected
              ? theme.colors.surfaceSubtle
              : theme.colors.surface,
            borderColor: isSelected
              ? theme.colors.accentBorder
              : theme.colors.border,
            opacity: isSelected ? 0.65 : pressed ? 0.85 : 1,
          },
        ]}
      >
        <View
          style={[
            styles.symbolBadge,
            {
              backgroundColor: `${catColor}18`,
              borderColor: `${catColor}55`,
            },
          ]}
        >
          <Text
            style={[
              styles.atomicNumber,
              theme.typography.atomicNumber,
              { color: catColor },
            ]}
          >
            {item.atomicNumber}
          </Text>
          <Text
            style={[
              styles.symbolText,
              ltrStyle,
              {
                color: theme.colors.primaryText,
                fontFamily: theme.fontFamily.latinScientific,
              },
            ]}
          >
            {item.symbol}
          </Text>
        </View>

        <View style={styles.rowInfo}>
          <View style={styles.rowNameLine}>
            <Text
              style={[
                theme.typography.titleMedium,
                { color: theme.colors.primaryText },
              ]}
              numberOfLines={1}
            >
              {item.nameFa}
            </Text>
            <Text
              style={[
                theme.typography.caption,
                ltrStyle,
                {
                  color: theme.colors.mutedText,
                  fontFamily: theme.fontFamily.latinMono,
                },
              ]}
              numberOfLines={1}
            >
              {item.nameEn}
            </Text>
          </View>
          <Text
            style={[
              theme.typography.caption,
              { color: theme.colors.secondaryText, textAlign: 'right' },
            ]}
            numberOfLines={1}
          >
            {catNameFa} • دوره {toPersianDigits(item.period)}
          </Text>
        </View>

        {isSelected ? (
          <View
            style={[
              styles.selectedTag,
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
                theme.typography.caption,
                {
                  color: theme.colors.accent,
                  fontFamily: theme.fontFamily.persianSemiBold,
                },
              ]}
            >
              در جدول
            </Text>
          </View>
        ) : (
          <Ionicons
            name="add-circle-outline"
            size={20}
            color={theme.colors.accent}
          />
        )}
      </Pressable>
    );
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={handleClose}
    >
      <View
        style={[
          styles.backdrop,
          { backgroundColor: theme.colors.surfaceOverlay },
        ]}
      >
        <View
          style={[
            styles.sheet,
            {
              backgroundColor: theme.colors.background,
              borderColor: theme.colors.borderStrong,
              paddingTop: Math.max(insets.top, 16),
              paddingBottom: Math.max(insets.bottom, 16),
            },
          ]}
        >
          {/* Sheet Header */}
          <View
            style={[
              styles.header,
              { borderBottomColor: theme.colors.borderSubtle },
            ]}
          >
            <View style={styles.headerTextWrap}>
              <Text
                style={[
                  theme.typography.sectionHeading,
                  { color: theme.colors.primaryText },
                ]}
              >
                انتخاب عنصر برای مقایسه
              </Text>
              <Text
                style={[
                  theme.typography.caption,
                  { color: theme.colors.secondaryText },
                ]}
              >
                از میان ۱۱۸ عنصر شیمیایی انتخاب کنید
              </Text>
            </View>

            <Pressable
              onPress={handleClose}
              accessibilityRole="button"
              accessibilityLabel="بستن پنجره انتخاب عنصر"
              style={({ pressed }) => [
                styles.closeBtn,
                {
                  backgroundColor: theme.colors.surface,
                  borderColor: theme.colors.border,
                },
                pressed && { opacity: 0.78 },
              ]}
            >
              <Ionicons
                name="close"
                size={18}
                color={theme.colors.primaryText}
              />
            </Pressable>
          </View>

          {/* Search Input */}
          <View style={styles.searchWrap}>
            <SearchField
              value={query}
              onChangeText={setQuery}
              onClear={() => setQuery('')}
              placeholder="نام فارسی، انگلیسی، نماد یا عدد اتمی..."
              accessibilityLabel="جستجوی عنصر برای مقایسه"
            />
          </View>

          {/* Elements List */}
          <FlatList
            data={filteredElements}
            keyExtractor={(item) => String(item.atomicNumber)}
            renderItem={renderElementRow}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.listContent}
            ListEmptyComponent={
              <EmptyState
                iconName="search-outline"
                title="عنصری یافت نشد"
                message="عبارت دیگری مانند Fe، اکسیژن یا ۲۶ وارد کنید."
              />
            }
          />
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  sheet: {
    height: '88%',
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
    borderTopWidth: 1,
    borderStartWidth: 1,
    borderEndWidth: 1,
    paddingHorizontal: 16,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingBottom: 12,
    borderBottomWidth: 1,
    gap: 12,
  },
  headerTextWrap: {
    flex: 1,
    gap: 2,
  },
  closeBtn: {
    width: 36,
    height: 36,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  searchWrap: {
    paddingVertical: 12,
  },
  listContent: {
    paddingBottom: 24,
    gap: 8,
  },
  rowCard: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 12,
    borderWidth: 1,
    padding: 10,
    gap: 12,
  },
  symbolBadge: {
    width: 48,
    height: 48,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  atomicNumber: {
    position: 'absolute',
    top: 3,
    start: 5,
    fontSize: 9.5,
  },
  symbolText: {
    fontSize: 17,
    fontWeight: '700',
    marginTop: 5,
  },
  rowInfo: {
    flex: 1,
    gap: 2,
  },
  rowNameLine: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  selectedTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    borderWidth: 1,
  },
});
