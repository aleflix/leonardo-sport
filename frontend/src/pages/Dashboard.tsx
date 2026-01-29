import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';
import { useAuthStore } from '../store/authStore';

interface Event {
  id: string;
  title: string;
  description: string;
  dateTime: string;
  location: string;
  price: number;
  maxParticipants: number;
  imageUrl: string | null;
  category: {
    id: number;
    name: string;
  };
}

export const Dashboard = () => {
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const { logout, user } = useAuthStore();

  useEffect(() => {
    const fetchEvents = async () => {
      try {
        const { data } = await api.get('/events');
        setEvents(data);
      } catch (err) {
        setError('Errore nel caricamento degli eventi');
      } finally {
        setLoading(false);
      }
    };
    fetchEvents();
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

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
              onClick={() => navigate('/dashboard')}
            />
            <div className="flex items-center gap-6">
              <button onClick={() => navigate('/dashboard')} className="hover:opacity-80 transition-opacity">
                Eventi
              </button>
              <button onClick={() => navigate('/bookings')} className="hover:opacity-80 transition-opacity">
                Le mie iscrizioni
              </button>
              <button onClick={() => navigate('/profile')} className="hover:opacity-80 transition-opacity">
                Profilo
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

      {/* Hero Section */}
      <div className="bg-sport-gradient text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-4xl font-bold mb-4">Benvenuto, {user?.firstName || 'Utente'}!</h2>
          <p className="text-xl opacity-90">
            Insieme possiamo creare un ambiente più sano, coeso e stimolante!
          </p>
        </div>
      </div>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h3 className="text-2xl font-bold text-sport-navy mb-6">Eventi Disponibili</h3>

        {loading ? (
          <div className="flex justify-center items-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-sport-teal"></div>
          </div>
        ) : error ? (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
            {error}
          </div>
        ) : events.length === 0 ? (
          <div className="bg-white p-12 rounded-xl shadow text-center text-gray-500">
            Nessun evento disponibile al momento.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {events.map((event) => (
              <div
                key={event.id}
                className="bg-white rounded-xl shadow-md hover:shadow-xl transition-shadow overflow-hidden cursor-pointer"
                onClick={() => navigate(`/events/${event.id}`)}
              >
                {event.imageUrl ? (
                  <img
                    src={event.imageUrl}
                    alt={event.title}
                    className="w-full h-48 object-cover"
                  />
                ) : (
                  <div className="w-full h-48 bg-sport-gradient flex items-center justify-center">
                    <span className="text-white text-4xl">🏃</span>
                  </div>
                )}

                <div className="p-6">
                  <div className="inline-block bg-sport-gradient-button text-white text-xs font-semibold px-3 py-1 rounded-full mb-3">
                    {event.category.name}
                  </div>

                  <h4 className="text-xl font-bold text-sport-navy mb-2">{event.title}</h4>
                  <p className="text-gray-600 text-sm mb-4 line-clamp-2">{event.description}</p>

                  <div className="flex justify-between items-center text-sm text-gray-500 mb-4">
                    <span>📍 {event.location}</span>
                    <span>📅 {new Date(event.dateTime).toLocaleDateString()}</span>
                  </div>

                  <div className="flex justify-between items-center">
                    <span className="text-2xl font-bold text-sport-teal">€{event.price}</span>
                    <button className="bg-sport-gradient-button text-white px-6 py-2 rounded-lg hover:opacity-90 transition-opacity">
                      Iscriviti
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
};
