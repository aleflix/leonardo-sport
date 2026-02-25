import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';
import { useAuthStore } from '../store/authStore';
import { Header } from '../components/Header';
import { Button } from '../components/Button';
import { Badge } from '../components/Badge';
import { Loading } from '../components/Loading';
import { Card } from '../components/Card';

interface Booking {
  id: string;
  event: {
    id: string;
    title: string;
    dateTime: string;
    location: string;
    cancellationDeadlineDays: number;
  };
  amount: number;
  status: string;
  paymentStatus: string;
  createdAt: string;
  guests?: { firstName: string; lastName: string }[];
}

export const Bookings = () => {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [activeTab, setActiveTab] = useState<'ongoing' | 'past'>('ongoing');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);
  const [showCancelConfirm, setShowCancelConfirm] = useState(false);
  const [cancelling, setCancelling] = useState(false);
  const [cancelError, setCancelError] = useState('');
  const navigate = useNavigate();
  const { user: currentUser } = useAuthStore();

  useEffect(() => {
    const fetchBookings = async () => {
      try {
        const { data } = await api.get('/bookings/my-bookings');
        setBookings(data);
      } catch (err) {
        setError('Errore nel caricamento delle iscrizioni');
      } finally {
        setLoading(false);
      }
    };
    fetchBookings();
  }, []);

  const sortedAndFilteredBookings = bookings
    .filter((booking) => {
      const isPast = new Date(booking.event.dateTime) < new Date();
      return activeTab === 'ongoing' ? !isPast : isPast;
    })
    .sort((a, b) => {
      const dateA = new Date(a.createdAt).getTime();
      const dateB = new Date(b.createdAt).getTime();
      return dateB - dateA; // Most recent booking first
    });

  const getStatusColor = (status: string): any => {
    switch (status.toLowerCase()) {
      case 'completed':
      case 'confirmed':
        return 'green';
      case 'pending':
        return 'yellow';
      case 'cancelled':
        return 'red';
      case 'refunded':
        return 'purple';
      default:
        return 'gray';
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status.toLowerCase()) {
      case 'pending':
        return 'In Attesa di Pagamento';
      case 'confirmed':
        return 'Iscrizione Confermata';
      case 'cancelled':
        return 'Cancellato';
      case 'completed':
        return 'Pagamento Completato';
      case 'refunded':
        return 'Rimborsato';
      default:
        return status;
    }
  };

  const handleBookingClick = (booking: Booking) => {
    setSelectedBooking(booking);
  };

  const handleCloseModal = () => {
    setSelectedBooking(null);
    setShowCancelConfirm(false);
    setCancelError('');
  };

  const handleCancelClick = () => {
    setShowCancelConfirm(true);
  };

  const isCancellationAllowed = (booking: Booking) => {
    if (currentUser?.role !== 'user') return true;
    
    const eventDate = new Date(booking.event.dateTime);
    const now = new Date();
    const deadlineDays = booking.event.cancellationDeadlineDays || 0;
    
    const deadlineDate = new Date(eventDate);
    deadlineDate.setDate(deadlineDate.getDate() - deadlineDays);
    
    return now <= deadlineDate;
  };

  const handleConfirmCancel = async () => {
    if (!selectedBooking) return;

    try {
      setCancelling(true);
      setCancelError('');
      await api.post(`/bookings/${selectedBooking.id}/cancel`);

      // Refresh bookings list
      const { data } = await api.get('/bookings/my-bookings');
      setBookings(data);

      // Close modal
      handleCloseModal();
    } catch (err: any) {
      setCancelError(err.response?.data?.message || 'Impossibile cancellare la prenotazione');
    } finally {
      setCancelling(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />

      {/* Main Content */}
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h2 className="text-3xl font-bold text-sport-navy mb-8">Le mie Iscrizioni</h2>

        {/* Tabs */}
        <div className="flex border-b border-gray-200 mb-8">
          <button
            onClick={() => setActiveTab('ongoing')}
            className={`px-6 py-3 font-semibold text-sm transition-colors relative ${
              activeTab === 'ongoing' ? 'text-sport-teal' : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            Eventi in corso
            {activeTab === 'ongoing' && (
              <div className="absolute bottom-0 left-0 w-full h-0.5 bg-sport-teal"></div>
            )}
          </button>
          <button
            onClick={() => setActiveTab('past')}
            className={`px-6 py-3 font-semibold text-sm transition-colors relative ${
              activeTab === 'past' ? 'text-sport-teal' : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            Eventi trascorsi
            {activeTab === 'past' && (
              <div className="absolute bottom-0 left-0 w-full h-0.5 bg-sport-teal"></div>
            )}
          </button>
        </div>

        {loading ? (
          <Loading className="py-12 mx-auto" />
        ) : error ? (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
            {error}
          </div>
        ) : sortedAndFilteredBookings.length === 0 ? (
          <div className="bg-white p-12 rounded-xl shadow text-center">
            <p className="text-gray-500 text-lg mb-6">
              {activeTab === 'ongoing' 
                ? 'Non sei iscritto a nessun evento in corso.' 
                : 'Non hai eventi passati.'}
            </p>
            {activeTab === 'ongoing' && (
              <Button onClick={() => navigate('/dashboard')}>
                Scopri gli eventi
              </Button>
            )}
          </div>
        ) : (
          <div className="space-y-4">
            {sortedAndFilteredBookings.map((booking) => {
              const eventDate = new Date(booking.event.dateTime);
              const isPastEvent = eventDate < new Date();

              return (
                <div
                  key={booking.id}
                  onClick={() => handleBookingClick(booking)}
                  className="bg-white p-6 rounded-xl shadow-md hover:shadow-lg transition-shadow cursor-pointer"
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
                        {booking.guests && booking.guests.length > 0 && (
                          <p className="flex items-center gap-2 text-sport-teal font-semibold">
                            <span>👤</span>
                            <span>+1 Ospite: {booking.guests[0].firstName} {booking.guests[0].lastName}</span>
                          </p>
                        )}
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

      {/* Booking Detail Modal */}
      {selectedBooking && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50" onClick={handleCloseModal}>
          <div className="bg-white rounded-xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            {/* Modal Header */}
            <div className="bg-sport-gradient text-white p-6 rounded-t-xl">
              <div className="flex justify-between items-start">
                <div>
                  <h2 className="text-2xl font-bold mb-2">{selectedBooking.event.title}</h2>
                  <p className="text-sm opacity-90">
                    {new Date(selectedBooking.event.dateTime).toLocaleDateString('it-IT', {
                      weekday: 'long',
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit'
                    })}
                  </p>
                </div>
                <button
                  onClick={handleCloseModal}
                  className="text-white hover:bg-white/20 rounded-full p-2 transition-colors"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            </div>

            {/* Modal Content */}
            <div className="p-6 space-y-6">
              {/* Event Details */}
              <div>
                <h3 className="text-lg font-semibold text-sport-navy mb-3">Dettagli Evento</h3>
                <div className="space-y-2 text-gray-700">
                  <p className="flex items-center gap-2">
                    <span className="font-medium">📍 Luogo:</span>
                    <span>{selectedBooking.event.location}</span>
                  </p>
                  <p className="flex items-center gap-2">
                    <span className="font-medium">💰 Costo:</span>
                    <span className="text-2xl font-bold text-sport-teal">€{selectedBooking.amount}</span>
                  </p>
                </div>
              </div>

              {/* Booking Info */}
              <div>
                <h3 className="text-lg font-semibold text-sport-navy mb-3">Info Prenotazione</h3>
                <div className="space-y-2">
                  {selectedBooking.guests && selectedBooking.guests.length > 0 && (
                    <div className="bg-sport-teal/5 border border-sport-teal/20 rounded-lg p-3 mb-4">
                      <p className="text-sport-navy font-semibold mb-1 flex items-center gap-2">
                        <span>👤</span> Ospite Invitato:
                      </p>
                      <p className="text-sport-teal font-bold px-7">
                        {selectedBooking.guests[0].firstName} {selectedBooking.guests[0].lastName}
                      </p>
                    </div>
                  )}
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600">Stato Prenotazione:</span>
                    <span className={`px-3 py-1 text-xs font-bold rounded-full border ${getStatusColor(selectedBooking.status)}`}>
                      {getStatusLabel(selectedBooking.status)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600">Stato Pagamento:</span>
                    <span className={`px-3 py-1 text-xs font-bold rounded-full border ${getStatusColor(selectedBooking.paymentStatus)}`}>
                      {getStatusLabel(selectedBooking.paymentStatus)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600">Prenotato il:</span>
                    <span className="font-medium">{new Date(selectedBooking.createdAt).toLocaleDateString('it-IT')}</span>
                  </div>
                </div>
              </div>

              {/* Cancel Confirmation */}
              {showCancelConfirm && (
                <div className="bg-red-50 border-2 border-red-200 rounded-lg p-4">
                  <h4 className="font-semibold text-red-900 mb-2">
                    {selectedBooking.status === 'pending' ? 'Annulla Iscrizione non completata' : 'Conferma Cancellazione'}
                  </h4>
                  <p className="text-red-700 text-sm mb-4">
                    {selectedBooking.status === 'pending' 
                      ? 'Sei sicuro di voler annullare questo tentativo di iscrizione?'
                      : 'Sei sicuro di voler cancellare questa prenotazione? Questa azione non può essere annullata.'}
                  </p>
                  {cancelError && (
                    <div className="bg-red-100 border border-red-300 text-red-700 px-3 py-2 rounded mb-3 text-sm">
                      {cancelError}
                    </div>
                  )}
                  <div className="flex gap-3">
                    <button
                      onClick={handleConfirmCancel}
                      disabled={cancelling}
                      className="flex-1 bg-red-600 text-white py-2 rounded-lg font-semibold hover:bg-red-700 transition-colors disabled:opacity-50"
                    >
                      {cancelling ? 'Cancellazione...' : 'Sì, Cancella'}
                    </button>
                    <button
                      onClick={() => setShowCancelConfirm(false)}
                      disabled={cancelling}
                      className="flex-1 bg-gray-200 text-gray-800 py-2 rounded-lg font-semibold hover:bg-gray-300 transition-colors disabled:opacity-50"
                    >
                      No, Annulla
                    </button>
                  </div>
                </div>
              )}

              {/* Actions */}
              {!showCancelConfirm && (
                <div className="flex flex-col gap-3 pt-4 border-t">
                  {selectedBooking.status === 'pending' && new Date(selectedBooking.event.dateTime) > new Date() && !showCancelConfirm && (
                    <button
                      onClick={() => navigate(`/events/${selectedBooking.event.id}`)}
                      className="w-full bg-sport-gradient text-white py-3 rounded-lg font-semibold hover:opacity-90 transition-opacity mb-2"
                    >
                      Completa il Pagamento
                    </button>
                  )}
                  {selectedBooking.status !== 'cancelled' && new Date(selectedBooking.event.dateTime) > new Date() && (
                    <>
                      {isCancellationAllowed(selectedBooking) ? (
                        <button
                          onClick={handleCancelClick}
                          className="flex-1 bg-red-600 text-white py-3 rounded-lg font-semibold hover:bg-red-700 transition-colors"
                        >
                          Cancella Prenotazione
                        </button>
                      ) : (
                        <div className="bg-amber-50 border border-amber-200 text-amber-800 px-4 py-3 rounded-lg text-sm">
                          Non è più possibile cancellare questa prenotazione. Il termine massimo era {selectedBooking.event.cancellationDeadlineDays} giorni prima dell'evento.
                        </div>
                      )}
                    </>
                  )}
                  <button
                    onClick={handleCloseModal}
                    className="w-full bg-gray-200 text-gray-800 py-3 rounded-lg font-semibold hover:bg-gray-300 transition-colors"
                  >
                    Chiudi
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
