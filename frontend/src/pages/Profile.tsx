import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import axios from '../api/axios';
import { MapPin, Calendar, Heart, User as UserIcon } from 'lucide-react';

export const Profile = () => {
  const { user: storeUser, setUser, logout } = useAuthStore();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Fetch user profile with full details on component mount
  useEffect(() => {
    const fetchProfile = async () => {
      try {
        setLoading(true);
        const response = await axios.get('/users/profile');
        setUser(response.data);
        setError(null);
      } catch (err: any) {
        console.error('Failed to fetch profile:', err);
        setError('Unable to load profile data');
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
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
          <div className="flex flex-col sm:flex-row justify-between items-center py-4 sm:h-16 gap-4 sm:gap-0">
            <img
              src="/logo.png"
              alt="Sport Network"
              className="h-12 sm:h-14 w-auto cursor-pointer object-contain brightness-0 invert"
              onClick={() => navigate('/dashboard')}
            />
            <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-6">
              <button onClick={() => navigate('/dashboard')} className="hover:opacity-80 transition-opacity text-sm sm:text-base">
                Eventi
              </button>
              <button onClick={() => navigate('/bookings')} className="hover:opacity-80 transition-opacity text-sm sm:text-base">
                Le mie iscrizioni
              </button>
              <button onClick={() => navigate('/profile')} className="hover:opacity-80 transition-opacity font-semibold text-sm sm:text-base">
                Profilo
              </button>
              <button
                onClick={handleLogout}
                className="bg-white/20 backdrop-blur px-3 sm:px-4 py-2 rounded-lg hover:bg-white/30 transition-colors text-sm sm:text-base"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6">
            {error}
          </div>
        )}

        {/* Profile Header Card */}
        <div className="bg-white rounded-xl shadow-md p-6 sm:p-8 mb-6">
          <div className="flex flex-col items-center">
            <div className="w-20 h-20 sm:w-24 sm:h-24 bg-sport-gradient rounded-full flex items-center justify-center text-2xl sm:text-3xl font-bold mb-4 text-white">
              {storeUser?.firstName?.[0]?.toUpperCase() || 'U'}
              {storeUser?.lastName?.[0]?.toUpperCase() || 'S'}
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold text-sport-navy text-center">
              {storeUser?.firstName || ''} {storeUser?.lastName || ''}
            </h2>
            <p className="text-gray-600 mt-2 text-sm sm:text-base">{storeUser?.email}</p>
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
                Sede
              </p>
              <p className="font-bold text-sport-teal text-base sm:text-lg">
                {storeUser?.sede || 'Non specificata'}
              </p>
            </div>
          </div>
        </div>

        {/* Preferred Sports/Categories */}
        <div className="bg-white rounded-xl shadow-md p-6 sm:p-8">
          <h3 className="text-lg sm:text-xl font-semibold text-sport-navy mb-6 flex items-center gap-2">
            <Heart className="w-5 h-5" />
            Sport Preferiti
          </h3>
          {storeUser?.preferredCategories && storeUser.preferredCategories.length > 0 ? (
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
      </main>
    </div>
  );
};
