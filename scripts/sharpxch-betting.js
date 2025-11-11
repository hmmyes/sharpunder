/**
 * SharpXCH Betting Script
 * Puppeteer kullanarak SharpXCH sitesinde maç arama ve bahis açma
 */

const puppeteer = require('puppeteer');
const fs = require('fs');
const path = require('path');

class SharpXCHBetting {
  constructor(config) {
    this.config = config;
    this.browser = null;
    this.page = null;
  }

  /**
   * Browser'ı başlat
   */
  async init() {
    console.log('🚀 Browser başlatılıyor...');
    this.browser = await puppeteer.launch({
      headless: false, // Debug için görünür mod
      args: ['--no-sandbox', '--disable-setuid-sandbox']
    });
    this.page = await this.browser.newPage();
    await this.page.setViewport({ width: 1366, height: 768 });
  }

  /**
   * SharpXCH'ye login ol
   */
  async login() {
    console.log('🔐 SharpXCH\'ye giriş yapılıyor...');

    await this.page.goto(this.config.sharpxchUrl, {
      waitUntil: 'networkidle2'
    });

    // Login formunu bul ve doldur
    await this.page.waitForSelector('input[name="username"], input[type="email"]', {
      timeout: 10000
    });

    await this.page.type('input[name="username"], input[type="email"]',
      this.config.sharpxch.username);
    await this.page.type('input[name="password"], input[type="password"]',
      this.config.sharpxch.password);

    // Login butonuna tıkla
    await this.page.click('button[type="submit"], input[type="submit"]');

    await this.page.waitForNavigation({ waitUntil: 'networkidle2' });
    console.log('✅ Giriş başarılı!');
  }

  /**
   * Kasa bakiyesini al
   */
  async getBalance() {
    console.log('💰 Bakiye kontrol ediliyor...');

    // Bakiye elementini bul
    const balanceSelectors = [
      '.balance',
      '.account-balance',
      '[data-testid="balance"]',
      '.wallet-balance'
    ];

    let balance = 0;
    for (const selector of balanceSelectors) {
      try {
        const balanceElement = await this.page.$(selector);
        if (balanceElement) {
          const balanceText = await this.page.evaluate(el => el.textContent, balanceElement);
          // Sayısal değeri çıkar (örn: "1,234.56 TL" -> 1234.56)
          balance = parseFloat(balanceText.replace(/[^0-9.]/g, ''));
          if (!isNaN(balance)) {
            console.log(`💵 Mevcut bakiye: ${balance} TL`);
            return balance;
          }
        }
      } catch (error) {
        continue;
      }
    }

    throw new Error('Bakiye bulunamadı!');
  }

  /**
   * Maçı ara
   */
  async searchMatch(matchName) {
    console.log(`🔍 Maç aranıyor: ${matchName}`);

    // Arama kutusunu bul
    const searchSelectors = [
      'input[type="search"]',
      'input[placeholder*="Ara"]',
      'input[placeholder*="Search"]',
      '.search-input',
      '#search'
    ];

    let searchInput = null;
    for (const selector of searchSelectors) {
      try {
        searchInput = await this.page.$(selector);
        if (searchInput) {
          console.log(`✓ Arama kutusu bulundu: ${selector}`);
          break;
        }
      } catch (error) {
        continue;
      }
    }

    if (!searchInput) {
      throw new Error('Arama kutusu bulunamadı!');
    }

    // Arama yap
    await searchInput.type(matchName, { delay: 100 });
    await this.page.keyboard.press('Enter');

    // Sonuçların yüklenmesini bekle
    await this.page.waitForTimeout(2000);

    // İlk maç sonucunu bul
    const matchSelectors = [
      '.match-item',
      '.event-item',
      '[data-testid="match"]',
      '.fixture'
    ];

    let matchElement = null;
    for (const selector of matchSelectors) {
      try {
        matchElement = await this.page.$(selector);
        if (matchElement) {
          console.log(`✓ Maç bulundu: ${selector}`);
          await matchElement.click();
          await this.page.waitForTimeout(1000);
          return true;
        }
      } catch (error) {
        continue;
      }
    }

    throw new Error(`Maç bulunamadı: ${matchName}`);
  }

