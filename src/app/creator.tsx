import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
  Alert,
  Image,
  Linking,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { AppTopBar, Card, ScreenContainer } from '@/components';
import { useTheme } from '@/theme';
import { ltrStyle } from '@/utils/rtl';

interface ContactItem {
  id: string;
  titleFa: string;
  value: string;
  icon: keyof typeof Ionicons.glyphMap;
  url: string;
  color: string;
}

const CREATOR_CONTACTS: ContactItem[] = [
  {
    id: 'email',
    titleFa: 'رایانامه (ایمیل شخصی)',
    value: 'aliyasermousavi@gmail.com',
    icon: 'mail-outline',
    url: 'mailto:aliyasermousavi@gmail.com',
    color: '#F59E0B',
  },
  {
    id: 'phone',
    titleFa: 'شماره تماس مستقیم',
    value: '+93 782 899 827',
    icon: 'call-outline',
    url: 'tel:+93782899827',
    color: '#35D6B0',
  },
  {
    id: 'whatsapp',
    titleFa: 'پیام‌رسان واتس‌اپ',
    value: 'WhatsApp Chat',
    icon: 'logo-whatsapp',
    url: 'https://wa.me/93782899827',
    color: '#25D366',
  },
  {
    id: 'telegram',
    titleFa: 'کانال و ارتباط تلگرام',
    value: 'Telegram Contact',
    icon: 'paper-plane-outline',
    url: 'https://t.me/+93782899827',
    color: '#38BDF8',
  },
  {
    id: 'portfolio',
    titleFa: 'وب‌سایت و پورتفولیو شخصی',
    value: 'aliyaser-mousavi-portfolio.onrender.com',
    icon: 'globe-outline',
    url: 'https://aliyaser-mousavi-portfolio.onrender.com/',
    color: '#60A5FA',
  },
  {
    id: 'github',
    titleFa: 'گیت‌هاب (کدهای منبع)',
    value: 'github.com/Aliyaser-Mousavi',
    icon: 'logo-github',
    url: 'https://github.com/Aliyaser-Mousavi',
    color: '#CBD5E1',
  },
];

const TECH_BADGES = [
  'React Native',
  'Expo 58',
  'TypeScript',
  'Expo Router',
  'Offline Engine',
  'SVG Bohr Model',
  'Persian RTL',
];

