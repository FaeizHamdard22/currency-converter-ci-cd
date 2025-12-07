import React, { useState, useEffect } from 'react';
import { FaExchangeAlt, FaShoppingCart, FaDollarSign, FaSyncAlt } from 'react-icons/fa';
import CurrencyConverter from './components/CurrencyConverter';
import ProductList from './components/ProductList';
import api from './services/api';

function App() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [convertedProducts, setConvertedProducts] = useState([]);
  const [selectedCurrency, setSelectedCurrency] = useState('USD');

  useEffect(() => {
    fetchProducts();
    fetchCurrencies();
  }, []);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const response = await api.get('/products');
      setProducts(response.data.data || []);
      setConvertedProducts(response.data.data || []);
      setError(null);
    } catch (err) {
      setError('Failed to fetch products. Please try again later.');
      console.error('Error fetching products:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchCurrencies = async () => {
    try {
      await api.get('/convert/currencies');
    } catch (err) {
      console.error('Error fetching currencies:', err);
    }
  };

  const handleConvertPrices = async (currency) => {
    if (currency === 'USD') {
      setConvertedProducts(products);
      setSelectedCurrency('USD');
      return;
    }

    try {
      setLoading(true);
      const converted = await Promise.all(
        products.map(async (product) => {
          const response = await api.post('/convert', {
            amount: product.priceUSD,
            from: 'USD',
            to: currency
          });
          return {
            ...product,
            convertedPrice: response.data.data.converted,
            currency
          };
        })
      );
      setConvertedProducts(converted);
      setSelectedCurrency(currency);
    } catch (err) {
      setError('Failed to convert prices. Please try again.');
      console.error('Error converting prices:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleProductCreated = () => {
    fetchProducts();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      {/* Header */}
      <header className="bg-white shadow-md">
        <div className="container mx-auto px-4 py-6">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <div className="flex items-center space-x-3 mb-4 md:mb-0">
              <div className="p-3 bg-blue-600 rounded-xl">
                <FaDollarSign className="text-white text-2xl" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-gray-800">ProjectHub</h1>
                <p className="text-gray-600">Currency Conversion & Product Management</p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <FaShoppingCart className="text-blue-600" />
                <span className="font-semibold">{products.length} Products</span>
              </div>
              <div className="hidden md:block w-px h-8 bg-gray-300"></div>
              <div className="flex items-center space-x-2">
                <FaExchangeAlt className="text-green-600" />
                <span className="font-semibold">Real-time Rates</span>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl">
            <p className="text-red-600">{error}</p>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-12">
          {/* Currency Converter Section */}
          <div className="bg-white rounded-2xl shadow-lg p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-gray-800 flex items-center space-x-3">
                <FaExchangeAlt className="text-blue-600" />
                <span>Currency Converter</span>
              </h2>
              <div className="p-2 bg-blue-50 rounded-lg">
                <FaSyncAlt className="text-blue-600" />
              </div>
            </div>
            <CurrencyConverter />
          </div>

          {/* Product Management Section */}
          <div className="bg-white rounded-2xl shadow-lg p-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6">
              <h2 className="text-2xl font-bold text-gray-800 flex items-center space-x-3 mb-4 sm:mb-0">
                <FaShoppingCart className="text-green-600" />
                <span>Product Management</span>
              </h2>
              
              <div className="flex items-center space-x-4">
                <div className="flex items-center space-x-2">
                  <span className="text-gray-600">View in:</span>
                  <select
                    className="border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    value={selectedCurrency}
                    onChange={(e) => handleConvertPrices(e.target.value)}
                  >
                    <option value="USD">USD</option>
                    <option value="EUR">EUR</option>
                    <option value="GBP">GBP</option>
                    <option value="AFN">AFN</option>
                    <option value="JPY">JPY</option>
                  </select>
                </div>
              </div>
            </div>
            
            <ProductList 
              products={convertedProducts}
              loading={loading}
              onProductCreated={handleProductCreated}
              currency={selectedCurrency}
            />
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-gray-800 text-white py-8">
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <div className="mb-4 md:mb-0">
              <h3 className="text-xl font-bold">ProjectHub</h3>
              <p className="text-gray-400">Fullstack Currency Conversion & Product Management App</p>
            </div>
            <div className="text-gray-400 text-center md:text-right">
              <p>Built with React, Node.js, Express & MongoDB</p>
              <p className="text-sm mt-2">© {new Date().getFullYear()} ProjectHub. All rights reserved.</p>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;
