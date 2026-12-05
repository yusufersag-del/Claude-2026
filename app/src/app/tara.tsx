// Barkod tarama: kamerayı açar, EAN/UPC barkodu okununca sonuç ekranına geçer.
import Ionicons from '@expo/vector-icons/Ionicons';
import { BarcodeScanningResult, CameraView, useCameraPermissions } from 'expo-camera';
import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import { useRef, useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { useT } from '@/lib/i18n';
import { cleanBarcode } from '@/lib/openFoodFacts';
import { colors, radius, space } from '@/lib/theme';

export default function ScanScreen() {
  const { t } = useT();
  const [permission, requestPermission] = useCameraPermissions();
  const [torch, setTorch] = useState(false);
  const handled = useRef(false);

  const onScan = (r: BarcodeScanningResult) => {
    if (handled.current) return;
    const code = cleanBarcode(r.data);
    if (!code) return;
    handled.current = true;
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    router.replace({ pathname: '/urun', params: { code } });
  };

  const manual = (
    <Pressable style={styles.secondaryBtn} onPress={() => router.back()} accessibilityRole="button">
      <Ionicons name="keypad-outline" size={18} color={colors.text} />
      <Text style={styles.secondaryText}>{t.halal.camera.manualShort}</Text>
    </Pressable>
  );

  if (Platform.OS === 'web') {
    return (
      <View style={styles.message}>
        <Ionicons name="phone-portrait-outline" size={48} color={colors.textMuted} />
        <Text style={styles.messageText}>{t.halal.camera.webNote}</Text>
        {manual}
      </View>
    );
  }

  if (!permission) return <View style={styles.safe} />;

  if (!permission.granted) {
    return (
      <View style={styles.message}>
        <Ionicons name="camera-outline" size={48} color={colors.textMuted} />
        <Text style={styles.messageText}>{t.halal.camera.permission}</Text>
        {permission.canAskAgain && (
          <Pressable style={styles.primaryBtn} onPress={requestPermission} accessibilityRole="button">
            <Text style={styles.primaryText}>{t.halal.camera.allow}</Text>
          </Pressable>
        )}
        {manual}
      </View>
    );
  }

  return (
    <View style={styles.safe}>
      <CameraView
        style={StyleSheet.absoluteFill}
        facing="back"
        enableTorch={torch}
        barcodeScannerSettings={{ barcodeTypes: ['ean13', 'ean8', 'upc_a', 'upc_e'] }}
        onBarcodeScanned={onScan}
      />
      <View style={styles.overlay} pointerEvents="box-none">
        <View style={styles.frame} />
        <Text style={styles.hint}>{t.halal.camera.hint}</Text>
        <View style={styles.actions}>
          <Pressable style={styles.secondaryBtn} onPress={() => router.replace('/fotolar')} accessibilityRole="button">
            <Ionicons name="images-outline" size={18} color={colors.text} />
            <Text style={styles.secondaryText}>{t.halal.photos.short}</Text>
          </Pressable>
          <Pressable style={styles.secondaryBtn} onPress={() => setTorch((v) => !v)} accessibilityRole="button">
            <Ionicons name={torch ? 'flashlight' : 'flashlight-outline'} size={18} color={colors.text} />
            <Text style={styles.secondaryText}>{t.halal.camera.torch}</Text>
          </Pressable>
          {manual}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#000' },
  overlay: { ...StyleSheet.absoluteFill, alignItems: 'center', justifyContent: 'center', gap: space(5) },
  frame: {
    width: '80%',
    maxWidth: 360,
    aspectRatio: 1.6,
    borderWidth: 3,
    borderColor: colors.gold,
    borderRadius: radius.md,
  },
  hint: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
    backgroundColor: 'rgba(0,0,0,0.55)',
    paddingHorizontal: space(4),
    paddingVertical: space(2),
    borderRadius: radius.full,
    overflow: 'hidden',
  },
  actions: { position: 'absolute', bottom: space(12), left: space(3), right: space(3), flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: space(2) },
  message: { flex: 1, backgroundColor: colors.bg, alignItems: 'center', justifyContent: 'center', gap: space(4), padding: space(8) },
  messageText: { color: colors.text, fontSize: 16, textAlign: 'center', lineHeight: 22 },
  primaryBtn: { backgroundColor: colors.gold, borderRadius: radius.full, paddingVertical: space(3), paddingHorizontal: space(6) },
  primaryText: { color: colors.bg, fontWeight: '800', fontSize: 16 },
  secondaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space(2),
    backgroundColor: 'rgba(0,0,0,0.6)',
    borderRadius: radius.full,
    paddingVertical: space(3),
    paddingHorizontal: space(4),
  },
  secondaryText: { color: colors.text, fontWeight: '600' },
});
