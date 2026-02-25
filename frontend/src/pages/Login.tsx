import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import api from '../api/axios';
import { BackButton } from '../components/BackButton';

export const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { setAuth, token, user } = useAuthStore();

  // Redirect if already logged in
  useEffect(() => {
    if (token && user) {
      if (user.role === 'admin') {
        navigate('/admin');
      } else {
        navigate('/dashboard');
      }
    }
  }, [token, user, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const { data } = await api.post('/auth/login', { email, password });
      setAuth(data.user, data.access_token);
      
      if (data.user.role === 'admin') {
        navigate('/admin');
      } else {
        navigate('/dashboard');
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Credenziali non valide');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div key={token ? 'logged-in' : 'logged-out'} className="min-h-screen bg-gradient-to-br from-sport-navy via-sport-teal to-sport-lime flex items-center justify-center p-4">
      <div className="absolute top-8 left-8">
        <BackButton to="/" label="Torna alla home" variant="white" />
      </div>
      <div className="bg-white rounded-2xl shadow-2xl p-8 w-full max-w-md">
        <div className="text-center mb-8">
          <img
            src="/logo.png"
            alt="Sport Network Logo"
            className="h-24 w-auto mx-auto -mb-6 object-contain"
          />
          <p className="text-gray-600 text-lg">Leonardo Sport Community</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
              {error}
            </div>
          )}

          <div>
            <label htmlFor="email" className="block text-sm font-medium text-sport-navy mb-2">
              Email
            </label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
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
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-sport-teal focus:border-transparent"
              placeholder="••••••••"
              required
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-sport-gradient-button text-white py-3 rounded-lg font-semibold hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? 'Accesso in corso...' : 'Accedi'}
          </button>
        </form>

        <div className="mt-6 text-center space-y-4">
          {/* Demo Accounts - Moved up and made primary */}
          <div className="p-4 bg-gray-50 rounded-xl border border-gray-100">
            <p className="text-[10px] text-gray-400 mb-3 font-bold uppercase tracking-widest text-center">Accesso Rapido Demo</p>
            <div className="flex flex-col gap-2">
              <button 
                type="button"
                className="p-3 rounded-lg bg-white border border-gray-200 shadow-sm hover:border-sport-teal hover:shadow-md transition-all text-left flex items-center justify-between"
                onClick={() => {
                  setEmail('admin@leonardo.com');
                  setPassword('password123');
                }}
              >
                <div>
                  <p className="text-[10px] text-sport-navy font-bold uppercase">Admin (Sport Manager)</p>
                  <p className="text-xs text-gray-600 truncate font-medium">admin@leonardo.com</p>
                </div>
                <p className="text-[10px] text-gray-400 font-mono">password123</p>
              </button>
              
              <button 
                type="button"
                className="p-3 rounded-lg bg-white border border-gray-200 shadow-sm hover:border-sport-teal hover:shadow-md transition-all text-left flex items-center justify-between"
                onClick={() => {
                  setEmail('champion@leonardo.com');
                  setPassword('password123');
                }}
              >
                <div>
                  <p className="text-[10px] text-sport-navy font-bold uppercase">Organizzatore (Sport Champion)</p>
                  <p className="text-xs text-gray-600 truncate font-medium">champion@leonardo.com</p>
                </div>
                <p className="text-[10px] text-gray-400 font-mono">password123</p>
              </button>

              <button 
                type="button"
                className="p-3 rounded-lg bg-white border border-gray-200 shadow-sm hover:border-sport-teal hover:shadow-md transition-all text-left flex items-center justify-between"
                onClick={() => {
                  setEmail('atleta@leonardo.com');
                  setPassword('password123');
                }}
              >
                <div>
                  <p className="text-[10px] text-sport-navy font-bold uppercase">Utente (Atleta)</p>
                  <p className="text-xs text-gray-600 truncate font-medium">atleta@leonardo.com</p>
                </div>
                <p className="text-[10px] text-gray-400 font-mono">password123</p>
              </button>
            </div>
          </div>

          <a href="/register" className="text-sport-teal hover:text-sport-teal/80 text-sm block font-medium">
            Non hai un account? <span className="underline">Registrati</span>
          </a>
        </div>
      </div>
    </div>
  );
};
