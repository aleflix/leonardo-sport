import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../api/axios';
import { getEventImage } from '../api/imageUtils';
import { SportNewsSection } from '../components/SportNewsSection';
import { Header } from '../components/Header';
import { BackButton } from '../components/BackButton';
import { Calendar, MapPin, Users } from 'lucide-react';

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
  imageUrl?: string | null;
}

export const CategoryDetail = () => {
  const { id } = useParams<{ id: string }>();
  const [category, setCategory] = useState<Category | null>(null);
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const [catResponse, eventsResponse] = await Promise.all([
          api.get(`/categories/${id}`),
          api.get(`/events?categoryId=${id}`),
        ]);
        setCategory(catResponse.data);
        // Filter events manually if backend doesn't support query param yet
        // But better to check events controller
        setEvents(eventsResponse.data.filter((e: Event) => e.category.id === Number(id)));
      } catch (err) {
        console.error('Error fetching category data:', err);
        setError('Errore nel caricamento dei dati della categoria');
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      fetchData();
    }
  }, [id]);

  const getAvailableSpots = (event: Event) => {
    const activeBookings = event.bookings?.filter((b: any) => b.status !== 'cancelled') || [];
    return event.maxParticipants - activeBookings.length;
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-sport-teal"></div>
      </div>
    );
  }

  if (error || !category) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-4">
        <div className="text-red-600 mb-4">{error || 'Categoria non trovata'}</div>
        <BackButton to="/dashboard" label="Torna alla Dashboard" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header Section */}
        <div className="mb-10">
          <BackButton to="/dashboard" label="Torna alla Dashboard" className="mb-4" />
          <div className="bg-sport-gradient rounded-3xl p-8 sm:p-12 text-white shadow-xl relative overflow-hidden">
            <div className="relative z-10">
              <h1 className="text-4xl sm:text-5xl font-extrabold mb-4">{category.name}</h1>
              {category.description && (
                <p className="text-lg opacity-90 max-w-2xl leading-relaxed">
                  {category.description}
                </p>
              )}
            </div>
            {/* Abstract background shape */}
            <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -mr-20 -mt-20 blur-3xl"></div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
          {/* Main Content: News */}
          <div className="lg:col-span-2">
            <SportNewsSection 
              categoryId={category.id} 
              categoryName={category.name} 
              title="Tutte le News"
              paginate={true}
            />
          </div>

          {/* Sidebar: Events */}
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-bold text-sport-navy">Prossimi Eventi</h3>
            </div>
            
            {events.length === 0 ? (
              <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 text-center">
                <Calendar className="mx-auto h-10 w-10 text-gray-300 mb-3" />
                <p className="text-gray-500 italic">Nessun evento in programma per {category.name}.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {events.map((event) => {
                  const spots = getAvailableSpots(event);
                  return (
                    <div
                      key={event.id}
                      onClick={() => navigate(`/events/${event.id}`)}
                      className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition-all cursor-pointer group"
                    >
                      <div className="aspect-[2/1] relative overflow-hidden bg-gray-100">
                        <img
                          src={getEventImage(event.category.name, event.imageUrl, event.title, event.category.imageUrl)}
                          alt={event.title}
                          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500 grayscale"
                          referrerPolicy="no-referrer"
                          onError={(e) => {
                            const target = e.target as HTMLImageElement;
                            target.onerror = null;
                            target.src = 'https://images.unsplash.com/photo-1541252260730-0412e8fe550d?auto=format&fit=crop&q=80&w=800';
                          }}
                        />
                        <div className="absolute inset-0 bg-sport-gradient opacity-40 mix-blend-multiply group-hover:opacity-30 transition-opacity"></div>
                      </div>
                      <div className="p-4">
                        <h4 className="font-bold text-gray-900 mb-2 truncate group-hover:text-sport-teal transition-colors">
                          {event.title}
                        </h4>
                        <div className="space-y-2 text-sm text-gray-600">
                          <div className="flex items-center gap-2">
                            <Calendar size={14} className="text-sport-teal" />
                            <span>{new Date(event.dateTime).toLocaleString('it-IT', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <MapPin size={14} className="text-sport-teal" />
                            <span className="truncate">{event.location}</span>
                          </div>
                          <div className="flex items-center justify-between pt-2">
                            <div className="flex items-center gap-1 font-medium">
                              <Users size={14} className="text-sport-teal" />
                              <span className={spots <= 2 ? 'text-red-500' : 'text-gray-600'}>
                                {spots} posti
                              </span>
                            </div>
                            <span className="text-sport-navy font-bold">{event.price > 0 ? `€${event.price}` : 'Gratis'}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-gray-100 mt-20">
        <div className="max-w-7xl mx-auto px-4 py-10 flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-gray-400 text-sm">© {new Date().getFullYear()} Leonardo Sport Network</p>
          <div className="flex gap-6 text-sm text-gray-400">
            <button onClick={() => navigate('/terms')} className="hover:text-sport-teal">Regolamento</button>
            <button onClick={() => navigate('/privacy')} className="hover:text-sport-teal">Privacy</button>
          </div>
        </div>
      </footer>
    </div>
  );
};
