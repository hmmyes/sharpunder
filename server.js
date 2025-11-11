/**
 * HTTP Server for N8N Integration
 * N8N workflow'unun Puppeteer betting script'ini çağırması için API endpoint
 */

const express = require('express');
const bodyParser = require('body-parser');
const SharpXCHBetting = require('./scripts/sharpxch-betting');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(bodyParser.json());

// Config dosyasını yükle
let config;
try {
  const configPath = path.join(__dirname, 'config.json');
  config = JSON.parse(fs.readFileSync(configPath, 'utf8'));
  console.log('✅ Config yüklendi');
} catch (error) {
  console.error('❌ Config dosyası yüklenemedi!', error.message);
  process.exit(1);
}

/**
 * Health check endpoint
 */
app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString()
  });
});

/**
 * Bahis açma endpoint
 * POST /api/bet
 * Body: {
 *   matchName: "Fenerbahçe - Galatasaray",
 *   bettingPercentage: 10,  // opsiyonel, default config'den gelir
 *   betType: "under3.5"     // opsiyonel, default config'den gelir
 * }
 */
app.post('/api/bet', async (req, res) => {
  const { matchName, bettingPercentage, betType } = req.body;

  // Validation
  if (!matchName || matchName.trim() === '') {
    return res.status(400).json({
      success: false,
      error: 'matchName gerekli!'
    });
  }

  console.log(`\n🎲 Yeni bahis talebi: ${matchName}`);
  console.log(`📊 Yüzde: ${bettingPercentage || config.bettingPercentage}%`);
  console.log(`🎯 Tip: ${betType || config.betType}\n`);

  // Config'i güncelle
  const bettingConfig = {
    ...config,
    bettingPercentage: bettingPercentage || config.bettingPercentage,
    betType: betType || config.betType
  };

  const betting = new SharpXCHBetting(bettingConfig);

  try {
    await betting.init();
    const result = await betting.processBet(matchName);

    res.json({
      success: true,
      data: {
        matchName: result.matchName,
        betType: result.betType,
        betAmount: result.betAmount,
        balance: result.balance,
        remainingBalance: (result.balance - parseFloat(result.betAmount)).toFixed(2),
        percentage: bettingConfig.bettingPercentage
      },
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('❌ Bahis hatası:', error.message);

    res.status(500).json({
      success: false,
      error: error.message,
      timestamp: new Date().toISOString()
    });

  } finally {
    await betting.close();
  }
});

/**
 * Config güncelleme endpoint
 * PUT /api/config
 * Body: {
 *   bettingPercentage: 15,
 *   betType: "under4.6"
 * }
 */
app.put('/api/config', (req, res) => {
  const { bettingPercentage, betType } = req.body;

  if (bettingPercentage !== undefined) {
    if (bettingPercentage < 1 || bettingPercentage > 100) {
      return res.status(400).json({
        success: false,
        error: 'bettingPercentage 1-100 arasında olmalı!'
      });
    }
    config.bettingPercentage = bettingPercentage;
  }

  if (betType !== undefined) {
    if (!['under3.5', 'under4.6'].includes(betType)) {
      return res.status(400).json({
        success: false,
        error: 'betType "under3.5" veya "under4.6" olmalı!'
      });
    }
    config.betType = betType;
  }

  // Config dosyasını güncelle
  try {
    const configPath = path.join(__dirname, 'config.json');
    fs.writeFileSync(configPath, JSON.stringify(config, null, 2));

    res.json({
      success: true,
      config: {
        bettingPercentage: config.bettingPercentage,
        betType: config.betType
      },
      message: 'Config güncellendi'
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Config dosyası güncellenemedi!'
    });
  }
});

/**
 * Mevcut config'i getir
 * GET /api/config
 */
app.get('/api/config', (req, res) => {
  res.json({
    success: true,
    config: {
      bettingPercentage: config.bettingPercentage,
      betType: config.betType,
      sharpxchUrl: config.sharpxchUrl
    }
  });
});

// Server'ı başlat
app.listen(PORT, () => {
  console.log('╔════════════════════════════════════════╗');
  console.log('║  SharpUnder Betting Server             ║');
  console.log('╚════════════════════════════════════════╝');
  console.log('');
  console.log(`🚀 Server çalışıyor: http://localhost:${PORT}`);
  console.log('');
  console.log('📍 Endpoints:');
  console.log(`   GET  /health          - Health check`);
  console.log(`   POST /api/bet         - Bahis aç`);
  console.log(`   GET  /api/config      - Config görüntüle`);
  console.log(`   PUT  /api/config      - Config güncelle`);
  console.log('');
  console.log('⚙️  Mevcut ayarlar:');
  console.log(`   Bahis yüzdesi: ${config.bettingPercentage}%`);
  console.log(`   Bahis tipi: ${config.betType}`);
  console.log('');
  console.log('═══════════════════════════════════════════');
  console.log('');
});

// Graceful shutdown
process.on('SIGINT', () => {
  console.log('\n👋 Server kapatılıyor...');
  process.exit(0);
});
