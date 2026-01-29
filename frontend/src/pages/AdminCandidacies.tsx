import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import axios from '../api/axios';
import { Award, Check, X, ChevronLeft } from 'lucide-react';

interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
}

interface Candidacy {
  id: string;
  user: User;
  motivation: string;
  status: 'pending' | 'approved' | 'rejected';
  adminNotes?: string | null;
  createdAt: string;
  reviewedAt?: string;
  reviewedBy?: User;
}

export const AdminCandidacies = () => {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();
  const [candidacies, setCandidacies] = useState<Candidacy[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedCandidacy, setSelectedCandidacy] = useState<Candidacy | null>(null);
  const [reviewing, setReviewing] = useState(false);
  const [adminNotes, setAdminNotes] = useState('');
  const [filterStatus, setFilterStatus] = useState<'all' | 'pending' | 'approved' | 'rejected'>('all');
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  useEffect(() => {
    if (user?.role !== 'admin') {
      navigate('/dashboard');
      return;
    }

    fetchCandidacies();
  }, [user, navigate]);

  const fetchCandidacies = async () => {
    try {
      setLoading(true);
      const response = await axios.get('/users/candidacy/all');
      setCandidacies(response.data);
      setError(null);
    } catch (err: any) {
      console.error('Failed to fetch candidacies:', err);
      setError('Impossibile caricare le candidature');
    } finally {
      setLoading(false);
    }
  };

  const handleReview = async (candidacyId: string, status: 'approved' | 'rejected') => {
    try {
      setReviewing(true);
      setError(null);

      await axios.post(`/users/candidacy/${candidacyId}/review`, {
        status,
        adminNotes: adminNotes.trim() || undefined,
      });

      setSuccessMessage(`Candidatura ${status === 'approved' ? 'approvata' : 'rifiutata'} con successo!`);
      setTimeout(() => setSuccessMessage(null), 3000);

      setSelectedCandidacy(null);
      setAdminNotes('');
      fetchCandidacies();
    } catch (err: any) {
      console.error('Failed to review candidacy:', err);
      setError(err.response?.data?.message || 'Impossibile processare la candidatura');
    } finally {
      setReviewing(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const getStatusBadgeColor = (status: string) => {
    switch (status) {
      case 'pending':
        return 'bg-yellow-100 text-yellow-800';
      case 'approved':
        return 'bg-green-100 text-green-800';
      case 'rejected':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'pending':
        return 'In Attesa';
      case 'approved':
        return 'Approvata';
      case 'rejected':
        return 'Rifiutata';
      default:
        return status;
    }
  };

  const filteredCandidacies = candidacies.filter((c) => {
    if (filterStatus === 'all') return true;
    return c.status === filterStatus;
  });

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-sport-teal border-t-transparent"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navigation */}
      <nav className="bg-sport-gradient text-white shadow-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <img
              src="/logo.png"
              alt="Sport Network"
              className="h-14 w-auto cursor-pointer object-contain brightness-0 invert"
              onClick={() => navigate('/admin')}
            />
            <div className="flex items-center gap-6">
              <button onClick={() => navigate('/admin')} className="hover:opacity-80 transition-opacity">
                Dashboard
              </button>
              <button onClick={() => navigate('/admin/users')} className="hover:opacity-80 transition-opacity">
                Utenti
              </button>
              <button onClick={() => navigate('/admin/events')} className="hover:opacity-80 transition-opacity">
                Eventi
              </button>
              <button onClick={() => navigate('/admin/candidacies')} className="hover:opacity-80 transition-opacity font-semibold">
                Candidature
              </button>
              <button onClick={() => navigate('/dashboard')} className="hover:opacity-80 transition-opacity">
                Vista Utente
              </button>
              <button
                onClick={handleLogout}
                className="bg-white/20 backdrop-blur px-4 py-2 rounded-lg hover:bg-white/30 transition-colors"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex items-center gap-4 mb-6">
          <button
            onClick={() => navigate('/admin')}
            className="p-2 hover:bg-gray-200 rounded-lg transition-colors"
          >
            <ChevronLeft className="w-6 h-6 text-gray-600" />
          </button>
          <h1 className="text-3xl font-bold text-sport-navy flex items-center gap-3">
            <Award className="w-8 h-8" />
            Gestione Candidature Sport Champion
          </h1>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6">
            {error}
          </div>
        )}

        {successMessage && (
          <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg mb-6">
            {successMessage}
          </div>
        )}

        {/* Filters */}
        <div className="bg-white rounded-lg shadow p-4 mb-6">
          <div className="flex gap-3">
            <button
              onClick={() => setFilterStatus('all')}
              className={`px-4 py-2 rounded-lg font-semibold transition-colors ${
                filterStatus === 'all'
                  ? 'bg-sport-gradient text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              Tutte ({candidacies.length})
            </button>
            <button
              onClick={() => setFilterStatus('pending')}
              className={`px-4 py-2 rounded-lg font-semibold transition-colors ${
                filterStatus === 'pending'
                  ? 'bg-yellow-500 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              In Attesa ({candidacies.filter((c) => c.status === 'pending').length})
            </button>
            <button
              onClick={() => setFilterStatus('approved')}
              className={`px-4 py-2 rounded-lg font-semibold transition-colors ${
                filterStatus === 'approved'
                  ? 'bg-green-500 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              Approvate ({candidacies.filter((c) => c.status === 'approved').length})
            </button>
            <button
              onClick={() => setFilterStatus('rejected')}
              className={`px-4 py-2 rounded-lg font-semibold transition-colors ${
                filterStatus === 'rejected'
                  ? 'bg-red-500 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              Rifiutate ({candidacies.filter((c) => c.status === 'rejected').length})
            </button>
          </div>
        </div>

        {/* Candidacies List */}
        <div className="grid gap-4">
          {filteredCandidacies.length === 0 ? (
            <div className="bg-white rounded-lg shadow p-8 text-center text-gray-500">
              Nessuna candidatura trovata.
            </div>
          ) : (
            filteredCandidacies.map((candidacy) => (
              <div key={candidacy.id} className="bg-white rounded-lg shadow p-6">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="text-lg font-semibold text-sport-navy">
                      {candidacy.user.firstName} {candidacy.user.lastName}
                    </h3>
                    <p className="text-sm text-gray-600">{candidacy.user.email}</p>
                    <p className="text-xs text-gray-500 mt-1">
                      Inviata il {new Date(candidacy.createdAt).toLocaleDateString('it-IT')}
                    </p>
                  </div>
                  <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusBadgeColor(candidacy.status)}`}>
                    {getStatusLabel(candidacy.status)}
                  </span>
                </div>

                <div className="bg-gray-50 p-4 rounded-lg mb-4">
                  <p className="text-sm font-semibold text-gray-700 mb-2">Motivazione:</p>
                  <p className="text-gray-600">{candidacy.motivation}</p>
                </div>

                {candidacy.status === 'pending' && (
                  <button
                    onClick={() => setSelectedCandidacy(candidacy)}
                    className="bg-sport-gradient text-white px-4 py-2 rounded-lg font-semibold hover:opacity-90 transition-opacity"
                  >
                    Revisiona
                  </button>
                )}

                {candidacy.status !== 'pending' && candidacy.adminNotes && (
                  <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
                    <p className="text-sm font-semibold text-blue-700 mb-2">Note dell'amministratore:</p>
                    <p className="text-blue-600">{candidacy.adminNotes}</p>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </main>

      {/* Review Modal */}
      {selectedCandidacy && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50"
          onClick={() => setSelectedCandidacy(null)}
        >
          <div
            className="bg-white rounded-xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-6">
              <h2 className="text-2xl font-bold text-sport-navy mb-4">Revisiona Candidatura</h2>

              <div className="mb-4">
                <h3 className="font-semibold text-gray-700">Candidato:</h3>
                <p className="text-gray-900">
                  {selectedCandidacy.user.firstName} {selectedCandidacy.user.lastName}
                </p>
                <p className="text-sm text-gray-600">{selectedCandidacy.user.email}</p>
              </div>

              <div className="mb-6">
                <h3 className="font-semibold text-gray-700 mb-2">Motivazione:</h3>
                <div className="bg-gray-50 p-4 rounded-lg">
                  <p className="text-gray-800">{selectedCandidacy.motivation}</p>
                </div>
              </div>

              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Note dell'amministratore (opzionale)
                </label>
                <textarea
                  value={adminNotes}
                  onChange={(e) => setAdminNotes(e.target.value)}
                  placeholder="Aggiungi eventuali note o feedback per il candidato..."
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-sport-teal focus:border-transparent resize-none"
                  rows={4}
                />
              </div>

              <div className="flex gap-3">
                <button
                  onClick={() => handleReview(selectedCandidacy.id, 'approved')}
                  disabled={reviewing}
                  className="flex-1 bg-green-500 text-white py-3 rounded-lg font-semibold hover:bg-green-600 transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {reviewing ? (
                    <>
                      <div className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent"></div>
                      Elaborazione...
                    </>
                  ) : (
                    <>
                      <Check className="w-5 h-5" />
                      Approva
                    </>
                  )}
                </button>
                <button
                  onClick={() => handleReview(selectedCandidacy.id, 'rejected')}
                  disabled={reviewing}
                  className="flex-1 bg-red-500 text-white py-3 rounded-lg font-semibold hover:bg-red-600 transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {reviewing ? (
                    <>
                      <div className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent"></div>
                      Elaborazione...
                    </>
                  ) : (
                    <>
                      <X className="w-5 h-5" />
                      Rifiuta
                    </>
                  )}
                </button>
              </div>

              <button
                onClick={() => {
                  setSelectedCandidacy(null);
                  setAdminNotes('');
                }}
                className="w-full mt-3 bg-gray-200 text-gray-700 py-3 rounded-lg font-semibold hover:bg-gray-300 transition-colors"
              >
                Annulla
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
