import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import api from '../api/axios';
import { useAuthStore } from '../store/authStore';
import { getEventImage } from '../api/imageUtils';
import { SportNewsSection } from '../components/SportNewsSection';
import { Header } from '../components/Header';
import { Loading } from '../components/Loading';
import { EventCard } from '../components/EventCard';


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
    imageUrl?: string | null;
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
  const [searchParams] = useSearchParams();
  const selectedCategory = searchParams.get('category') ? Number(searchParams.get('category')) : null;
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const { user, showAllSites, setShowAllSites } = useAuthStore();

  useEffect(() => {
    // Redirect admin to admin area
    if (user?.role === 'admin') {
      navigate('/admin');
      return;
    }

    const fetchData = async () => {
      try {
        const [eventsResponse, categoriesResponse] = await Promise.all([
          api.get(`/events?showAll=${showAllSites}`),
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
  }, [showAllSites]);

  // Filter events by category and search query
  const filteredEvents = events.filter((event) => {
    const matchesCategory = selectedCategory === null || event.category.id === selectedCategory;
    const matchesSearch = searchQuery === '' ||
      event.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      event.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const getAvailableSpots = (event: Event) => {
    const activeBookings = event.bookings?.filter((b: any) => b.status !== 'cancelled') || [];
    return event.maxParticipants - activeBookings.length;
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />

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
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
          <h3 className="text-2xl font-bold text-sport-navy">Eventi Disponibili</h3>
          
          {/* Site Toggle */}
          <div className="flex items-center gap-3 bg-white p-2 px-4 rounded-full shadow-sm border border-gray-100">
            <span className={`text-sm font-medium ${!showAllSites ? 'text-sport-teal' : 'text-gray-500'}`}>
              I miei siti
            </span>
            <button
              onClick={() => setShowAllSites(!showAllSites)}
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none ${
                showAllSites ? 'bg-sport-teal' : 'bg-gray-200'
              }`}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                  showAllSites ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
            <span className={`text-sm font-medium ${showAllSites ? 'text-sport-teal' : 'text-gray-500'}`}>
              Tutti i siti
            </span>
          </div>
        </div>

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
            <Link
              to="/dashboard"
              className={`px-4 py-2 rounded-full font-semibold text-sm transition-all ${
                selectedCategory === null
                  ? 'bg-sport-gradient text-white shadow-md'
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
            >
              Tutti gli Sport
            </Link>
            {categories.map((category) => (
              <Link
                key={category.id}
                to={`/dashboard?category=${category.id}`}
                className={`px-4 py-2 rounded-full font-semibold text-sm transition-all ${
                  selectedCategory === category.id
                    ? 'bg-sport-gradient text-white shadow-md'
                    : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                }`}
              >
                {category.name}
              </Link>
            ))}
          </div>
        </div>

        {loading ? (
          <Loading className="py-12 mx-auto" />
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
          <>
            {selectedCategory && (
              <SportNewsSection 
                categoryId={selectedCategory} 
                categoryName={categories.find(c => c.id === selectedCategory)?.name || ''} 
                showCategoryLink={true}
                limit={2}
              />
            )}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredEvents.map((event) => (
                <EventCard 
                  key={event.id} 
                  event={event} 
                  currentUserId={user?.id} 
                />
              ))}
            </div>
          </>
        )}
      </main>
    </div>
  );
};
