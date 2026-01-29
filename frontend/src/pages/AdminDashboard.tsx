import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';
import { useAuthStore } from '../store/authStore';

interface Stats {
  totalUsers: number;
  totalEvents: number;
  totalBookings: number;
  upcomingEvents: number;
}

export const AdminDashboard = () => {
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const { logout, user } = useAuthStore();

  useEffect(() => {
    // Check if user is admin
    if (user && user.role !== 'admin') {
      navigate('/dashboard');
      return;
    }

    const fetchStats = async () => {
      try {
        const [usersResponse, eventsResponse, bookingsResponse] = await Promise.all([
          api.get('/users'),
          api.get('/events'),
          api.get('/bookings'),
        ]);

        const events = eventsResponse.data;
        const upcomingEvents = events.filter((e: any) => new Date(e.dateTime) > new Date());

        setStats({
          totalUsers: usersResponse.data.length,
          totalEvents: events.length,
          totalBookings: bookingsResponse.data.length,
          upcomingEvents: upcomingEvents.length,
        });
      } catch (err: any) {
        setError('Errore nel caricamento delle statistiche');
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, [user, navigate]);

  const handleLogout = () => {
    logout();
    navigate('/login');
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
            <div className="flex items-center gap-3">
              <img
                src="/logo.png"
                alt="Sport Network"
                className="h-12 sm:h-14 w-auto cursor-pointer object-contain brightness-0 invert"
                onClick={() => navigate('/admin')}
              />
              <span className="text-sm font-semibold bg-white/20 px-3 py-1 rounded-full">Admin</span>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-6">
              <button onClick={() => navigate('/admin')} className="hover:opacity-80 transition-opacity text-sm sm:text-base font-semibold">
                Dashboard
              </button>
              <button onClick={() => navigate('/admin/users')} className="hover:opacity-80 transition-opacity text-sm sm:text-base">
                Utenti
              </button>
              <button onClick={() => navigate('/admin/events')} className="hover:opacity-80 transition-opacity text-sm sm:text-base">
                Eventi
              </button>
              <button onClick={() => navigate('/admin/candidacies')} className="hover:opacity-80 transition-opacity text-sm sm:text-base">
                Candidature
              </button>
              <button onClick={() => navigate('/dashboard')} className="hover:opacity-80 transition-opacity text-sm sm:text-base">
                Vista Utente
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
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h2 className="text-3xl font-bold text-sport-navy mb-2">Dashboard Amministratore</h2>
          <p className="text-gray-600">Benvenuto, {user?.firstName} {user?.lastName}</p>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6">
            {error}
          </div>
        )}

        {/* Stats Grid */}
        {stats && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <div className="bg-white p-6 rounded-xl shadow-md">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-500 text-sm font-medium mb-1">Utenti Totali</p>
                  <p className="text-3xl font-bold text-sport-navy">{stats.totalUsers}</p>
                </div>
                <div className="bg-sport-teal/10 p-3 rounded-full">
                  <svg className="w-8 h-8 text-sport-teal" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                  </svg>
                </div>
              </div>
            </div>

            <div className="bg-white p-6 rounded-xl shadow-md">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-500 text-sm font-medium mb-1">Eventi Totali</p>
                  <p className="text-3xl font-bold text-sport-navy">{stats.totalEvents}</p>
                </div>
                <div className="bg-sport-lime/10 p-3 rounded-full">
                  <svg className="w-8 h-8 text-sport-lime" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                </div>
              </div>
            </div>

            <div className="bg-white p-6 rounded-xl shadow-md">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-500 text-sm font-medium mb-1">Prenotazioni Totali</p>
                  <p className="text-3xl font-bold text-sport-navy">{stats.totalBookings}</p>
                </div>
                <div className="bg-purple-100 p-3 rounded-full">
                  <svg className="w-8 h-8 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                  </svg>
                </div>
              </div>
            </div>

            <div className="bg-white p-6 rounded-xl shadow-md">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-500 text-sm font-medium mb-1">Eventi Futuri</p>
                  <p className="text-3xl font-bold text-sport-navy">{stats.upcomingEvents}</p>
                </div>
                <div className="bg-yellow-100 p-3 rounded-full">
                  <svg className="w-8 h-8 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <button
            onClick={() => navigate('/admin/users')}
            className="bg-white p-6 rounded-xl shadow-md hover:shadow-lg transition-shadow text-left"
          >
            <div className="flex items-center gap-4 mb-3">
              <div className="bg-sport-teal/10 p-3 rounded-full">
                <svg className="w-6 h-6 text-sport-teal" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                </svg>
              </div>
              <h3 className="text-lg font-bold text-sport-navy">Gestisci Utenti</h3>
            </div>
            <p className="text-gray-600 text-sm">Visualizza, modifica e gestisci gli utenti registrati</p>
          </button>

          <button
            onClick={() => navigate('/admin/events')}
            className="bg-white p-6 rounded-xl shadow-md hover:shadow-lg transition-shadow text-left"
          >
            <div className="flex items-center gap-4 mb-3">
              <div className="bg-sport-lime/10 p-3 rounded-full">
                <svg className="w-6 h-6 text-sport-lime" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
              </div>
              <h3 className="text-lg font-bold text-sport-navy">Gestisci Eventi</h3>
            </div>
            <p className="text-gray-600 text-sm">Crea, modifica e gestisci gli eventi sportivi</p>
          </button>

          <button
            onClick={() => navigate('/admin/categories')}
            className="bg-white p-6 rounded-xl shadow-md hover:shadow-lg transition-shadow text-left"
          >
            <div className="flex items-center gap-4 mb-3">
              <div className="bg-sport-navy/10 p-3 rounded-full">
                <svg className="w-6 h-6 text-sport-navy" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
                </svg>
              </div>
              <h3 className="text-lg font-bold text-sport-navy">Gestisci Categorie</h3>
            </div>
            <p className="text-gray-600 text-sm">Aggiungi e modifica le categorie sportive</p>
          </button>
        </div>
      </main>
    </div>
  );
};
