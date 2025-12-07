import React, { useState } from 'react';
import { FaPlus, FaTrash, FaEdit, FaSpinner, FaDollarSign } from 'react-icons/fa';
import api from '../services/api';

const ProductList = ({ products, loading, onProductCreated, currency }) => {
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({ name: '', priceUSD: '' });
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.name.trim() || !formData.priceUSD) {
      setFormError('Please fill in all fields');
      return;
    }

    setSubmitting(true);
    setFormError('');

    try {
      await api.post('/products', {
        name: formData.name,
        priceUSD: parseFloat(formData.priceUSD)
      });

      setFormData({ name: '', priceUSD: '' });
      setShowForm(false);
      onProductCreated();
    } catch (err) {
      setFormError(err.response?.data?.error || 'Failed to create product');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this product?')) {
      try {
        await api.delete(`/products/${id}`);
        onProductCreated();
      } catch (err) {
        alert('Failed to delete product');
      }
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center py-12">
        <FaSpinner className="animate-spin text-4xl text-blue-600" />
      </div>
    );
  }

  return (
    <div>
      {/* Add Product Button */}
      <div className="mb-6">
        <button
          onClick={() => setShowForm(!showForm)}
          className="flex items-center space-x-2 bg-gradient-to-r from-green-600 to-emerald-600 text-white font-semibold py-2 px-4 rounded-xl hover:from-green-700 hover:to-emerald-700 transition-all"
        >
          <FaPlus />
          <span>Add New Product</span>
        </button>
      </div>

      {/* Add Product Form */}
      {showForm && (
        <div className="mb-6 p-4 bg-gray-50 rounded-xl border border-gray-200">
          <h3 className="font-semibold text-gray-800 mb-4">Add New Product</h3>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <input
                type="text"
                placeholder="Product Name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
              />
            </div>
            <div>
              <input
                type="number"
                step="0.01"
                min="0"
                placeholder="Price in USD"
                value={formData.priceUSD}
                onChange={(e) => setFormData({ ...formData, priceUSD: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
              />
            </div>
            {formError && (
              <p className="text-red-600 text-sm">{formError}</p>
            )}
            <div className="flex space-x-3">
              <button
                type="submit"
                disabled={submitting}
                className="bg-green-600 text-white font-semibold py-2 px-4 rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50"
              >
                {submitting ? 'Adding...' : 'Add Product'}
              </button>
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="bg-gray-300 text-gray-700 font-semibold py-2 px-4 rounded-lg hover:bg-gray-400 transition-colors"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Products Grid */}
      {products.length === 0 ? (
        <div className="text-center py-12">
          <div className="inline-block p-4 bg-gray-100 rounded-full mb-4">
            <FaDollarSign className="text-4xl text-gray-400" />
          </div>
          <h3 className="text-xl font-semibold text-gray-600 mb-2">No Products Yet</h3>
          <p className="text-gray-500">Add your first product to get started!</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {products.map((product) => (
            <div
              key={product._id}
              className="bg-white border border-gray-200 rounded-xl p-5 hover:shadow-lg transition-shadow"
            >
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="text-lg font-bold text-gray-800">{product.name}</h3>
                  <p className="text-sm text-gray-500">
                    Added {new Date(product.createdAt).toLocaleDateString()}
                  </p>
                </div>
                <button
                  onClick={() => handleDelete(product._id)}
                  className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                  title="Delete product"
                >
                  <FaTrash />
                </button>
              </div>
              
              <div className="space-y-3">
                <div className="p-3 bg-blue-50 rounded-lg">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600">Original Price</span>
                    <span className="font-semibold text-gray-800">
                      ${product.priceUSD.toFixed(2)} USD
                    </span>
                  </div>
                </div>
                
                {product.convertedPrice && (
                  <div className="p-3 bg-green-50 rounded-lg">
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-600">Converted Price</span>
                      <span className="font-bold text-green-600">
                        {product.convertedPrice.toFixed(2)} {currency}
                      </span>
                    </div>
                    <div className="mt-2 text-xs text-gray-500">
                      Exchange rate applied
                    </div>
                  </div>
                )}
              </div>
              
              <div className="mt-4 pt-4 border-t border-gray-100">
                <div className="flex justify-between text-sm text-gray-500">
                  <span>ID: {product._id.substring(0, 8)}...</span>
                  <span>Updated: {new Date(product.updatedAt).toLocaleDateString()}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Summary */}
      {products.length > 0 && (
        <div className="mt-8 p-4 bg-gray-50 rounded-xl">
          <div className="flex justify-between items-center">
            <div>
              <p className="text-sm text-gray-600">Total Products</p>
              <p className="text-xl font-bold text-gray-800">{products.length}</p>
            </div>
            <div className="text-right">
              <p className="text-sm text-gray-600">Total Value</p>
              <p className="text-xl font-bold text-green-600">
                {products.reduce((sum, p) => sum + (p.convertedPrice || p.priceUSD), 0).toFixed(2)} {currency}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProductList;
