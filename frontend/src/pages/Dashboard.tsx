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
  bookings?: any[];
}

interface Category {
  id: number;
  name: string;
  description?: string;
}

export const Dashboard = () => {
  const [events, setEvents] = useState<Event[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<number | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const { logout, user } = useAuthStore();

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [eventsResponse, categoriesResponse] = await Promise.all([
          api.get('/events'),
          api.get('/categories'),
        ]);
        setEvents(eventsResponse.data);
        setCategories(categoriesResponse.data);
      } catch (err) {
        setError('Errore nel caricamento degli eventi');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  // Filter events by category and search query
  const filteredEvents = events.filter((event) => {
    const matchesCategory = selectedCategory === null || event.category.id === selectedCategory;
    const matchesSearch = searchQuery === '' ||
      event.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      event.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const getAvailableSpots = (event: Event) => {
    const bookedCount = event.bookings?.length || 0;
    return event.maxParticipants - bookedCount;
  };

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

        {/* Filters Section */}
        <div className="mb-8 space-y-4">
          {/* Search Bar */}
          <div className="relative">
            <input
              type="text"
              placeholder="Cerca eventi per nome o descrizione..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full px-4 py-3 pl-12 border border-gray-300 rounded-lg focus:ring-2 focus:ring-sport-teal focus:border-transparent"
            />
            <svg
              className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>

          {/* Category Filter */}
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setSelectedCategory(null)}
              className={`px-4 py-2 rounded-full font-semibold text-sm transition-all ${
                selectedCategory === null
                  ? 'bg-sport-gradient text-white shadow-md'
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
            >
              Tutti gli Sport
            </button>
            {categories.map((category) => (
              <button
                key={category.id}
                onClick={() => setSelectedCategory(category.id)}
                className={`px-4 py-2 rounded-full font-semibold text-sm transition-all ${
                  selectedCategory === category.id
                    ? 'bg-sport-gradient text-white shadow-md'
                    : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                }`}
              >
                {category.name}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="flex justify-center items-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-sport-teal"></div>
          </div>
        ) : error ? (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
            {error}
          </div>
        ) : filteredEvents.length === 0 ? (
          <div className="bg-white p-12 rounded-xl shadow text-center text-gray-500">
            {searchQuery || selectedCategory !== null
              ? 'Nessun evento trovato con i filtri selezionati.'
              : 'Nessun evento disponibile al momento.'}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredEvents.map((event) => {
              const availableSpots = getAvailableSpots(event);
              const isFullyBooked = availableSpots <= 0;

              return (
              <div
                key={event.id}
                className={`bg-white rounded-xl shadow-md hover:shadow-xl transition-shadow overflow-hidden cursor-pointer ${
                  isFullyBooked ? 'opacity-75' : ''
                }`}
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
                  <div className="flex justify-between items-start mb-3">
                    <div className="inline-block bg-sport-gradient-button text-white text-xs font-semibold px-3 py-1 rounded-full">
                      {event.category.name}
                    </div>
                    {isFullyBooked ? (
                      <span className="bg-red-100 text-red-800 text-xs font-bold px-2 py-1 rounded">
                        COMPLETO
                      </span>
                    ) : availableSpots <= 5 ? (
                      <span className="bg-yellow-100 text-yellow-800 text-xs font-bold px-2 py-1 rounded">
                        {availableSpots} posti
                      </span>
                    ) : (
                      <span className="bg-green-100 text-green-800 text-xs font-bold px-2 py-1 rounded">
                        {availableSpots} posti
                      </span>
                    )}
                  </div>

                  <h4 className="text-xl font-bold text-sport-navy mb-2">{event.title}</h4>
                  <p className="text-gray-600 text-sm mb-4 line-clamp-2">{event.description}</p>

                  <div className="space-y-1 text-sm text-gray-500 mb-4">
                    <div className="flex items-center gap-2">
                      <span>📍</span>
                      <span>{event.location}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span>📅</span>
                      <span>
                        {new Date(event.dateTime).toLocaleDateString('it-IT', {
                          weekday: 'short',
                          year: 'numeric',
                          month: 'short',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </span>
                    </div>
                  </div>

                  <div className="flex justify-between items-center">
                    <span className="text-2xl font-bold text-sport-teal">€{event.price}</span>
                    <button
                      className={`px-6 py-2 rounded-lg font-semibold transition-opacity ${
                        isFullyBooked
                          ? 'bg-gray-400 text-gray-200 cursor-not-allowed'
                          : 'bg-sport-gradient-button text-white hover:opacity-90'
                      }`}
                      disabled={isFullyBooked}
                    >
                      {isFullyBooked ? 'Completo' : 'Dettagli'}
                    </button>
                  </div>
                </div>
              </div>
            );
            })}
          </div>
        )}
      </main>
    </div>
  );
};
