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
