// İçindekiler fotoğrafını okur: fotoğraf küçültülür, Halalyst sunucusuna gönderilir,
// yapay zekâ yazıyı metne çevirir. Fotoğraf sunucuda saklanmaz.
import * as ImagePicker from 'expo-image-picker';
import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';
import { getClientId } from '@/lib/community';

const API = 'https://api.gethalalyst.com/v1/ocr';

export type OcrError = 'permission' | 'no_text' | 'limit' | 'failed';

/** Kamerayı açar, fotoğrafı okur. İptal edilirse null döner; sorun olursa OcrError fırlatır. */
export async function scanIngredients(source: 'camera' | 'library'): Promise<string | null> {
  const perm =
    source === 'camera'
      ? await ImagePicker.requestCameraPermissionsAsync()
      : await ImagePicker.requestMediaLibraryPermissionsAsync();
  if (!perm.granted) throw 'permission' as OcrError;
  const opts: ImagePicker.ImagePickerOptions = { mediaTypes: ['images'], quality: 1, allowsEditing: true };
  const res =
    source === 'camera' ? await ImagePicker.launchCameraAsync(opts) : await ImagePicker.launchImageLibraryAsync(opts);
  const asset = res.canceled ? undefined : res.assets[0];
  if (!asset) return null;

  // Yan çekilmiş fotoğraflarda yazı okunamazsa fotoğraf çevrilip tekrar denenir.
  for (const rotate of [0, 90, 270]) {
    const text = await readText(asset, rotate);
    if (text) return text;
  }
  throw 'no_text' as OcrError;
}

async function readText(asset: ImagePicker.ImagePickerAsset, rotate: number): Promise<string | null> {
  const ctx = ImageManipulator.manipulate(asset.uri);
  const longest = Math.max(asset.width || 0, asset.height || 0);
  if (longest > 1600) {
    if ((asset.width || 0) >= (asset.height || 0)) ctx.resize({ width: 1600 });
    else ctx.resize({ height: 1600 });
  }
  if (rotate) ctx.rotate(rotate);
  const img = await (await ctx.renderAsync()).saveAsync({ format: SaveFormat.JPEG, compress: 0.7, base64: true });
  if (!img.base64) throw 'failed' as OcrError;

  let r: Response;
  try {
    r = await fetch(API, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ image: img.base64, client: await getClientId() }),
    });
  } catch {
    throw 'failed' as OcrError;
  }
  if (r.status === 422) return null;
  if (r.status === 429) throw 'limit' as OcrError;
  if (!r.ok) throw 'failed' as OcrError;
  const j = (await r.json()) as { text?: string };
  return j.text || null;
}

/** Paket fotoğrafındaki sembolleri (helal logosu, koşer, vegan…) bulur. İptal edilirse null döner. */
export async function detectSymbols(source: 'camera' | 'library'): Promise<string[] | null> {
  const perm =
    source === 'camera'
      ? await ImagePicker.requestCameraPermissionsAsync()
      : await ImagePicker.requestMediaLibraryPermissionsAsync();
  if (!perm.granted) throw 'permission' as OcrError;
  const opts: ImagePicker.ImagePickerOptions = { mediaTypes: ['images'], quality: 1, allowsEditing: true };
  const res =
    source === 'camera' ? await ImagePicker.launchCameraAsync(opts) : await ImagePicker.launchImageLibraryAsync(opts);
  const asset = res.canceled ? undefined : res.assets[0];
  if (!asset) return null;
  const ctx = ImageManipulator.manipulate(asset.uri);
  if (Math.max(asset.width || 0, asset.height || 0) > 1600) {
    if ((asset.width || 0) >= (asset.height || 0)) ctx.resize({ width: 1600 });
    else ctx.resize({ height: 1600 });
  }
  const img = await (await ctx.renderAsync()).saveAsync({ format: SaveFormat.JPEG, compress: 0.8, base64: true });
  if (!img.base64) throw 'failed' as OcrError;
  let r: Response;
  try {
    r = await fetch(API, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ image: img.base64, client: await getClientId(), mode: 'symbols' }),
    });
  } catch {
    throw 'failed' as OcrError;
  }
  if (r.status === 429) throw 'limit' as OcrError;
  if (!r.ok) throw 'failed' as OcrError;
  const j = (await r.json()) as { symbols?: string[] };
  return j.symbols ?? [];
}
