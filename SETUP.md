# SharpUnder Kurulum Rehberi

Bu doküman, SharpUnder projesinin adım adım kurulumunu ve yapılandırılmasını açıklar.

## 📋 Gereksinimler

- Node.js v18 veya üzeri
- npm veya yarn
- N8N (self-hosted veya cloud)
- Telegram Bot Token
- SharpXCH hesabı

## 🚀 Kurulum Adımları

### 1. Projeyi İndirin

```bash
git clone <repository-url>
cd sharpunder
```

### 2. Bağımlılıkları Yükleyin

```bash
npm install
```

Bu komut şu paketleri yükleyecek:
- `express` - HTTP server
- `puppeteer` - Browser automation
- `axios` - HTTP client
- `dotenv` - Environment variables
- `body-parser` - JSON parsing

### 3. Konfigürasyon Dosyalarını Oluşturun

#### config.json

```bash
cp config.example.json config.json
```

`config.json` dosyasını düzenleyin:

```json
{
  "bettingPercentage": 10,
  "betType": "under3.5",
  "sharpxchUrl": "https://sharpxch.com",
  "sharpxchApiUrl": "https://api.sharpxch.com",
  "telegram": {
    "botToken": "YOUR_TELEGRAM_BOT_TOKEN"
  },
  "sharpxch": {
    "username": "your_username",
    "password": "your_password",
    "apiKey": "your_api_key"
  },
  "betting": {
    "minBetAmount": 1,
    "maxBetAmount": 1000,
    "defaultOdds": 1.5
  },
  "notifications": {
    "enabled": true,
    "notifyOnSuccess": true,
    "notifyOnError": true
  }
}
```

#### .env (Opsiyonel)

```bash
cp .env.example .env
```

`.env` dosyasını düzenleyin:

```env
PORT=3000
TELEGRAM_BOT_TOKEN=your_telegram_bot_token
SHARPXCH_USERNAME=your_username
SHARPXCH_PASSWORD=your_password
```

### 4. Telegram Bot Oluşturun

1. Telegram'da [@BotFather](https://t.me/botfather) ile konuşun
2. `/newbot` komutunu gönderin
3. Bot için bir isim seçin (örn: "SharpUnder Betting Bot")
4. Bot için bir kullanıcı adı seçin (örn: "sharpunder_bot")
5. BotFather size bir token verecek, bunu kopyalayın
6. Token'ı `config.json` veya `.env` dosyasına ekleyin

### 5. HTTP Server'ı Başlatın

```bash
npm start
```

Server başarıyla başladığında şu çıktıyı göreceksiniz:

```
╔════════════════════════════════════════╗
║  SharpUnder Betting Server             ║
╚════════════════════════════════════════╝

🚀 Server çalışıyor: http://localhost:3000

📍 Endpoints:
   GET  /health          - Health check
   POST /api/bet         - Bahis aç
   GET  /api/config      - Config görüntüle
   PUT  /api/config      - Config güncelle

⚙️  Mevcut ayarlar:
   Bahis yüzdesi: 10%
   Bahis tipi: under3.5
```

### 6. N8N Kurulumu

#### N8N'i Yükleyin (eğer yoksa)

```bash
npm install -g n8n
```

#### N8N'i Başlatın

```bash
n8n start
```

N8N varsayılan olarak `http://localhost:5678` adresinde çalışacaktır.

#### Workflow'u İçe Aktarın

1. N8N arayüzüne gidin: `http://localhost:5678`
2. Sol menüden "Workflows" seçeneğine tıklayın
3. "Import from File" butonuna tıklayın
4. `workflows/telegram-betting-simple.json` dosyasını seçin
5. Workflow import edilecektir

#### Telegram Credentials'ı Ekleyin

1. Workflow'da "Telegram Bot Trigger" node'una tıklayın
2. "Create New Credential" butonuna tıklayın
3. Telegram Bot Token'ınızı girin
4. "Save" butonuna tıklayın
5. Diğer Telegram node'ları için de aynı credential'ı seçin

#### Webhook URL'ini Ayarlayın

1. "Telegram Bot Trigger" node'unu açın
2. "Test" butonuna tıklayın
3. Telegram bot'unuza bir mesaj gönderin (örn: "/start")
4. N8N webhook'u otomatik olarak kaydedecektir