  /**
   * Bahis aç
   */
  async placeBet(betType, betAmount) {
    console.log(`🎯 Bahis açılıyor: ${betType} - ${betAmount} TL`);

    // Under 3.5 veya 4.6 butonunu bul
    const betSelectors = [
      `button:has-text("${betType}")`,
      `[data-market="${betType}"]`,
      `.bet-${betType.replace('.', '-')}`,
      `a:has-text("${betType}")`
    ];

    // Alternatif arama: tüm butonları kontrol et
    const buttons = await this.page.$$('button, a.bet-button');

    for (const button of buttons) {
      const buttonText = await this.page.evaluate(el => el.textContent, button);

      if (buttonText.includes(betType) ||
          buttonText.includes('Under 3.5') ||
          buttonText.includes('Under 4.6')) {
        console.log(`✓ Bahis butonu bulundu: ${buttonText}`);
        await button.click();
        await this.page.waitForTimeout(1000);
        break;
      }
    }

    // Bahis slip'ine miktar gir
    const amountInput = await this.page.$('input[name="stake"], input[type="number"]');
    if (!amountInput) {
      throw new Error('Bahis miktarı girişi bulunamadı!');
    }

    await amountInput.click({ clickCount: 3 }); // Mevcut değeri seç
    await amountInput.type(betAmount.toString());
    await this.page.waitForTimeout(500);

    // Bahsi onayla
    const confirmSelectors = [
      'button:has-text("Place Bet")',
      'button:has-text("Bahis Yap")',
      'button:has-text("Onayla")',
      'button[type="submit"]'
    ];

    for (const selector of confirmSelectors) {
      try {
        const confirmButton = await this.page.$(selector);
        if (confirmButton) {
          console.log('✓ Onay butonu bulundu');
          await confirmButton.click();
          await this.page.waitForTimeout(2000);
          console.log('✅ Bahis başarıyla açıldı!');
          return true;
        }
      } catch (error) {
        continue;
      }
    }

    throw new Error('Bahis onay butonu bulunamadı!');
  }

  /**
   * Ana işlem akışı
   */
  async processBet(matchName) {
    try {
      // 1. Login
      await this.login();

      // 2. Bakiye kontrol
      const balance = await this.getBalance();

      // 3. Bahis miktarını hesapla
      const bettingPercentage = this.config.bettingPercentage || 10;
      const betAmount = (balance * bettingPercentage) / 100;

      console.log(`📊 Bahis miktarı: ${betAmount.toFixed(2)} TL (Bakiyenin %${bettingPercentage})`);

      // Minimum ve maksimum kontrol
      if (betAmount < this.config.betting.minBetAmount) {
        throw new Error(`Bahis miktarı çok düşük! Min: ${this.config.betting.minBetAmount} TL`);
      }
      if (betAmount > this.config.betting.maxBetAmount) {
        throw new Error(`Bahis miktarı çok yüksek! Max: ${this.config.betting.maxBetAmount} TL`);
      }

      // 4. Maçı ara
      await this.searchMatch(matchName);

      // 5. Bahis aç
      const betType = this.config.betType === 'under4.6' ? 'Under 4.6' : 'Under 3.5';
      await this.placeBet(betType, betAmount.toFixed(2));

      return {
        success: true,
        matchName,
        betType,
        betAmount: betAmount.toFixed(2),
        balance
      };

    } catch (error) {
      console.error('❌ Hata:', error.message);
      throw error;
    }
  }

  /**
   * Browser'ı kapat
   */
  async close() {
    if (this.browser) {
      await this.browser.close();
      console.log('🔒 Browser kapatıldı');
    }
  }
}

/**
 * Script'i doğrudan çalıştırmak için
 */
async function main() {
  // Config dosyasını yükle
  const configPath = path.join(__dirname, '..', 'config.json');

  if (!fs.existsSync(configPath)) {
    console.error('❌ config.json dosyası bulunamadı!');
    console.log('💡 config.example.json dosyasını config.json olarak kopyalayıp düzenleyin.');
    process.exit(1);
  }

  const config = JSON.parse(fs.readFileSync(configPath, 'utf8'));

  // Komut satırından maç adı al
  const matchName = process.argv[2];

  if (!matchName) {
    console.error('❌ Maç adı belirtilmedi!');
    console.log('Kullanım: node sharpxch-betting.js "Fenerbahçe - Galatasaray"');
    process.exit(1);
  }

  const betting = new SharpXCHBetting(config);

  try {
    await betting.init();
    const result = await betting.processBet(matchName);

    console.log('\n✅ İşlem Tamamlandı!');
    console.log('═══════════════════════════════');
    console.log(`🏆 Maç: ${result.matchName}`);
    console.log(`💰 Bahis: ${result.betAmount} TL`);
    console.log(`📊 Tip: ${result.betType} (Back)`);
    console.log(`💳 Bakiye: ${result.balance} TL`);
    console.log('═══════════════════════════════\n');

  } catch (error) {
    console.error('\n❌ İşlem Başarısız!');
    console.error('═══════════════════════════════');
    console.error(error.message);
    console.error('═══════════════════════════════\n');
    process.exit(1);
  } finally {
    await betting.close();
  }
}

// Export for use in N8N
module.exports = SharpXCHBetting;

// Run if executed directly
if (require.main === module) {
  main();
}
