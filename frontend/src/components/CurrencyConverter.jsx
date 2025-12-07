import React, { useState, useEffect } from 'react';
import { FaExchangeAlt, FaCalculator } from 'react-icons/fa';
import api from '../services/api';

const CurrencyConverter = () => {
  const [amount, setAmount] = useState(70);
  const [fromCurrency, setFromCurrency] = useState('USD');
  const [toCurrency, setToCurrency] = useState('AFN');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [currencies, setCurrencies] = useState(['USD', 'AFN', 'EUR', 'GBP']);

  useEffect(() => {
    fetchCurrencies();
  }, []);

  const fetchCurrencies = async () => {
    try {
      const response = await api.get('/convert/currencies');
      if (response.data.data) {
        setCurrencies(response.data.data);
      }
    } catch (err) {
      console.error('Error fetching currencies:', err);
    }
  };

  const handleConvert = async (e) => {
    e.preventDefault();
    
    if (!amount || amount <= 0) {
      setError('Please enter a valid amount');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const response = await api.post('/convert', {
        amount: parseFloat(amount),
        from: fromCurrency,
        to: toCurrency
      });

      setResult(response.data.data);
    } catch (err) {
      setError(err.response?.data?.error || 'Conversion failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const swapCurrencies = () => {
    setFromCurrency(toCurrency);
    setToCurrency(fromCurrency);
  };

  return (
    <div>
      <form onSubmit={handleConvert} className="space-y-6">
        <div className="space-y-4">
          {/* Amount Input */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Amount
            </label>
            <div className="relative">
              <input
                type="number"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                step="0.01"
                min="0"
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Enter amount"
              />
              <div className="absolute right-3 top-3 text-gray-500">
                {fromCurrency}
              </div>
            </div>
          </div>

          {/* Currency Selection */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                From Currency
              </label>
              <select
                value={fromCurrency}
                onChange={(e) => setFromCurrency(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                {currencies.map((currency) => (
                  <option key={currency} value={currency}>
                    {currency}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center justify-center">
              <button
                type="button"
                onClick={swapCurrencies}
                className="p-3 bg-gray-100 hover:bg-gray-200 rounded-xl transition-colors"
                title="Swap currencies"
              >
                <FaExchangeAlt className="text-gray-600" />
              </button>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                To Currency
              </label>
              <select
                value={toCurrency}
                onChange={(e) => setToCurrency(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                {currencies.map((currency) => (
                  <option key={currency} value={currency}>
                    {currency}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Convert Button */}
        <button
          type="submit"
          disabled={loading}
          className="w-full bg-gradient-to-r from-blue-600 to-blue-700 text-white font-semibold py-3 px-6 rounded-xl hover:from-blue-700 hover:to-blue-800 transition-all transform hover:-translate-y-0.5 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-3"
        >
          <FaCalculator />
          <span>{loading ? 'Converting...' : 'Convert Currency'}</span>
        </button>

        {/* Error Message */}
        {error && (
          <div className="p-3 bg-red-50 border border-red-200 rounded-xl">
            <p className="text-red-600 text-sm">{error}</p>
          </div>
        )}
      </form>

      {/* Result Display */}
      {result && (
        <div className="mt-8 p-6 bg-gradient-to-br from-blue-50 to-indigo-50 rounded-2xl border border-blue-100">
          <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center space-x-2">
            <FaExchangeAlt className="text-blue-600" />
            <span>Conversion Result</span>
          </h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-white p-4 rounded-xl shadow-sm">
              <p className="text-sm text-gray-600">Original Amount</p>
              <p className="text-2xl font-bold text-gray-800">
                {result.amount.toFixed(2)} {result.from}
              </p>
            </div>
            
            <div className="bg-white p-4 rounded-xl shadow-sm">
              <p className="text-sm text-gray-600">Converted Amount</p>
              <p className="text-2xl font-bold text-green-600">
                {result.converted.toFixed(2)} {result.to}
              </p>
            </div>
          </div>

          <div className="mt-4 pt-4 border-t border-blue-100">
            <div className="flex justify-between items-center">
              <div>
                <p className="text-sm text-gray-600">Exchange Rate</p>
                <p className="text-lg font-semibold text-blue-600">
                  1 {result.from} = {result.rate.toFixed(6)} {result.to}
                </p>
              </div>
              <div className="text-right">
                <p className="text-sm text-gray-600">Last Updated</p>
                <p className="text-sm text-gray-500">
                  {new Date().toLocaleTimeString()}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Quick Conversion Tips */}
      <div className="mt-6 pt-6 border-t border-gray-200">
        <h4 className="text-sm font-semibold text-gray-700 mb-3">Quick Tips</h4>
        <div className="grid grid-cols-2 gap-3">
          <button
            onClick={() => {
              setAmount(100);
              setFromCurrency('USD');
              setToCurrency('EUR');
            }}
            className="text-sm p-2 bg-gray-50 hover:bg-gray-100 rounded-lg transition-colors"
          >
            100 USD → EUR
          </button>
          <button
            onClick={() => {
              setAmount(50);
              setFromCurrency('EUR');
              setToCurrency('GBP');
            }}
            className="text-sm p-2 bg-gray-50 hover:bg-gray-100 rounded-lg transition-colors"
          >
            50 EUR → GBP
          </button>
        </div>
      </div>
    </div>
  );
};

export default CurrencyConverter;
