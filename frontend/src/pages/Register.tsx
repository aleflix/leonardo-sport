import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../api/axios';
import { BackButton } from '../components/BackButton';

interface Site {
  id: number;
  name: string;
}

export const Register = () => {
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    firstName: '',
    lastName: '',
    employeeId: '',
    siteIds: [] as number[],
  });
  const [sites, setSites] = useState<Site[]>([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchSites = async () => {
      try {
        const { data } = await api.get('/sites');
        setSites(data);
      } catch (err) {
        console.error('Errore nel caricamento dei siti');
      }
    };
    fetchSites();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    
    if (formData.siteIds.length === 0) {
      setError('Seleziona almeno un sito di appartenenza');
      return;
    }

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

  const handleSiteChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const siteId = parseInt(e.target.value);
    setFormData(prev => ({
      ...prev,
      siteIds: siteId ? [siteId] : []
    }));
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-sport-navy via-sport-teal to-sport-lime flex items-center justify-center p-4 relative">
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
                Nome *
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
                Cognome *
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
              Email *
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
            <label htmlFor="employeeId" className="block text-sm font-medium text-sport-navy mb-2">
              Numero di matricola badge Leonardo *
            </label>
            <input
              id="employeeId"
              name="employeeId"
              type="text"
              value={formData.employeeId}
              onChange={handleChange}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-sport-teal focus:border-transparent"
              placeholder="Inserisci la tua matricola"
              required
            />
          </div>

          <div className="mb-4">
            <label className="block text-sm font-medium text-sport-navy mb-2">
              Sito Leonardo di appartenenza *
            </label>
            <select
              value={formData.siteIds[0] || ''}
              onChange={handleSiteChange}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-sport-teal focus:border-transparent appearance-none bg-[url('data:image/svg+xml;charset=utf-8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20fill%3D%22none%22%20viewBox%3D%220%200%2024%2024%22%20stroke%3D%22%236B7280%22%3E%3Cpath%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%20stroke-width%3D%222%22%20d%3D%22m19%209-7%207-7-7%22%2F%3E%3C%2Fsvg%3E')] bg-[length:1.25rem_1.25rem] bg-no-repeat bg-[right_10px_center]"
              required
            >
              <option value="">Seleziona il tuo sito...</option>
              {sites.map((site) => (
                <option key={site.id} value={site.id}>
                  {site.name}
                </option>
              ))}
            </select>
            <p className="text-[10px] text-gray-500 mt-1">Seleziona il sito in cui operi prevalentemente.</p>
          </div>

          <div>
            <label htmlFor="password" className="block text-sm font-medium text-sport-navy mb-2">
              Password *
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