#### Workflow'u Aktifleştirin

1. Sağ üstteki "Inactive" toggle'ına tıklayın
2. "Active" konumuna getirin
3. Workflow artık çalışıyor!

## 🧪 Test

### 1. HTTP Endpoint'i Test Edin

```bash
curl -X POST http://localhost:3000/api/bet \
  -H "Content-Type: application/json" \
  -d '{
    "matchName": "Fenerbahçe - Galatasaray",
    "bettingPercentage": 10,
    "betType": "under3.5"
  }'
```

Başarılı yanıt:

```json
{
  "success": true,
  "data": {
    "matchName": "Fenerbahçe - Galatasaray",
    "betType": "Under 3.5",
    "betAmount": "100.00",
    "balance": 1000,
    "remainingBalance": "900.00",
    "percentage": 10
  },
  "timestamp": "2025-11-11T10:30:00.000Z"
}
```

### 2. Telegram Bot'u Test Edin

Telegram'da bot'unuza şu mesajları gönderin:

**Basit format:**
```
Fenerbahçe - Galatasaray
```

**Özel yüzde ile:**
```
Barcelona vs Real Madrid | 15
```

**Özel yüzde ve tip ile:**
```
Liverpool - Manchester City | 20 | under4.6
```

## ⚙️ Konfigürasyon Değiştirme

### API Üzerinden

Config'i görüntüleyin:
```bash
curl http://localhost:3000/api/config
```

Config'i güncelleyin:
```bash
curl -X PUT http://localhost:3000/api/config \
  -H "Content-Type: application/json" \
  -d '{
    "bettingPercentage": 15,
    "betType": "under4.6"
  }'
```

### Telegram Üzerinden (Her Mesajda)

Mesaj gönderirken özel parametreler ekleyin:

```
Maç İsmi | Yüzde | Tip
```

Örnek:
```
Fenerbahçe - Galatasaray | 20 | under4.6
```

## 🔧 Sorun Giderme

### Server Başlamıyor

- `config.json` dosyasının doğru formatta olduğundan emin olun
- Port 3000'in kullanılmadığından emin olun veya `.env`'de farklı bir port belirleyin

### Telegram Mesajları Gelmiyor

- Bot token'ının doğru olduğundan emin olun
- N8N workflow'unun aktif olduğundan emin olun
- Webhook'un doğru kaydedildiğinden emin olun

### SharpXCH'ye Bağlanılamıyor

- Kullanıcı adı ve şifrenin doğru olduğundan emin olun
- SharpXCH URL'inin doğru olduğundan emin olun
- Puppeteer'ın düzgün kurulduğundan emin olun

### Maç Bulunamıyor

- Maç ismini doğru formatta yazdığınızdan emin olun
- SharpXCH'de maçın mevcut olduğundan emin olun
- Arama selector'larının güncel olduğundan emin olun

## 📊 Monitoring

Server loglarını izleyin:

```bash
npm start
```

Veya development mode'da (auto-reload):

```bash
npm run dev
```

## 🔒 Güvenlik Önerileri

1. ❌ `config.json` ve `.env` dosyalarını asla commit etmeyin
2. ✅ Production'da environment variable'lar kullanın
3. ✅ Güçlü şifreler kullanın
4. ✅ API endpoint'lerini firewall ile koruyun
5. ✅ HTTPS kullanın (production'da)
6. ✅ Rate limiting ekleyin
7. ✅ Logları düzenli kontrol edin

## 🚀 Production'a Alma

### PM2 ile Çalıştırma

```bash
npm install -g pm2
pm2 start server.js --name sharpunder
pm2 save
pm2 startup
```

### Docker ile Çalıştırma

(Dockerfile örneği ayrı bir dosyada sağlanacaktır)

## 📝 Notlar

- Varsayılan bahis yüzdesi: %10
- Varsayılan bahis tipi: under3.5
- Minimum bahis: 1 TL
- Maksimum bahis: 1000 TL
- Timeout: 5 dakika (300 saniye)

## 🤝 Destek

Sorularınız için issue açabilir veya pull request gönderebilirsiniz.
