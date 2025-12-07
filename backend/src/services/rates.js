const axios = require('axios');

const FALLBACK_RATES = {
  USD: 1,
  AFN: 87.5,
  EUR: 0.92,
  GBP: 0.78,
  JPY: 149.5,
  CAD: 1.36,
  AUD: 1.56,
  CHF: 0.91,
  CNY: 7.30,
  INR: 83.2
};

class RateService {
  constructor() {
    this.cache = {
      rates: null,
      timestamp: null,
      ttl: 5 * 60 * 1000 // 5 minutes cache
    };
  }

  async getExchangeRates() {
    // Return cached rates if still valid
    if (this.cache.rates && Date.now() - this.cache.timestamp < this.cache.ttl) {
      return this.cache.rates;
    }

    try {
      // Try to fetch from API
      const response = await axios.get(process.env.EXCHANGE_RATE_API || 'https://api.exchangerate.host/latest', {
        params: { base: 'USD' },
        timeout: 5000 // 5 second timeout
      });

      if (response.data && response.data.success !== false && response.data.rates) {
        // Merge API rates with fallback (ensuring we have our essential currencies)
        const rates = { ...response.data.rates, ...FALLBACK_RATES };
        this.cache = {
          rates,
          timestamp: Date.now(),
          ttl: 5 * 60 * 1000
        };
        console.log('✅ Fetched live exchange rates');
        return rates;
      } else {
        throw new Error('Invalid API response');
      }
    } catch (error) {
      console.warn('⚠️  Using fallback exchange rates:', error.message);
      // Return fallback rates
      return FALLBACK_RATES;
    }
  }

  async convert(amount, fromCurrency, toCurrency) {
    const rates = await this.getExchangeRates();
    
    // Normalize currency codes to uppercase
    fromCurrency = fromCurrency.toUpperCase();
    toCurrency = toCurrency.toUpperCase();
    
    // Validate currencies
    if (!rates[fromCurrency]) {
      throw new Error(`Unsupported source currency: ${fromCurrency}`);
    }
    if (!rates[toCurrency]) {
      throw new Error(`Unsupported target currency: ${toCurrency}`);
    }

    // Convert amount to USD first
    let amountInUSD;
    if (fromCurrency === 'USD') {
      amountInUSD = amount;
    } else {
      amountInUSD = amount / rates[fromCurrency];
    }

    // Convert from USD to target currency
    const convertedAmount = amountInUSD * rates[toCurrency];
    const rate = rates[toCurrency] / (fromCurrency === 'USD' ? 1 : rates[fromCurrency]);

    return {
      amount: parseFloat(amount),
      from: fromCurrency,
      to: toCurrency,
      rate: parseFloat(rate.toFixed(6)),
      converted: parseFloat(convertedAmount.toFixed(2))
    };
  }

  getAllCurrencies() {
    return Object.keys(FALLBACK_RATES);
  }
}

module.exports = new RateService();
