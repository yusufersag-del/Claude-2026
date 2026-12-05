-- Halalyst ortak ürün veri bankası (kullanıcıların girdiği içindekiler bilgileri).
-- Sonuç (helal/şüpheli) saklanmaz; uygulama her seferinde güncel kurallarla hesaplar.
CREATE TABLE IF NOT EXISTS entries (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  code TEXT NOT NULL,
  name TEXT NOT NULL DEFAULT '',
  brand TEXT NOT NULL DEFAULT '',
  ingredients TEXT NOT NULL,
  text_hash TEXT NOT NULL,
  confirmations INTEGER NOT NULL DEFAULT 1,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL,
  UNIQUE (code, text_hash)
);
CREATE INDEX IF NOT EXISTS entries_code ON entries (code);

-- Aynı cihaz aynı ürünü bir kez onaylayabilir; günlük gönderim sınırı için de kullanılır.
-- client: uygulamanın kurulumda ürettiği rastgele kimlik (kişisel bilgi değildir).
CREATE TABLE IF NOT EXISTS submissions (
  code TEXT NOT NULL,
  client TEXT NOT NULL,
  text_hash TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  PRIMARY KEY (code, client)
);
CREATE INDEX IF NOT EXISTS submissions_client ON submissions (client, created_at);

-- Fotoğraftan yazı okuma kullanım sayacı (ücretsiz kotayı aşmamak ve kötüye kullanımı önlemek için).
CREATE TABLE IF NOT EXISTS ocr_usage (
  day TEXT NOT NULL,
  client TEXT NOT NULL,
  n INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (day, client)
);

-- Kullanıcıların bildirdiği paket sembolleri (helal logosu, koşer, vegan). Sadece bilgi amaçlıdır,
-- sonucu değiştirmez. Her cihaz bir ürün için her sembolü bir kez bildirebilir.
CREATE TABLE IF NOT EXISTS symbols (
  code TEXT NOT NULL,
  client TEXT NOT NULL,
  symbol TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  PRIMARY KEY (code, client, symbol)
);
