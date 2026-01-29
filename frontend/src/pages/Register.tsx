import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';

export const Register = () => {
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    firstName: '',
    lastName: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await api.post('/auth/register', formData);
      navigate('/login');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Errore durante la registrazione');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-sport-navy via-sport-teal to-sport-lime flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl p-8 w-full max-w-md">
        <div className="text-center mb-8">
          <img
            src="/logo.png"
            alt="Sport Network Logo"
            className="h-24 w-auto mx-auto -mb-6 object-contain"
          />
          <p className="text-gray-600 text-lg">Registrazione</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
              {error}
            </div>
          )}

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label htmlFor="firstName" className="block text-sm font-medium text-sport-navy mb-2">
                Nome
              </label>
              <input
                id="firstName"
                name="firstName"
                type="text"
                value={formData.firstName}
                onChange={handleChange}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-sport-teal focus:border-transparent"
                required
              />
            </div>

            <div>
              <label htmlFor="lastName" className="block text-sm font-medium text-sport-navy mb-2">
                Cognome
              </label>
              <input
                id="lastName"
                name="lastName"
                type="text"
                value={formData.lastName}
                onChange={handleChange}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-sport-teal focus:border-transparent"
                required
              />
            </div>
          </div>

          <div>
            <label htmlFor="email" className="block text-sm font-medium text-sport-navy mb-2">
              Email
            </label>
            <input
              id="email"
              name="email"
              type="email"
              value={formData.email}
              onChange={handleChange}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-sport-teal focus:border-transparent"
              placeholder="nome.cognome@leonardo.com"
              required
            />
          </div>

          <div>
            <label htmlFor="password" className="block text-sm font-medium text-sport-navy mb-2">
              Password
            </label>
            <input
              id="password"
              name="password"
              type="password"
              value={formData.password}
              onChange={handleChange}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-sport-teal focus:border-transparent"
              placeholder="••••••••"
              required
            />
          </div>

          <div className="space-y-3 text-sm">
            <label className="flex items-start gap-2">
              <input type="checkbox" required className="mt-1" />
              <span>
                Accetto i <a href="/terms" target="_blank" className="text-sport-teal hover:underline">Termini e Condizioni</a>
              </span>
            </label>
            <label className="flex items-start gap-2">
              <input type="checkbox" required className="mt-1" />
              <span>
                Accetto l'<a href="/privacy" target="_blank" className="text-sport-teal hover:underline">Informativa Privacy</a>
              </span>
            </label>
            <label className="flex items-start gap-2">
              <input type="checkbox" required className="mt-1" />
              <span>
                Accetto la <a href="/waiver" target="_blank" className="text-sport-teal hover:underline">Liberatoria di Responsabilità</a>
              </span>
            </label>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-sport-gradient-button text-white py-3 rounded-lg font-semibold hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? 'Registrazione in corso...' : 'Registrati'}
          </button>
        </form>

        <div className="mt-6 text-center">
          <a href="/login" className="text-sport-teal hover:text-sport-teal/80 text-sm">
            Hai già un account? Accedi
          </a>
        </div>
      </div>
    </div>
  );
};
