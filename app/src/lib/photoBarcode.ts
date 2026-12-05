// Fotoğraftan barkod okuma: önce cihazda (internetsiz, ücretsiz) denenir,
// okunamazsa fotoğraf küçültülüp Halalyst sunucusuna gönderilir ve yapay zekâ
// barkodun altındaki rakamları okur. Fotoğraf sunucuda saklanmaz.
import { BarcodeFormat, BinaryBitmap, DecodeHintType, HybridBinarizer, MultiFormatReader, RGBLuminanceSource } from '@zxing/library';
import { scanFromURLAsync } from 'expo-camera';
import { File } from 'expo-file-system';
import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';
import * as ImagePicker from 'expo-image-picker';
import { decode } from 'jpeg-js';
import { Platform } from 'react-native';
import { getClientId } from '@/lib/community';
import { cleanBarcode } from '@/lib/openFoodFacts';

const API = 'https://api.gethalalyst.com/v1/ocr';

/** Galeriden en fazla 10 fotoğraf seçtirir. İptal edilirse boş liste döner. */
export async function pickBarcodePhotos(): Promise<string[]> {
  const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
  if (!perm.granted) throw new Error('permission');
  const res = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ['images'],
    allowsMultipleSelection: true,
    selectionLimit: 10,
    orderedSelection: true,
    quality: 1,
  });
  return res.canceled ? [] : res.assets.map((a) => a.uri);
}

async function resized(uri: string, max: number, base64: boolean, rotate = 0) {
  const ctx = ImageManipulator.manipulate(uri);
  if (rotate) ctx.rotate(rotate);
  ctx.resize({ width: max });
  const ref = await ctx.renderAsync();
  // Dikey fotoğraflarda yükseklik sınırlansın diye ölçüye göre tekrar küçültülür.
  if (ref.height > ref.width) {
    const ctx2 = ImageManipulator.manipulate(uri);
    if (rotate) ctx2.rotate(rotate);
    ctx2.resize({ height: max });
    return (await ctx2.renderAsync()).saveAsync({ format: SaveFormat.JPEG, compress: 0.75, base64 });
  }
  return ref.saveAsync({ format: SaveFormat.JPEG, compress: 0.75, base64 });
}

/** Cihazda okuma. Android'de sistemin barkod okuyucusu, iPhone'da uygulama içi okuyucu. */
async function readOnDevice(uri: string): Promise<string[]> {
  try {
    if (Platform.OS === 'android') {
      const found = await scanFromURLAsync(uri, ['ean13', 'ean8', 'upc_a', 'upc_e']);
      return found.map((r) => cleanBarcode(r.data)).filter((c): c is string => !!c);
    }
    const img = await resized(uri, 1400, false);
    const bytes = await new File(img.uri).bytes();
    const raw = decode(bytes, { useTArray: true, formatAsRGBA: true });
    const lum = new Uint8ClampedArray(raw.width * raw.height);
    for (let i = 0, o = 0; i < lum.length; i++, o += 4) {
      lum[i] = (raw.data[o] * 306 + raw.data[o + 1] * 601 + raw.data[o + 2] * 117) >> 10;
    }
    const reader = new MultiFormatReader();
    reader.setHints(
      new Map<DecodeHintType, unknown>([
        [DecodeHintType.POSSIBLE_FORMATS, [BarcodeFormat.EAN_13, BarcodeFormat.EAN_8, BarcodeFormat.UPC_A, BarcodeFormat.UPC_E]],
        [DecodeHintType.TRY_HARDER, true],
      ]),
    );
    // Barkod yan duruyorsa: görüntü 90° döndürülerek tekrar denenir.
    const rotated = new Uint8ClampedArray(lum.length);
    for (let y = 0; y < raw.height; y++) {
      for (let x = 0; x < raw.width; x++) rotated[x * raw.height + (raw.height - 1 - y)] = lum[y * raw.width + x];
    }
    let result;
    for (const [data, w, h] of [[lum, raw.width, raw.height], [rotated, raw.height, raw.width]] as const) {
      try {
        result = reader.decode(new BinaryBitmap(new HybridBinarizer(new RGBLuminanceSource(data, w, h))));
        break;
      } catch {
        reader.reset();
      }
    }
    if (!result) return [];
    const code = cleanBarcode(result.getText());
    return code ? [code] : [];
  } catch {
    return [];
  }
}

export type PhotoReadError = 'no_code' | 'limit' | 'failed';
export type PhotoRead = { codes: string[]; unverified?: boolean };

async function askServer(uri: string, rotate: number): Promise<PhotoRead> {
  let r: Response;
  try {
    const img = await resized(uri, 1600, true, rotate);
    r = await fetch(API, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ image: img.base64, client: await getClientId(), mode: 'barcode' }),
    });
  } catch {
    throw 'failed' as PhotoReadError;
  }
  if (r.status === 422) throw 'no_code' as PhotoReadError;
  if (r.status === 429) throw 'limit' as PhotoReadError;
  if (!r.ok) throw 'failed' as PhotoReadError;
  const j = (await r.json()) as { codes?: string[]; unverified?: boolean };
  const codes = (j.codes ?? []).map((c) => cleanBarcode(c)).filter((c): c is string => !!c);
  if (!codes.length) throw 'no_code' as PhotoReadError;
  return { codes, unverified: j.unverified };
}

/** Bir fotoğraftaki barkodları okur. Hiç bulunamazsa PhotoReadError fırlatır. */
export async function readBarcodes(uri: string): Promise<PhotoRead> {
  const local = await readOnDevice(uri);
  if (local.length) return { codes: local };
  // Barkod yan veya ters duruyor olabilir: doğrulanmış bir okuma çıkana kadar dört yön denenir.
  const unverified: string[] = [];
  let lastError: PhotoReadError = 'no_code';
  for (const rotate of [0, 180, 90, 270]) {
    try {
      const r = await askServer(uri, rotate);
      if (!r.unverified) return r;
      unverified.push(...r.codes);
      // İki farklı yönde aynı numara okunduysa güvenilir sayılır.
      const twice = r.codes.find((c) => unverified.filter((u) => u === c).length >= 2);
      if (twice) return { codes: [twice] };
    } catch (e) {
      if (e !== 'no_code') {
        lastError = e as PhotoReadError;
        if (e === 'limit') break;
      }
    }
  }
  if (unverified.length) return { codes: [unverified[0]], unverified: true };
  throw lastError;
}