export default function CreatorScreen() {
  const router = useRouter();
  const theme = useTheme();
  const [photoModalVisible, setPhotoModalVisible] = useState(false);

  const handleOpenLink = async (url: string, label: string) => {
    try {
      if (Platform.OS !== 'web') {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      }
      const canOpen = await Linking.canOpenURL(url);
      if (canOpen) {
        await Linking.openURL(url);
      } else {
        Alert.alert(
          'عدم امکان بازگشایی',
          `دستگاه قادر به باز کردن پیوند «${label}» نیست.`
        );
      }
    } catch {
      Alert.alert('خطا در باز کردن لینک', 'متأسفانه پیوند مورد نظر باز نشد.');
    }
  };

  const handlePhotoPress = () => {
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }
    setPhotoModalVisible(true);
  };

  return (
    <ScreenContainer scrollable>
      <AppTopBar
        title="شناسنامه سازنده و پروژه"
        subtitle="مشخصات توسعه‌دهنده و پروژه علمی Mars Element"
        onBack={() => router.back()}
        backLabel="بازگشت"
      />

      <View style={styles.contentStack}>
        {/* 1. Hero Profile Card */}
        <Card
          variant="elevated"
          padding="xl"
          accentColor={theme.colors.accent}
          accentPosition="top"
          style={styles.profileCard}
        >
          <Pressable
            onPress={handlePhotoPress}
            accessibilityRole="button"
            accessibilityLabel="مشاهده تصویر سازنده در اندازه بزرگ"
            style={({ pressed }) => [
              styles.avatarWrapper,
              pressed && { opacity: 0.88 },
            ]}
          >
            <Image
              source={require('../../assets/ceator.jpg')}
              style={[
                styles.avatarImage,
                { borderColor: theme.colors.accent },
              ]}
              resizeMode="cover"
            />
            <View
              style={[
                styles.zoomHintBadge,
                {
                  backgroundColor: theme.colors.accent,
                  borderColor: theme.colors.surface,
                },
              ]}
            >
              <Ionicons
                name="scan-outline"
                size={13}
                color={theme.colors.inverseText}
              />
            </View>
          </Pressable>

          <Text
            style={[
              styles.creatorNameEn,
              ltrStyle,
              {
                color: theme.colors.primaryText,
                fontFamily: theme.fontFamily.latinScientific,
              },
            ]}
          >
            Aliyaser Mousavi
          </Text>
          <Text
            style={[
              theme.typography.bodySmall,
              ltrStyle,
              {
                color: theme.colors.secondaryText,
                fontFamily: theme.fontFamily.latinMono,
              },
            ]}
          >
            App Designer & Developer
          </Text>

          <View
            style={[
              styles.roleBadge,
              {
                backgroundColor: theme.colors.accentSoft,
                borderColor: theme.colors.accentBorder,
              },
            ]}
          >
            <Ionicons
              name="code-slash"
              size={14}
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
              طراح و توسعه‌دهنده نرم‌افزار
            </Text>
          </View>

          <Text
            style={[
              styles.bioText,
              theme.typography.bodyMedium,
              { color: theme.colors.primaryText },
            ]}
          >
            توسعه‌دهنده متعهد نرم‌افزارهای مدرن آموزشی و علمی. برنامه Mars Element
            با هدف ارائه تجربه‌ای بومی، کاملاً آفلاین، سریع و استاندارد برای
            دانش‌آموزان و پژوهشگران شیمی طراحی و پیاده‌سازی شده است.
          </Text>
        </Card>

        {/* 2. School Chemistry Project Attribution */}
        <Card variant="outlined" padding="lg" style={styles.sectionCard}>
          <View
            style={[
              styles.sectionHeader,
              { borderBottomColor: theme.colors.borderSubtle },
            ]}
          >
            <Ionicons
              name="school-outline"
              size={18}
              color={theme.colors.accent}
            />
            <Text
              style={[
                theme.typography.sectionHeading,
                { color: theme.colors.primaryText },
              ]}
            >
              شناسنامه پروژه درسی و آموزشی
            </Text>
          </View>

          <Text
            style={[
              theme.typography.bodySmall,
              { color: theme.colors.secondaryText, textAlign: 'right' },
            ]}
          >
            پروژه علمی و نرم‌افزاری Mars Element به عنوان یک پروژه آموزشی و
            کاربردی در درس کیمیا طراحی و اجرا شده است:
          </Text>

          <View style={styles.metaGrid}>
            <View
              style={[
                styles.metaRow,
                {
                  backgroundColor: theme.colors.surfaceSubtle,
                  borderColor: theme.colors.borderSubtle,
                },
              ]}
            >
              <Text
                style={[
                  theme.typography.bodySmall,
                  { color: theme.colors.secondaryText },
                ]}
              >
                مکتب (مدرسه):
              </Text>
              <Text
                style={[
                  theme.typography.titleMedium,
                  { color: theme.colors.primaryText },
                ]}
              >
                سیدمحمدقناد
              </Text>
            </View>

            <View
              style={[
                styles.metaRow,
                {
                  backgroundColor: theme.colors.surfaceSubtle,
                  borderColor: theme.colors.borderSubtle,
                },
              ]}
            >
              <Text
                style={[
                  theme.typography.bodySmall,
                  { color: theme.colors.secondaryText },
                ]}
              >
                مضمون درسی:
              </Text>
              <Text
                style={[
                  theme.typography.titleMedium,
                  { color: theme.colors.primaryText },
                ]}
              >
                کیمیا
              </Text>
            </View>

            <View
              style={[
                styles.metaRow,
                {
                  backgroundColor: theme.colors.surfaceSubtle,
                  borderColor: theme.colors.borderSubtle,
                },
              ]}
            >
              <Text
                style={[
                  theme.typography.bodySmall,
                  { color: theme.colors.secondaryText },
                ]}
              >
                استاد راهنما:
              </Text>
              <Text
                style={[
                  theme.typography.titleMedium,
                  { color: theme.colors.primaryText },
                ]}
              >
                مهدوی
              </Text>
            </View>

            <View
              style={[
                styles.metaRow,
                {
                  backgroundColor: theme.colors.surfaceSubtle,
                  borderColor: theme.colors.borderSubtle,
                },
              ]}
            >
              <Text
                style={[
                  theme.typography.bodySmall,
                  { color: theme.colors.secondaryText },
                ]}
              >
                نام نرم‌افزار:
              </Text>
              <Text
                style={[
                  theme.typography.titleMedium,
                  ltrStyle,
                  {
                    color: theme.colors.accent,
                    fontFamily: theme.fontFamily.latinScientific,
                  },
                ]}
              >
                Mars Element
              </Text>
            </View>
          </View>
        </Card>

        {/* 3. Official Supporter: Mars Coders */}
        <Card
          variant="elevated"
          padding="lg"
          style={[
            styles.supporterCard,
            {
              backgroundColor: theme.colors.semantic.warningSoft,
              borderColor: `${theme.colors.semantic.warning}55`,
            },
          ]}
        >
          <View style={styles.supporterHeader}>
            <View
              style={[
                styles.supporterBadge,
                { backgroundColor: theme.colors.surface },
              ]}
            >
              <Ionicons
                name="shield-checkmark"
                size={14}
                color={theme.colors.semantic.warning}
              />
              <Text
                style={[
                  theme.typography.caption,
                  {
                    color: theme.colors.semantic.warning,
                    fontFamily: theme.fontFamily.persianBold,
                  },
                ]}
              >
                حامی رسمی و فنی پروژه
              </Text>
            </View>
            <Text
              style={[
                styles.supporterOrgName,
                ltrStyle,
                {
                  color: theme.colors.primaryText,
                  fontFamily: theme.fontFamily.latinScientific,
                },
              ]}
            >
              Mars Coders
            </Text>
          </View>

          <Text
            style={[
              theme.typography.bodySmall,
              { color: theme.colors.primaryText, textAlign: 'right' },
            ]}
          >
            مجموعه Mars Coders به عنوان حامی رسمی و فنی این پروژه، در مسیر
            استانداردسازی معماری نرم‌افزار و نشر دانش فنی همراه ما بوده است.
          </Text>

          <View style={styles.supporterActions}>
            <Pressable
              style={({ pressed }) => [
                styles.supporterBtnPrimary,
                { backgroundColor: theme.colors.semantic.warning },
                pressed && { opacity: 0.85 },
              ]}
              onPress={() =>
                handleOpenLink(
                  'https://www.marscoders.tech/',
                  'وب‌سایت Mars Coders'
                )
              }
            >
              <Ionicons
                name="globe-outline"
                size={16}
                color={theme.colors.inverseText}
              />
              <Text
                style={[
                  theme.typography.bodySmall,
                  {
                    color: theme.colors.inverseText,
                    fontFamily: theme.fontFamily.persianBold,
                  },
                ]}
              >
                مشاهده وب‌سایت Mars Coders
              </Text>
            </Pressable>

            <Pressable
              style={({ pressed }) => [
                styles.supporterBtnSecondary,
                {
                  backgroundColor: theme.colors.surface,
                  borderColor: theme.colors.borderStrong,
                },
                pressed && { opacity: 0.82 },
              ]}
              onPress={() =>
                handleOpenLink(
                  'mailto:info@marscoders.tech',
                  'ایمیل Mars Coders'
                )
              }
            >
              <Ionicons
                name="mail-outline"
                size={16}
                color={theme.colors.accent}
              />
              <Text
                style={[
                  theme.typography.bodySmall,
                  ltrStyle,
                  {
                    color: theme.colors.accent,
                    fontFamily: theme.fontFamily.latinMono,
                  },
                ]}
              >
                info@marscoders.tech
              </Text>
            </Pressable>
          </View>
        </Card>

        {/* 4. Creator Direct Contact Cards */}
        <Card variant="outlined" padding="lg" style={styles.sectionCard}>
          <View
            style={[
              styles.sectionHeader,
              { borderBottomColor: theme.colors.borderSubtle },
            ]}
          >
            <Ionicons
              name="chatbubbles-outline"
              size={18}
              color={theme.colors.accent}
            />
            <Text
              style={[
                theme.typography.sectionHeading,
                { color: theme.colors.primaryText },
              ]}
            >
              راه‌های ارتباطی مستقیم با سازنده
            </Text>
          </View>

          <View style={styles.contactList}>
            {CREATOR_CONTACTS.map((item) => (
              <Pressable
                key={item.id}
                style={({ pressed }) => [
                  styles.contactCard,
                  {
                    backgroundColor: theme.colors.surfaceSubtle,
                    borderColor: theme.colors.borderSubtle,
                  },
                  pressed && { opacity: 0.82 },
                ]}
                onPress={() => handleOpenLink(item.url, item.titleFa)}
              >
                <View
                  style={[
                    styles.contactIconBox,
                    { backgroundColor: `${item.color}1F` },
                  ]}
                >
                  <Ionicons name={item.icon} size={20} color={item.color} />
                </View>

                <View style={styles.contactInfo}>
                  <Text
                    style={[
                      theme.typography.titleMedium,
                      { color: theme.colors.primaryText },
                    ]}
                  >
                    {item.titleFa}
                  </Text>
                  <Text
                    style={[
                      theme.typography.caption,
                      ltrStyle,
                      {
                        color: theme.colors.secondaryText,
                        fontFamily: theme.fontFamily.latinMono,
                        textAlign: 'right',
                      },
                    ]}
                    numberOfLines={1}
                  >
                    {item.value}
                  </Text>
                </View>

                <Ionicons
                  name="open-outline"
                  size={16}
                  color={theme.colors.mutedText}
                />
              </Pressable>
            ))}
          </View>
        </Card>

        {/* 5. Technology Stack Badges */}
        <Card variant="outlined" padding="lg" style={styles.sectionCard}>
          <View
            style={[
              styles.sectionHeader,
              { borderBottomColor: theme.colors.borderSubtle },
            ]}
          >
            <Ionicons
              name="hardware-chip-outline"
              size={18}
              color={theme.colors.accent}
            />
            <Text
              style={[
                theme.typography.sectionHeading,
                { color: theme.colors.primaryText },
              ]}
            >
              فناوری‌ها و استانداردهای توسعه
            </Text>
          </View>

          <View style={styles.badgesWrap}>
            {TECH_BADGES.map((badge) => (
              <View
                key={badge}
                style={[
                  styles.techBadge,
                  {
                    backgroundColor: theme.colors.surfaceSubtle,
                    borderColor: theme.colors.border,
                  },
                ]}
              >
                <Text
                  style={[
                    theme.typography.caption,
                    ltrStyle,
                    {
                      color: theme.colors.primaryText,
                      fontFamily: theme.fontFamily.latinMono,
                    },
                  ]}
                >
                  {badge}
                </Text>
              </View>
            ))}
          </View>
        </Card>

        {/* 6. Footer Branding */}
        <View style={styles.footerBox}>
          <Image
            source={require('../../assets/logo.png')}
            style={styles.footerLogo}
            resizeMode="contain"
          />
          <Text
            style={[
              styles.footerBrand,
              ltrStyle,
              {
                color: theme.colors.accent,
                fontFamily: theme.fontFamily.latinScientific,
              },
            ]}
          >
            Mars Element
          </Text>
          <Text
            style={[
              theme.typography.caption,
              { color: theme.colors.secondaryText, textAlign: 'center' },
            ]}
          >
            طراحی و توسعه توسط Aliyaser Mousavi • حامی رسمی Mars Coders
          </Text>
          <Text
            style={[
              theme.typography.caption,
              { color: theme.colors.mutedText, textAlign: 'center' },
            ]}
          >
            نسخه ۱.۰.۰ • کاملاً آفلاین و ایمن
          </Text>
        </View>
      </View>

      {/* Fullscreen Photo Modal */}
      <Modal
        visible={photoModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setPhotoModalVisible(false)}
      >
        <View
          style={[
            styles.modalBackdrop,
            { backgroundColor: theme.colors.surfaceOverlay },
          ]}
        >
          <Pressable
            style={[
              styles.modalCloseBtn,
              {
                backgroundColor: theme.colors.surface,
                borderColor: theme.colors.borderStrong,
              },
            ]}
            onPress={() => setPhotoModalVisible(false)}
            accessibilityRole="button"
            accessibilityLabel="بستن تصویر"
          >
            <Ionicons
              name="close"
              size={22}
              color={theme.colors.primaryText}
            />
          </Pressable>

          <View style={styles.modalImageContainer}>
            <Image
              source={require('../../assets/ceator.jpg')}
              style={styles.fullscreenImage}
              resizeMode="contain"
            />
            <Text
              style={[
                theme.typography.bodySmall,
                ltrStyle,
                {
                  color: theme.colors.primaryText,
                  fontFamily: theme.fontFamily.latinScientific,
                },
              ]}
            >
              Aliyaser Mousavi — App Designer & Developer
            </Text>
          </View>
        </View>
      </Modal>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  contentStack: {
    gap: 14,
    paddingBottom: 40,
  },
  profileCard: {
    alignItems: 'center',
    gap: 8,
  },
  avatarWrapper: {
    position: 'relative',
    marginBottom: 4,
  },
  avatarImage: {
    width: 108,
    height: 108,
    borderRadius: 54,
    borderWidth: 2.5,
  },
  zoomHintBadge: {
    position: 'absolute',
    bottom: 2,
    end: 2,
    width: 26,
    height: 26,
    borderRadius: 13,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  creatorNameEn: {
    fontSize: 21,
    fontWeight: '700',
  },
  roleBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 999,
    borderWidth: 1,
    marginTop: 4,
  },
  bioText: {
    textAlign: 'center',
    marginTop: 6,
  },
  sectionCard: {
    gap: 12,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingBottom: 10,
    borderBottomWidth: 1,
  },
  metaGrid: {
    gap: 8,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1,
  },
  supporterCard: {
    gap: 12,
  },
  supporterHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 8,
  },
  supporterBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  supporterOrgName: {
    fontSize: 17,
    fontWeight: '700',
  },
  supporterActions: {
    gap: 8,
    marginTop: 4,
  },
  supporterBtnPrimary: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 11,
    paddingHorizontal: 14,
    borderRadius: 12,
  },
  supporterBtnSecondary: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 12,
    borderWidth: 1,
  },
  contactList: {
    gap: 8,
  },
  contactCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
  },
  contactIconBox: {
    width: 40,
    height: 40,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  contactInfo: {
    flex: 1,
    gap: 2,
  },
  badgesWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  techBadge: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 9,
    borderWidth: 1,
  },
  footerBox: {
    alignItems: 'center',
    gap: 4,
    paddingTop: 12,
  },
  footerLogo: {
    width: 44,
    height: 44,
    marginBottom: 4,
  },
  footerBrand: {
    fontSize: 16,
    fontWeight: '700',
  },
  modalBackdrop: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalCloseBtn: {
    position: 'absolute',
    top: 48,
    end: 20,
    width: 42,
    height: 42,
    borderRadius: 21,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 10,
  },
  modalImageContainer: {
    width: '100%',
    alignItems: 'center',
    gap: 14,
  },
  fullscreenImage: {
    width: '92%',
    height: 360,
    borderRadius: 18,
  },
});
