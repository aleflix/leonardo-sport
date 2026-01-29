import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';
import { useAuthStore } from '../store/authStore';

interface Booking {
  id: string;
  event: {
    id: string;
    title: string;
    dateTime: string;
    location: string;
  };
  amount: number;
  status: string;
  paymentStatus: string;
  createdAt: string;
}

export const Bookings = () => {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { logout } = useAuthStore();
  const navigate = useNavigate();

  useEffect(() => {
    const fetchBookings = async () => {
      try {
        const { data } = await api.get('/bookings/my-bookings');
        // Sort bookings by event date (upcoming first)
        const sortedBookings = data.sort((a: Booking, b: Booking) => {
          const dateA = new Date(a.event.dateTime).getTime();
          const dateB = new Date(b.event.dateTime).getTime();
          return dateA - dateB;
        });
        setBookings(sortedBookings);
      } catch (err) {
        setError('Errore nel caricamento delle iscrizioni');
      } finally {
        setLoading(false);
      }
    };
    fetchBookings();
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'completed':
      case 'confirmed':
        return 'bg-sport-lime/20 text-sport-lime border-sport-lime';
      case 'pending':
        return 'bg-yellow-100 text-yellow-800 border-yellow-300';
      case 'cancelled':
        return 'bg-red-100 text-red-800 border-red-300';
      case 'refunded':
        return 'bg-purple-100 text-purple-800 border-purple-300';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-300';
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status.toLowerCase()) {
      case 'pending':
        return 'In Attesa';
      case 'confirmed':
        return 'Confermato';
      case 'cancelled':
        return 'Cancellato';
      case 'completed':
        return 'Completato';
      case 'refunded':
        return 'Rimborsato';
      default:
        return status;
    }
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
              <button onClick={() => navigate('/bookings')} className="hover:opacity-80 transition-opacity font-semibold">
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

      {/* Main Content */}
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h2 className="text-3xl font-bold text-sport-navy mb-8">Le mie Iscrizioni</h2>

        {loading ? (
          <div className="flex justify-center items-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-sport-teal"></div>
          </div>
        ) : error ? (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
            {error}
          </div>
        ) : bookings.length === 0 ? (
          <div className="bg-white p-12 rounded-xl shadow text-center">
            <p className="text-gray-500 text-lg mb-6">Non sei ancora iscritto a nessun evento.</p>
            <button
              onClick={() => navigate('/dashboard')}
              className="bg-sport-gradient-button text-white px-6 py-3 rounded-lg hover:opacity-90 transition-opacity"
            >
              Scopri gli eventi
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {bookings.map((booking) => {
              const eventDate = new Date(booking.event.dateTime);
              const isPastEvent = eventDate < new Date();

              return (
                <div
                  key={booking.id}
                  className="bg-white p-6 rounded-xl shadow-md hover:shadow-lg transition-shadow"
                >
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <h3 className="text-xl font-bold text-sport-navy mb-2">{booking.event.title}</h3>
                      <div className="space-y-1 text-sm text-gray-600 mb-3">
                        <p className="flex items-center gap-2">
                          <span>📅</span>
                          <span className={isPastEvent ? 'text-gray-400' : ''}>
                            {eventDate.toLocaleDateString('it-IT', {
                              weekday: 'long',
                              year: 'numeric',
                              month: 'long',
                              day: 'numeric',
                              hour: '2-digit',
                              minute: '2-digit'
                            })}
                          </span>
                          {isPastEvent && <span className="text-gray-400 text-xs">(Passato)</span>}
                        </p>
                        <p className="flex items-center gap-2">
                          <span>📍</span>
                          <span>{booking.event.location}</span>
                        </p>
                        <p className="flex items-center gap-2">
                          <span>📝</span>
                          <span>Iscritto il: {new Date(booking.createdAt).toLocaleDateString('it-IT')}</span>
                        </p>
                      </div>
                      <div className="flex flex-wrap gap-2 mt-3">
                        <span
                          className={`inline-block px-3 py-1 text-xs font-bold rounded-full border ${getStatusColor(booking.status)}`}
                        >
                          Stato: {getStatusLabel(booking.status)}
                        </span>
                        <span
                          className={`inline-block px-3 py-1 text-xs font-bold rounded-full border ${getStatusColor(booking.paymentStatus)}`}
                        >
                          Pagamento: {getStatusLabel(booking.paymentStatus)}
                        </span>
                      </div>
                    </div>
                    <div className="text-right ml-6">
                      <span className="text-2xl font-bold text-sport-teal">€{booking.amount}</span>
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
