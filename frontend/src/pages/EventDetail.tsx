import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../api/axios';
import { useAuthStore } from '../store/authStore';
import { PaymentForm } from '../components/PaymentForm';

interface Event {
  id: string;
  title: string;
  description: string;
  dateTime: string;
  location: string;
  price: number;
  maxParticipants: number;
  imageUrl: string | null;
  status: string;
  category: {
    id: number;
    name: string;
  };
  bookings?: any[];
}

export const EventDetail = () => {
  const { id } = useParams<{ id: string }>();
  const [event, setEvent] = useState<Event | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [bookingError, setBookingError] = useState('');
  const [booking, setBooking] = useState(false);
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [showPayment, setShowPayment] = useState(false);
  const [currentBookingId, setCurrentBookingId] = useState<string | null>(null);
  const navigate = useNavigate();
  const { logout } = useAuthStore();

  useEffect(() => {
    const fetchEvent = async () => {
      try {
        const { data } = await api.get(`/events/${id}`);
        setEvent(data);
      } catch (err: any) {
        setError(err.response?.data?.message || 'Errore nel caricamento dell\'evento');
      } finally {
        setLoading(false);
      }
    };
    fetchEvent();
  }, [id]);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const getAvailableSpots = () => {
    if (!event) return 0;
    const bookedCount = event.bookings?.length || 0;
    return event.maxParticipants - bookedCount;
  };

  const handleRegister = () => {
    setShowConfirmation(true);
    setBookingError('');
  };

  const handleConfirmBooking = async () => {
    if (!event) return;

    try {
      setBooking(true);
      setBookingError('');

      // Create booking with pending payment
      const { data: newBooking } = await api.post('/bookings', {
        eventId: event.id,
        amount: event.price,
        paymentStatus: 'pending',
      });

      // Store booking ID and show payment form
      setCurrentBookingId(newBooking.id);
      setShowConfirmation(false);
      setShowPayment(true);
    } catch (err: any) {
      setBookingError(err.response?.data?.message || 'Impossibile completare la prenotazione');
    } finally {
      setBooking(false);
    }
  };

  const handlePaymentSuccess = () => {
    // Navigate to bookings page after successful payment
    navigate('/bookings');
  };

  const handlePaymentError = (error: string) => {
    setBookingError(error);
    setShowPayment(false);
    setShowConfirmation(true);
  };

  const handleDownloadCalendar = async () => {
    try {
      const response = await api.get(`/events/${id}/calendar`, {
        responseType: 'blob',
      });
      const blob = new Blob([response.data], { type: 'text/calendar' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `event-${id}.ics`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error('Error downloading calendar:', err);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-sport-teal border-t-transparent"></div>
      </div>
    );
  }

  if (error || !event) {
    return (
      <div className="min-h-screen bg-gray-50">
        <nav className="bg-sport-gradient text-white shadow-lg">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center h-16">
              <img
                src="/logo.png"
                alt="Sport Network"
                className="h-14 w-auto cursor-pointer object-contain brightness-0 invert"
                onClick={() => navigate('/dashboard')}
              />
            </div>
          </div>
        </nav>
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
            {error || 'Evento non trovato'}
          </div>
          <button
            onClick={() => navigate('/dashboard')}
            className="mt-4 text-sport-teal hover:underline"
          >
            ← Torna agli eventi
          </button>
        </div>
      </div>
    );
  }

  const availableSpots = getAvailableSpots();
  const isFullyBooked = availableSpots <= 0;
  const isPastEvent = new Date(event.dateTime) < new Date();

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
              <button onClick={() => navigate('/profile')} className="hover:opacity-80 transition-opacity text-sm sm:text-base">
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
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <button
          onClick={() => navigate('/dashboard')}
          className="text-sport-teal hover:underline mb-6 flex items-center gap-2"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          Torna agli eventi
        </button>

        <div className="bg-white rounded-xl shadow-lg overflow-hidden">
          {/* Event Image */}
          {event.imageUrl ? (
            <img
              src={event.imageUrl}
              alt={event.title}
              className="w-full h-64 sm:h-96 object-cover"
            />
          ) : (
            <div className="w-full h-64 sm:h-96 bg-sport-gradient flex items-center justify-center">
              <span className="text-white text-6xl">🏃</span>
            </div>
          )}

          {/* Event Details */}
          <div className="p-6 sm:p-8">
            <div className="flex flex-wrap items-start justify-between gap-4 mb-6">
              <div className="flex-1">
                <div className="inline-block bg-sport-gradient text-white text-sm font-semibold px-4 py-2 rounded-full mb-3">
                  {event.category.name}
                </div>
                <h1 className="text-3xl sm:text-4xl font-bold text-sport-navy mb-2">{event.title}</h1>
              </div>
              {isFullyBooked ? (
                <span className="bg-red-100 text-red-800 text-sm font-bold px-4 py-2 rounded-lg">
                  COMPLETO
                </span>
              ) : availableSpots <= 5 ? (
                <span className="bg-yellow-100 text-yellow-800 text-sm font-bold px-4 py-2 rounded-lg">
                  {availableSpots} posti disponibili
                </span>
              ) : (
                <span className="bg-green-100 text-green-800 text-sm font-bold px-4 py-2 rounded-lg">
                  {availableSpots} posti disponibili
                </span>
              )}
            </div>

            <p className="text-gray-700 text-lg mb-8 leading-relaxed">{event.description}</p>

            {/* Event Info Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-8">
              <div className="flex items-start gap-3">
                <span className="text-2xl">📅</span>
                <div>
                  <p className="font-semibold text-sport-navy">Data e Ora</p>
                  <p className="text-gray-600">
                    {new Date(event.dateTime).toLocaleDateString('it-IT', {
                      weekday: 'long',
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </p>
                  {isPastEvent && <span className="text-red-600 text-sm">(Evento passato)</span>}
                </div>
              </div>

              <div className="flex items-start gap-3">
                <span className="text-2xl">📍</span>
                <div>
                  <p className="font-semibold text-sport-navy">Luogo</p>
                  <p className="text-gray-600">{event.location}</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <span className="text-2xl">👥</span>
                <div>
                  <p className="font-semibold text-sport-navy">Partecipanti</p>
                  <p className="text-gray-600">
                    {event.bookings?.length || 0} / {event.maxParticipants}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <span className="text-2xl">💰</span>
                <div>
                  <p className="font-semibold text-sport-navy">Costo</p>
                  <p className="text-sport-teal text-3xl font-bold">€{event.price}</p>
                </div>
              </div>
            </div>

            {/* Booking Confirmation */}
            {showConfirmation && !booking && !showPayment && (
              <div className="bg-blue-50 border-2 border-blue-200 rounded-lg p-6 mb-6">
                <h3 className="font-bold text-blue-900 text-lg mb-3">Conferma Iscrizione</h3>
                <p className="text-blue-700 mb-4">
                  Confermi di volerti iscrivere a questo evento? Procederai al pagamento.
                </p>
                <div className="space-y-2 mb-4 text-sm text-blue-800">
                  <p><strong>Evento:</strong> {event.title}</p>
                  <p><strong>Costo:</strong> €{event.price}</p>
                  <p><strong>Data:</strong> {new Date(event.dateTime).toLocaleDateString('it-IT', {
                    weekday: 'long',
                    day: 'numeric',
                    month: 'long',
                    year: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit',
                  })}</p>
                </div>
                {bookingError && (
                  <div className="bg-red-100 border border-red-300 text-red-700 px-3 py-2 rounded mb-3 text-sm">
                    {bookingError}
                  </div>
                )}
                <div className="flex gap-3">
                  <button
                    onClick={handleConfirmBooking}
                    disabled={booking}
                    className="flex-1 bg-sport-gradient text-white py-3 rounded-lg font-semibold hover:opacity-90 transition-opacity disabled:opacity-50"
                  >
                    {booking ? 'Elaborazione...' : 'Procedi al Pagamento'}
                  </button>
                  <button
                    onClick={() => setShowConfirmation(false)}
                    disabled={booking}
                    className="flex-1 bg-gray-200 text-gray-800 py-3 rounded-lg font-semibold hover:bg-gray-300 transition-colors disabled:opacity-50"
                  >
                    Annulla
                  </button>
                </div>
              </div>
            )}

            {/* Payment Form */}
            {showPayment && currentBookingId && (
              <div className="bg-white border-2 border-gray-200 rounded-lg p-6 mb-6">
                <div className="mb-6">
                  <h3 className="font-bold text-gray-900 text-xl mb-2">Pagamento</h3>
                  <p className="text-gray-600">Completa il pagamento per confermare la tua iscrizione</p>
                </div>

                {bookingError && (
                  <div className="bg-red-100 border border-red-300 text-red-700 px-4 py-3 rounded mb-4">
                    {bookingError}
                  </div>
                )}

                <PaymentForm
                  bookingId={currentBookingId}
                  amount={event.price}
                  onSuccess={handlePaymentSuccess}
                  onError={handlePaymentError}
                />

                <button
                  onClick={() => {
                    setShowPayment(false);
                    setCurrentBookingId(null);
                  }}
                  className="w-full mt-4 text-gray-600 hover:text-gray-800 transition-colors"
                >
                  Annulla pagamento
                </button>
              </div>
            )}

            {/* Add to Calendar Button */}
            {!showConfirmation && !showPayment && (
              <button
                onClick={handleDownloadCalendar}
                className="w-full py-3 rounded-lg font-semibold text-base mb-4 bg-white border-2 border-sport-teal text-sport-teal hover:bg-sport-teal hover:text-white transition-all flex items-center justify-center gap-2"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
                Aggiungi al Calendario
              </button>
            )}

            {/* Registration Button */}
            {!showConfirmation && !showPayment && (
              <button
                onClick={handleRegister}
                disabled={isFullyBooked || isPastEvent}
                className={`w-full py-4 rounded-lg font-bold text-lg transition-opacity ${
                  isFullyBooked || isPastEvent
                    ? 'bg-gray-400 text-gray-200 cursor-not-allowed'
                    : 'bg-sport-gradient text-white hover:opacity-90'
                }`}
              >
                {isPastEvent ? 'Evento Terminato' : isFullyBooked ? 'Evento Completo' : 'Iscriviti Ora'}
              </button>
            )}
          </div>
        </div>
      </main>
    </div>
  );
};
