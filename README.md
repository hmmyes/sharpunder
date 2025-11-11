# SharpUnder - Telegram Bot ile SharpXCH Bahis Otomasyonu

[![License](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![Node](https://img.shields.io/badge/node-%3E%3D18-brightgreen.svg)](https://nodejs.org)
[![N8N](https://img.shields.io/badge/n8n-compatible-orange.svg)](https://n8n.io)

Bu proje, Telegram bot'undan gelen mesajları alıp SharpXCH sitesinde otomatik bahis açan bir N8N workflow ve HTTP API sunucusudur.

## ✨ Özellikler

- 🤖 **Telegram Bot Entegrasyonu**: Telegram üzerinden kolay bahis yönetimi
- 🔍 **Otomatik Maç Arama**: SharpXCH sitesinde akıllı maç arama
- 💰 **Dinamik Bahis Miktarı**: Kasa bakiyesinin belirlenen yüzdesi kadar bahis (varsayılan %10)
- 🎯 **Esnek Bahis Tipleri**: Under 3.5 veya 4.6 back işlemleri
- ⚙️ **Kolay Konfigürasyon**: API veya mesaj üzerinden anlık ayar değişikliği
- 🔄 **N8N Workflow**: Görsel workflow yönetimi ve otomasyonu
- 🐳 **Docker Desteği**: Kolay deployment ve taşınabilirlik
- 📊 **RESTful API**: Programatik erişim için HTTP API

## 📋 Gereksinimler

- Node.js v18 veya üzeri
- npm veya yarn
- N8N (self-hosted veya cloud)
- Telegram Bot Token ([BotFather](https://t.me/botfather)'dan alın)
- SharpXCH hesabı

## 🚀 Hızlı Başlangıç

### Manuel Kurulum

```bash
# 1. Repoyu klonlayın
git clone <repository-url>
cd sharpunder

# 2. Bağımlılıkları yükleyin
npm install

# 3. Konfigürasyon dosyasını oluşturun
cp config.example.json config.json
# config.json dosyasını düzenleyin

# 4. Sunucuyu başlatın
npm start
```

### Docker ile Kurulum

```bash
# 1. Config dosyasını oluşturun
cp config.example.json config.json
# config.json dosyasını düzenleyin

# 2. Docker Compose ile başlatın
docker-compose up -d
```

Detaylı kurulum için: [SETUP.md](SETUP.md)

## Konfigürasyon

`config.json` dosyasında şu ayarları yapabilirsiniz:

- `bettingPercentage`: Kasa bakiyesinin yüzde kaçı ile bahis açılacak (varsayılan: 10)
- `betType`: Bahis tipi - "under3.5" veya "under4.6" (varsayılan: "under3.5")
- `sharpxchUrl`: SharpXCH site URL'i
- `telegramBotToken`: Telegram bot token

## 💡 Kullanım

### Telegram Üzerinden

Telegram bot'unuza mesaj gönderin:

**Basit format (varsayılan ayarlar ile):**
```
Fenerbahçe - Galatasaray
```

**Özel yüzde ile:**
```
Barcelona vs Real Madrid | 15
```

**Özel yüzde ve bahis tipi ile:**
```
Liverpool - Manchester City | 20 | under4.6
```

Bot otomatik olarak:
1. ✅ Mesajı alır
2. 🔍 SharpXCH'de maçı arar
3. 💰 Belirlenen yüzde ile bahis açar
4. 📢 Sonucu Telegram'dan bildirir

### API Üzerinden

```bash
# Bahis aç
curl -X POST http://localhost:3000/api/bet \
  -H "Content-Type: application/json" \
  -d '{
    "matchName": "Fenerbahçe - Galatasaray",
    "bettingPercentage": 10,
    "betType": "under3.5"
  }'

# Config güncelle
curl -X PUT http://localhost:3000/api/config \
  -H "Content-Type: application/json" \
  -d '{"bettingPercentage": 15}'
```

Detaylı API dokümantasyonu: [API.md](API.md)

## 📁 Proje Yapısı

```
sharpunder/
├── server.js                          # HTTP API sunucusu
├── scripts/
│   └── sharpxch-betting.js           # Puppeteer bahis scripti
├── workflows/
│   ├── telegram-betting.json         # N8N workflow (detaylı)
│   └── telegram-betting-simple.json  # N8N workflow (basit)
├── config.example.json               # Örnek konfigürasyon
├── package.json                      # Node.js bağımlılıkları
├── Dockerfile                        # Docker image tanımı
├── docker-compose.yml                # Docker Compose konfigürasyonu
├── README.md                         # Bu dosya
├── SETUP.md                          # Detaylı kurulum rehberi
└── API.md                            # API dokümantasyonu
```

## ⚙️ Konfigürasyon

`config.json` dosyasında özelleştirilebilir ayarlar:

| Ayar | Varsayılan | Açıklama |
|------|-----------|----------|
| `bettingPercentage` | 10 | Kasa bakiyesinin yüzde kaçı kullanılacak |
| `betType` | "under3.5" | Bahis tipi (under3.5 veya under4.6) |
| `sharpxchUrl` | "https://sharpxch.com" | SharpXCH site URL'i |
| `betting.minBetAmount` | 1 | Minimum bahis miktarı (TL) |
| `betting.maxBetAmount` | 1000 | Maksimum bahis miktarı (TL) |

## 🔐 Güvenlik

- ❌ API anahtarlarınızı ve token'larınızı asla commit etmeyin
- ✅ `config.json` ve `.env` dosyaları `.gitignore`'a eklenmiştir
- ✅ Production ortamında environment variable'lar kullanın
- ✅ HTTPS kullanın (production'da)
- ✅ API endpoint'lerinizi firewall ile koruyun

## 📊 Monitoring

Sunucu loglarını izleyin:

```bash
# Normal mod
npm start

# Development mod (auto-reload)
npm run dev
```

## 🐳 Docker

```bash
# Build
docker build -t sharpunder .

# Run
docker run -d -p 3000:3000 -v $(pwd)/config.json:/app/config.json sharpunder

# Docker Compose
docker-compose up -d
```

## 🤝 Katkıda Bulunma

Pull request'ler memnuniyetle karşılanır! Büyük değişiklikler için lütfen önce bir issue açın.

## 📝 Lisans

MIT

## 🔗 Bağlantılar

- [Detaylı Kurulum Rehberi](SETUP.md)
- [API Dokümantasyonu](API.md)
- [N8N Dokümantasyonu](https://docs.n8n.io)
- [Telegram Bot API](https://core.telegram.org/bots/api)

## ⚠️ Sorumluluk Reddi

Bu yazılım eğitim amaçlıdır. Kullanımından doğacak sorumluluk kullanıcıya aittir.
