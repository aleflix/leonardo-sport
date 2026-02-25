import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import axios from '../api/axios';
import { MapPin, Calendar, Heart, User as UserIcon, Edit2, Save, X, Award } from 'lucide-react';
import { Header } from '../components/Header';

interface Category {
  id: number;
  name: string;
  description?: string;
}

interface Site {
  id: number;
  name: string;
  location: string;
}

interface Candidacy {
  id: string;
  motivation: string;
  status: 'pending' | 'approved' | 'rejected';
  adminNotes?: string | null;
  createdAt: string;
  reviewedAt?: string;
  category?: {
    id: string;
    name: string;
  };
}

export const Profile = () => {
  const { user: storeUser, setUser } = useAuthStore();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [allCategories, setAllCategories] = useState<Category[]>([]);
  const [allSites, setAllSites] = useState<Site[]>([]);
  const [candidacy, setCandidacy] = useState<Candidacy | null>(null);

  // Form state
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    employeeId: '',
    email: '',
    sede: '',
    siteIds: [] as number[],
    preferredCategoryIds: [] as number[],
  });

  // Fetch user profile, categories, and candidacy on component mount
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const [profileResponse, categoriesResponse, sitesResponse] = await Promise.all([
          axios.get('/users/profile'),
          axios.get('/categories'),
          axios.get('/sites'),
        ]);
        setUser(profileResponse.data);
        setAllCategories(categoriesResponse.data);
        setAllSites(sitesResponse.data);

        // Initialize form data
        const user = profileResponse.data;
        setFormData({
          firstName: user.firstName || '',
          lastName: user.lastName || '',
          employeeId: user.employeeId || '',
          email: user.email || '',
          sede: user.sede || '',
          siteIds: user.sites?.map((s: Site) => s.id) || [],
          preferredCategoryIds: user.preferredCategories?.map((c: Category) => c.id) || [],
        });

        // Fetch candidacy status if user is not already a sport champion
        if (user.role !== 'sport_champion' && user.role !== 'admin') {
          try {
            const candidacyResponse = await axios.get('/users/candidacy/my');
            if (candidacyResponse.data) {
              setCandidacy(candidacyResponse.data);
            }
          } catch (err: any) {
            // If 404, user has no candidacy yet
            if (err.response?.status !== 404) {
              console.error('Failed to fetch candidacy:', err);
            }
          }
        }

        setError(null);
      } catch (err: any) {
        console.error('Failed to fetch data:', err);
        setError('Unable to load profile data');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [setUser]);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const formatDate = (dateString?: string) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleDateString('it-IT', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const handleEditToggle = () => {
    if (isEditing) {
      // Cancel editing - reset form to current user data
      setFormData({
        firstName: storeUser?.firstName || '',
        lastName: storeUser?.lastName || '',
        email: storeUser?.email || '',
        sede: storeUser?.sede || '',
        siteIds: storeUser?.sites?.map((s) => s.id) || [],
        preferredCategoryIds: storeUser?.preferredCategories?.map((c) => c.id) || [],
      });
      setSuccessMessage(null);
      setError(null);
    }
    setIsEditing(!isEditing);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSiteChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const siteId = parseInt(e.target.value);
    setFormData((prev) => ({
      ...prev,
      siteIds: siteId ? [siteId] : [],
    }));
  };

  const handleCategoryToggle = (categoryId: number) => {
    setFormData((prev) => {
      const isSelected = prev.preferredCategoryIds.includes(categoryId);
      return {
        ...prev,
        preferredCategoryIds: isSelected
          ? prev.preferredCategoryIds.filter((id) => id !== categoryId)
          : [...prev.preferredCategoryIds, categoryId],
      };
    });
  };

  const handleSave = async () => {
    try {
      setSaving(true);
      setError(null);
      setSuccessMessage(null);

      // Validation
      if (!formData.firstName.trim() || !formData.lastName.trim()) {
        setError('Nome e cognome sono obbligatori');
        return;
      }

      if (!formData.email.trim() || !formData.email.includes('@')) {
        setError('Email valida è obbligatoria');
        return;
      }

      // Update profile via API
      const response = await axios.patch(`/users/${storeUser?.id}`, formData);
      setUser(response.data);
      setIsEditing(false);
      setSuccessMessage('Profilo aggiornato con successo!');

      // Clear success message after 3 seconds
      setTimeout(() => setSuccessMessage(null), 3000);
    } catch (err: any) {
      console.error('Failed to update profile:', err);
      setError(err.response?.data?.message || 'Impossibile aggiornare il profilo');
    } finally {
      setSaving(false);
    }
  };

  const getCandidacyStatusColor = (status: string) => {
    switch (status) {
      case 'pending':
        return 'bg-yellow-100 text-yellow-800 border-yellow-300';
      case 'approved':
        return 'bg-green-100 text-green-800 border-green-300';
      case 'rejected':
        return 'bg-red-100 text-red-800 border-red-300';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-300';
    }
  };

  const getCandidacyStatusLabel = (status: string) => {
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

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-sport-teal border-t-transparent"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />

      {/* Main Content */}
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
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

        {/* Profile Header Card */}
        <div className="bg-white rounded-xl shadow-md p-6 sm:p-8 mb-6">
          <div className="flex justify-between items-start mb-6">
            <h3 className="text-xl font-semibold text-sport-navy">Il Mio Profilo</h3>
            <button
              onClick={handleEditToggle}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg font-semibold transition-colors ${
                isEditing
                  ? 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                  : 'bg-sport-gradient text-white hover:opacity-90'
              }`}
            >
              {isEditing ? (
                <>
                  <X className="w-4 h-4" />
                  Annulla
                </>
              ) : (
                <>
                  <Edit2 className="w-4 h-4" />
                  Modifica
                </>
              )}
            </button>
          </div>

          <div className="flex flex-col items-center">
            <div className="w-20 h-20 sm:w-24 sm:h-24 bg-sport-gradient rounded-full flex items-center justify-center text-2xl sm:text-3xl font-bold mb-4 text-white">
              {(isEditing ? formData.firstName : storeUser?.firstName)?.[0]?.toUpperCase() || 'U'}
              {(isEditing ? formData.lastName : storeUser?.lastName)?.[0]?.toUpperCase() || 'S'}
            </div>

            {isEditing ? (
              <div className="w-full max-w-md space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Nome *</label>
                  <input
                    type="text"
                    name="firstName"
                    value={formData.firstName}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-sport-teal focus:border-transparent"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Cognome *</label>
                  <input
                    type="text"
                    name="lastName"
                    value={formData.lastName}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-sport-teal focus:border-transparent"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Email *</label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-sport-teal focus:border-transparent"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Matricola Leonardo *</label>
                  <input
                    type="text"
                    name="employeeId"
                    value={formData.employeeId}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-sport-teal focus:border-transparent"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Sito Leonardo di appartenenza *</label>
                  <select
                    value={formData.siteIds[0] || ''}
                    onChange={handleSiteChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-sport-teal focus:border-transparent appearance-none bg-[url('data:image/svg+xml;charset=utf-8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20fill%3D%22none%22%20viewBox%3D%220%200%2024%2024%22%20stroke%3D%22%236B7280%22%3E%3Cpath%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%20stroke-width%3D%222%22%20d%3D%22m19%209-7%207-7-7%22%2F%3E%3C%2Fsvg%3E')] bg-[length:1.25rem_1.25rem] bg-no-repeat bg-[right_10px_center]"
                    required
                  >
                    <option value="">Seleziona il tuo sito...</option>
                    {allSites.map((site) => (
                      <option key={site.id} value={site.id}>
                        {site.name}
                      </option>
                    ))}
                  </select>
                  <p className="text-[10px] text-gray-500 mt-1">Seleziona il sito in cui operi prevalentemente.</p>
                </div>
                <button
                  onClick={handleSave}
                  disabled={saving || formData.siteIds.length === 0}
                  className="w-full bg-sport-gradient text-white py-3 rounded-lg font-semibold hover:opacity-90 transition-opacity disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {saving ? (
                    <>
                      <div className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent"></div>
                      Salvataggio...
                    </>
                  ) : (
                    <>
                      <Save className="w-4 h-4" />
                      Salva Modifiche
                    </>
                  )}
                </button>
              </div>
            ) : (
              <>
                <h2 className="text-2xl sm:text-3xl font-bold text-sport-navy text-center">
                  {storeUser?.firstName || ''} {storeUser?.lastName || ''}
                </h2>
                <p className="text-gray-600 mt-2 text-sm sm:text-base">{storeUser?.email}</p>
              </>
            )}
          </div>
        </div>

        {/* Account Information */}
        <div className="bg-white rounded-xl shadow-md p-6 sm:p-8 mb-6">
          <h3 className="text-lg sm:text-xl font-semibold text-sport-navy mb-6 flex items-center gap-2">
            <UserIcon className="w-5 h-5" />
            Informazioni Account
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
            <div className="bg-gradient-to-br from-sport-teal/10 to-sport-lime/10 p-4 sm:p-6 rounded-lg">
              <p className="text-xs text-sport-teal uppercase font-semibold mb-2">Ruolo</p>
              <p className="font-bold text-sport-navy text-base sm:text-lg capitalize">
                {storeUser?.role === 'user' && 'Utente'}
                {storeUser?.role === 'sport_champion' && 'Sport Champion'}
                {storeUser?.role === 'admin' && 'Amministratore'}
              </p>
            </div>
            <div className="bg-gradient-to-br from-sport-navy/10 to-sport-teal/10 p-4 sm:p-6 rounded-lg">
              <p className="text-xs text-sport-navy uppercase font-semibold mb-2">Stato</p>
              <p className="font-bold text-sport-teal text-base sm:text-lg">Attivo</p>
            </div>
            <div className="bg-gradient-to-br from-sport-teal/10 to-sport-lime/10 p-4 sm:p-6 rounded-lg">
              <p className="text-xs text-sport-teal uppercase font-semibold mb-2">Matricola Leonardo</p>
              <p className="font-bold text-sport-navy text-base sm:text-lg">
                {storeUser?.employeeId || 'N/D'}
              </p>
            </div>
            <div className="bg-gradient-to-br from-sport-lime/10 to-sport-teal/10 p-4 sm:p-6 rounded-lg">
              <p className="text-xs text-sport-teal uppercase font-semibold mb-2 flex items-center gap-1">
                <Calendar className="w-4 h-4" />
                Data Registrazione
              </p>
              <p className="font-bold text-sport-navy text-base sm:text-lg">
                {formatDate(storeUser?.createdAt)}
              </p>
            </div>
            <div className="bg-gradient-to-br from-sport-navy/10 to-sport-lime/10 p-4 sm:p-6 rounded-lg">
              <p className="text-xs text-sport-navy uppercase font-semibold mb-2 flex items-center gap-1">
                <MapPin className="w-4 h-4" />
                Sede / Siti
              </p>
              <p className="font-bold text-sport-teal text-base sm:text-lg">
                {storeUser?.sites && storeUser.sites.length > 0 
                  ? storeUser.sites.map(s => s.name).join(', ') 
                  : (storeUser?.sede || 'Non specificata')}
              </p>
            </div>
          </div>
        </div>

        {/* Preferred Sports/Categories */}
        <div className="bg-white rounded-xl shadow-md p-6 sm:p-8 mb-6">
          <h3 className="text-lg sm:text-xl font-semibold text-sport-navy mb-6 flex items-center gap-2">
            <Heart className="w-5 h-5" />
            Sport Preferiti
          </h3>
          {isEditing ? (
            <div className="space-y-3">
              <p className="text-sm text-gray-600 mb-4">
                Seleziona gli sport che ti interessano (clicca per selezionare/deselezionare):
              </p>
              <div className="flex flex-wrap gap-2 sm:gap-3">
                {allCategories.map((category) => {
                  const isSelected = formData.preferredCategoryIds.includes(category.id);
                  return (
                    <button
                      key={category.id}
                      onClick={() => handleCategoryToggle(category.id)}
                      className={`px-3 sm:px-4 py-2 rounded-full font-semibold text-xs sm:text-sm shadow-md hover:shadow-lg transition-all ${
                        isSelected
                          ? 'bg-sport-gradient text-white'
                          : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                      }`}
                    >
                      {category.name}
                    </button>
                  );
                })}
              </div>
            </div>
          ) : storeUser?.preferredCategories && storeUser.preferredCategories.length > 0 ? (
            <div className="flex flex-wrap gap-2 sm:gap-3">
              {storeUser.preferredCategories.map((category) => (
                <div
                  key={category.id}
                  className="bg-sport-gradient text-white px-3 sm:px-4 py-2 rounded-full font-semibold text-xs sm:text-sm shadow-md hover:shadow-lg transition-shadow"
                >
                  {category.name}
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-500 text-sm sm:text-base italic">
              Nessuno sport preferito selezionato. Modifica il tuo profilo per aggiungerne.
            </p>
          )}
        </div>

        {/* Sport Champion Candidacy Section */}
        {storeUser?.role === 'user' && (
          <div className="bg-white rounded-xl shadow-md p-6 sm:p-8">
            <h3 className="text-lg sm:text-xl font-semibold text-sport-navy mb-6 flex items-center gap-2">
              <Award className="w-5 h-5" />
              Diventa Sport Champion
            </h3>

            {candidacy ? (
              <div className="space-y-4">
                <div className={`px-4 py-3 rounded-lg border ${getCandidacyStatusColor(candidacy.status)}`}>
                  <p className="font-semibold">Stato: {getCandidacyStatusLabel(candidacy.status)}</p>
                  <p className="font-medium text-sm mt-1">Sport: {candidacy.category?.name || 'N/A'}</p>
                  <p className="text-sm mt-1">
                    Inviata il {new Date(candidacy.createdAt).toLocaleDateString('it-IT')}
                  </p>
                </div>

                <div className="bg-gray-50 p-4 rounded-lg">
                  <p className="text-sm font-semibold text-gray-700 mb-2">La tua motivazione:</p>
                  <p className="text-gray-600">{candidacy.motivation}</p>
                </div>

                {candidacy.status === 'rejected' && candidacy.adminNotes && (
                  <div className="bg-red-50 p-4 rounded-lg border border-red-200">
                    <p className="text-sm font-semibold text-red-700 mb-2">Note dell'amministratore:</p>
                    <p className="text-red-600">{candidacy.adminNotes}</p>
                  </div>
                )}

                {candidacy.status === 'pending' && (
                  <p className="text-sm text-gray-600 italic">
                    La tua candidatura è in attesa di revisione da parte degli amministratori.
                  </p>
                )}

                {candidacy.status === 'approved' && (
                  <p className="text-sm text-green-600 font-semibold">
                    Congratulazioni! La tua candidatura è stata approvata. Ricarica la pagina per vedere il tuo nuovo ruolo.
                  </p>
                )}
              </div>
            ) : (
              <div className="space-y-4">
                <p className="text-gray-600">
                  Gli Sport Champions hanno la possibilità di gestire gallerie fotografiche degli eventi e creare aggiornamenti per i partecipanti.
                </p>
                <button
                  onClick={() => navigate('/candidacy')}
                  className="bg-sport-gradient text-white px-6 py-3 rounded-lg font-semibold hover:opacity-90 transition-opacity flex items-center gap-2"
                >
                  <Award className="w-5 h-5" />
                  Candidati Ora
                </button>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
};
