// Zikir metni fotoğrafları: kamerayla çekilir veya galeriden seçilir, sadece cihazda saklanır.
// Dosya adı kaydedilir (tam yol değil): iOS uygulama güncellemelerinde klasör yolu değişebilir.
import { Directory, File, Paths } from 'expo-file-system';
import * as ImagePicker from 'expo-image-picker';

const dir = () => new Directory(Paths.document, 'dhikr');

export const photoUri = (name: string) => new File(dir(), name).uri;

/** Fotoğraf çeker veya seçer, uygulama klasörüne kopyalar. İptal edilirse null döner. */
export async function pickDhikrPhoto(source: 'camera' | 'library'): Promise<string | null> {
  const perm =
    source === 'camera'
      ? await ImagePicker.requestCameraPermissionsAsync()
      : await ImagePicker.requestMediaLibraryPermissionsAsync();
  if (!perm.granted) throw new Error('permission');
  const opts: ImagePicker.ImagePickerOptions = { mediaTypes: ['images'], quality: 0.7 };
  const res =
    source === 'camera' ? await ImagePicker.launchCameraAsync(opts) : await ImagePicker.launchImageLibraryAsync(opts);
  if (res.canceled || !res.assets[0]) return null;
  const d = dir();
  if (!d.exists) d.create({ intermediates: true });
  const name = `${Date.now()}.jpg`;
  await new File(res.assets[0].uri).copy(new File(d, name));
  return name;
}

export function deleteDhikrPhoto(name?: string) {
  if (!name) return;
  try {
    const f = new File(dir(), name);
    if (f.exists) f.delete();
  } catch {
    // dosya zaten yoksa sorun değil
  }
}
