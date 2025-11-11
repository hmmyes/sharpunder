# SharpUnder API Dokümantasyonu

## Base URL

```
http://localhost:3000
```

Production için kendi domain'inizi kullanın.

## Endpoints

### 1. Health Check

Sunucunun çalıştığını kontrol eder.

**Endpoint:** `GET /health`

**Response:**
```json
{
  "status": "ok",
  "timestamp": "2025-11-11T10:30:00.000Z"
}
```

---

### 2. Bahis Aç

SharpXCH'de bahis açar.

**Endpoint:** `POST /api/bet`

**Request Body:**
```json
{
  "matchName": "Fenerbahçe - Galatasaray",
  "bettingPercentage": 10,
  "betType": "under3.5"
}
```

**Parametreler:**

| Parametre | Tip | Zorunlu | Varsayılan | Açıklama |
|-----------|-----|---------|------------|----------|
| `matchName` | string | ✅ Evet | - | Maç ismi (örn: "Fenerbahçe - Galatasaray") |
| `bettingPercentage` | number | ❌ Hayır | config.json'dan | Kasa bakiyesinin yüzde kaçı kullanılacak (1-100) |
| `betType` | string | ❌ Hayır | config.json'dan | Bahis tipi: "under3.5" veya "under4.6" |

**Başarılı Response (200):**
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

**Hata Response (400):**
```json
{
  "success": false,
  "error": "matchName gerekli!"
}
```

**Hata Response (500):**
```json
{
  "success": false,
  "error": "Maç bulunamadı: Fenerbahçe - Galatasaray",
  "timestamp": "2025-11-11T10:30:00.000Z"
}
```

---

### 3. Config Görüntüle

Mevcut konfigürasyonu görüntüler.

**Endpoint:** `GET /api/config`

**Response:**
```json
{
  "success": true,
  "config": {
    "bettingPercentage": 10,
    "betType": "under3.5",
    "sharpxchUrl": "https://sharpxch.com"
  }
}
```

---

### 4. Config Güncelle

Konfigürasyonu günceller ve dosyaya kaydeder.

**Endpoint:** `PUT /api/config`

**Request Body:**
```json
{
  "bettingPercentage": 15,
  "betType": "under4.6"
}
```

**Parametreler:**

| Parametre | Tip | Zorunlu | Geçerli Değerler | Açıklama |
|-----------|-----|---------|------------------|----------|
| `bettingPercentage` | number | ❌ Hayır | 1-100 | Bahis yüzdesi |
| `betType` | string | ❌ Hayır | "under3.5", "under4.6" | Bahis tipi |

**Başarılı Response (200):**
```json
{
  "success": true,
  "config": {
    "bettingPercentage": 15,
    "betType": "under4.6"
  },
  "message": "Config güncellendi"
}
```

**Hata Response (400):**
```json
{
  "success": false,
  "error": "bettingPercentage 1-100 arasında olmalı!"
}
```

---

## Örnek Kullanım

### cURL

#### Bahis Aç
```bash
curl -X POST http://localhost:3000/api/bet \
  -H "Content-Type: application/json" \
  -d '{
    "matchName": "Fenerbahçe - Galatasaray",
    "bettingPercentage": 10,
    "betType": "under3.5"
  }'
```

#### Config Güncelle
```bash
curl -X PUT http://localhost:3000/api/config \
  -H "Content-Type: application/json" \
  -d '{
    "bettingPercentage": 20,
    "betType": "under4.6"
  }'
```

#### Config Görüntüle
```bash
curl http://localhost:3000/api/config
```

### JavaScript (Axios)

```javascript
const axios = require('axios');

// Bahis aç
async function placeBet() {
  try {
    const response = await axios.post('http://localhost:3000/api/bet', {
      matchName: 'Fenerbahçe - Galatasaray',
      bettingPercentage: 10,
      betType: 'under3.5'
    });

    console.log('Bahis başarılı:', response.data);
  } catch (error) {
    console.error('Hata:', error.response.data);
  }
}

// Config güncelle
async function updateConfig() {
  try {
    const response = await axios.put('http://localhost:3000/api/config', {
      bettingPercentage: 15,
      betType: 'under4.6'
    });

    console.log('Config güncellendi:', response.data);
  } catch (error) {
    console.error('Hata:', error.response.data);
  }
}

placeBet();
updateConfig();
```

### Python (Requests)

```python
import requests

# Bahis aç
def place_bet():
    url = 'http://localhost:3000/api/bet'
    data = {
        'matchName': 'Fenerbahçe - Galatasaray',
        'bettingPercentage': 10,
        'betType': 'under3.5'
    }

    response = requests.post(url, json=data)

    if response.status_code == 200:
        print('Bahis başarılı:', response.json())
    else:
        print('Hata:', response.json())

# Config güncelle
def update_config():
    url = 'http://localhost:3000/api/config'
    data = {
        'bettingPercentage': 15,
        'betType': 'under4.6'
    }

    response = requests.put(url, json=data)
    print('Config güncellendi:', response.json())

place_bet()
update_config()
```

---

## Hata Kodları

| HTTP Status | Açıklama |
|-------------|----------|
| 200 | Başarılı |
| 400 | Geçersiz istek (eksik veya hatalı parametreler) |
| 500 | Sunucu hatası (maç bulunamadı, bahis açılamadı, vb.) |

---

## Rate Limiting

Şu anda rate limiting uygulanmamıştır. Production ortamında rate limiting eklenmesi önerilir.

Örnek rate limiting konfigürasyonu:
- 100 istek / dakika per IP
- 10 eşzamanlı bahis işlemi

---

## Güvenlik

### Önerilen Güvenlik Önlemleri

1. **Authentication**: API'ye erişim için token-based authentication ekleyin
2. **HTTPS**: Production'da mutlaka HTTPS kullanın
3. **Rate Limiting**: İstismarı önlemek için rate limiting ekleyin
4. **Input Validation**: Tüm girdileri validate edin
5. **CORS**: Sadece güvenilen domainlere izin verin
6. **Logging**: Tüm istekleri loglayın
7. **Firewall**: API'yi sadece N8N server'ına açın

### Authentication Örneği

```javascript
// Header'a token ekleyin
const headers = {
  'Content-Type': 'application/json',
  'Authorization': 'Bearer YOUR_API_TOKEN'
};

axios.post('http://localhost:3000/api/bet', data, { headers });
```

---

## Webhook Entegrasyonu

N8N dışında webhook entegrasyonu için örnek:

```javascript
// Webhook dinleyici
app.post('/webhook/bet-result', (req, res) => {
  const { success, matchName, betAmount } = req.body;

  if (success) {
    console.log(`✅ ${matchName} için ${betAmount} TL bahis açıldı`);
  } else {
    console.log(`❌ Bahis başarısız oldu`);
  }

  res.json({ received: true });
});
```

---

## Changelog

### v1.0.0 (2025-11-11)
- İlk sürüm
- Temel bahis API'si
- Config yönetimi
- Health check endpoint

---

## Destek

API ile ilgili sorularınız için issue açabilirsiniz.
