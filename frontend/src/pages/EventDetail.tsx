import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { MessageCircle, Calendar, MapPin, Users, Euro, Building2, HelpCircle } from 'lucide-react';
import api from '../api/axios';
import { useAuthStore } from '../store/authStore';
import { PaymentForm } from '../components/PaymentForm';
import { getEventImage } from '../api/imageUtils';
import { Header } from '../components/Header';
import { BackButton } from '../components/BackButton';
import { Modal } from '../components/Modal';
import { Button } from '../components/Button';

interface Event {
  id: string;
  title: string;
  description: string;
  dateTime: string;
  location: string;
  price: number;
  guestPrice: number;
  maxParticipants: number;
  cancellationDeadlineDays: number;
  imageUrl: string | null;
  status: string;
  category: {
    id: number;
    name: string;
    imageUrl?: string | null;
  };
  sites?: { id: number; name: string }[];
  bookings?: any[];
  customFields?: CustomField[];
}

interface CustomField {
  id: string;
  label: string;
  type: 'text' | 'select' | 'number' | 'date';
  options?: string[];
  required: boolean;
  guideUrl?: string;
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
  const [hasGuest, setHasGuest] = useState(false);
  const [guestFirstName, setGuestFirstName] = useState('');
  const [guestLastName, setGuestLastName] = useState('');
  const [customFieldAnswers, setCustomFieldAnswers] = useState<Record<string, any>>({});
  const [isContactModalOpen, setIsContactModalOpen] = useState(false);
  const [contactSubject, setContactSubject] = useState('');
  const [contactMessage, setContactMessage] = useState('');
  const [isSendingContact, setIsSendingContact] = useState(false);
  const [contactSuccess, setContactSuccess] = useState(false);
  const [paymentSuccess, setPaymentSuccess] = useState(false);
  const [isCancelModalOpen, setIsCancelModalOpen] = useState(false);
  const navigate = useNavigate();
  const { user } = useAuthStore();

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

  useEffect(() => {
    fetchEvent();
  }, [id]);

  const getAvailableSpots = () => {
    if (!event) return 0;
    const confirmedBookings = event.bookings?.filter((b: any) => b.status === 'confirmed' || b.paymentStatus === 'completed') || [];
    const totalParticipants = confirmedBookings.reduce((sum: number, b: any) => sum + 1 + (b.guests?.length || 0), 0);
    return event.maxParticipants - totalParticipants;
  };

  const handleRegister = () => {
    setShowConfirmation(true);
    setBookingError('');
  };

  const handleConfirmBooking = async () => {
    if (!event) return;

    if (hasGuest && (!guestFirstName || !guestLastName)) {
      setBookingError('Inserisci nome e cognome dell\'ospite');
      return;
    }

    // Custom field validation
    if (event.customFields) {
      for (const field of event.customFields) {
        if (field.required && !customFieldAnswers[field.id]) {
          setBookingError(`Il campo "${field.label}" è obbligatorio`);
          return;
        }
      }
    }

    try {
      setBooking(true);
      setBookingError('');

      const totalAmount = event.price + (hasGuest ? event.guestPrice : 0);

      // Create booking with pending payment
      const { data: newBooking } = await api.post('/bookings', {
        eventId: event.id,
        amount: totalAmount,
        paymentStatus: 'pending',
        guestFirstName: hasGuest ? guestFirstName : undefined,
        guestLastName: hasGuest ? guestLastName : undefined,
        customFieldAnswers,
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
    setPaymentSuccess(true);
    setShowPayment(false);
    fetchEvent(); // Refresh to show "ISCRITTO"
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

  const handleContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!contactSubject || !contactMessage) return;

    try {
      setIsSendingContact(true);
      // Simulate API call for now as backend doesn't have a contact endpoint yet
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      setContactSuccess(true);
      setContactSubject('');
      setContactMessage('');
      
      setTimeout(() => {
        setIsContactModalOpen(false);
        setContactSuccess(false);
      }, 3000);
    } catch (err) {
      console.error('Error sending contact request:', err);
    } finally {
      setIsSendingContact(false);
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
        <Header />
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
            {error || 'Evento non trovato'}
          </div>
          <BackButton to="/dashboard" label="Torna agli eventi" className="mt-4" />
        </div>
      </div>
    );
  }

  const availableSpots = getAvailableSpots();
  const isFullyBooked = availableSpots <= 0;
  const isPastEvent = new Date(event.dateTime) < new Date();
  
  const confirmedBooking = event.bookings?.find((b: any) => b.user?.id === user?.id && (b.status === 'confirmed' || b.paymentStatus === 'completed'));
  const pendingBooking = event.bookings?.find((b: any) => b.user?.id === user?.id && b.status === 'pending');
  
  const isConfirmed = !!confirmedBooking;
  const isPending = !!pendingBooking;

  const handleContinuePayment = () => {
    if (pendingBooking) {
      setCurrentBookingId(pendingBooking.id);
      setShowPayment(true);
    }
  };

  const handleCancelPending = async () => {
    if (!pendingBooking) return;
    
    try {
      setBooking(true);
      await api.post(`/bookings/${pendingBooking.id}/cancel`);
      setIsCancelModalOpen(false);
      await fetchEvent();
    } catch (err: any) {
      setBookingError(err.response?.data?.message || 'Errore durante l\'annullamento');
    } finally {
      setBooking(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />

      {/* Main Content */}
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <BackButton to="/dashboard" label="Torna agli eventi" className="mb-6" />

        {paymentSuccess && (
          <div className="bg-green-100 border-2 border-green-200 rounded-xl p-8 mb-8 text-center shadow-md animate-in fade-in zoom-in duration-300">
            <div className="w-16 h-16 bg-green-500 text-white rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <h2 className="text-2xl font-bold text-green-900 mb-2">Grazie! Pagamento completato</h2>
            <p className="text-green-700 mb-6">
              La tua iscrizione a <strong>{event.title}</strong> è stata confermata. 
              Riceverai a breve una mail con la ricevuta e l'invito per il calendario.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Button onClick={() => setPaymentSuccess(false)} variant="primary">
                Visualizza Dettagli Evento
              </Button>
              <Button onClick={() => navigate('/bookings')} variant="outline">
                Vai alle mie iscrizioni
              </Button>
            </div>
          </div>
        )}

        <div className="bg-white rounded-xl shadow-lg overflow-hidden">
          {/* Event Image */}
          <div className="relative h-64 sm:h-96 w-full bg-gray-100">
            <img
              src={getEventImage(event.category.name, event.imageUrl, event.title, event.category.imageUrl)}
              alt={event.title}
              className="w-full h-full object-cover grayscale"
              referrerPolicy="no-referrer"
              onError={(e) => {
                const target = e.target as HTMLImageElement;
                target.onerror = null;
                target.src = 'https://images.unsplash.com/photo-1541252260730-0412e8fe550d?auto=format&fit=crop&q=80&w=800';
              }}
            />
            {/* Gradient Overlay */}
            <div className="absolute inset-0 bg-sport-gradient opacity-50 mix-blend-multiply"></div>
          </div>

          {/* Event Details */}
          <div className="p-6 sm:p-8">
            <div className="flex flex-wrap items-start justify-between gap-4 mb-6">
              <div className="flex-1">
                <div className="inline-block bg-sport-gradient text-white text-sm font-semibold px-4 py-2 rounded-full mb-3">
                  {event.category.name}
                </div>
                <h1 className="text-3xl sm:text-4xl font-bold text-sport-navy mb-2">{event.title}</h1>
              </div>
              {isConfirmed ? (
                <span className="bg-green-100 text-green-800 text-sm font-bold px-4 py-2 rounded-lg">
                  ISCRITTO
                </span>
              ) : isPending ? (
                <span className="bg-yellow-100 text-yellow-800 text-sm font-bold px-4 py-2 rounded-lg">
                  DA PAGARE
                </span>
              ) : isFullyBooked ? (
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
                <div className="bg-sport-teal/10 p-2 rounded-lg">
                  <Building2 className="w-6 h-6 text-sport-teal" />
                </div>
                <div>
                  <p className="font-semibold text-sport-navy">Siti di riferimento</p>
                  <p className="text-gray-600">
                    {event.sites && event.sites.length > 0 
                      ? event.sites.map(s => s.name).join(', ') 
                      : 'Disponibile per tutti i siti'}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="bg-sport-teal/10 p-2 rounded-lg">
                  <Calendar className="w-6 h-6 text-sport-teal" />
                </div>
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
                <div className="bg-sport-teal/10 p-2 rounded-lg">
                  <MapPin className="w-6 h-6 text-sport-teal" />
                </div>
                <div>
                  <p className="font-semibold text-sport-navy">Luogo</p>
                  <p className="text-gray-600">{event.location}</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="bg-sport-teal/10 p-2 rounded-lg">
                  <Users className="w-6 h-6 text-sport-teal" />
                </div>
                <div>
                  <p className="font-semibold text-sport-navy">Partecipanti Confermati</p>
                  <p className="text-gray-600">
                    {event.bookings?.filter((b: any) => b.status === 'confirmed' || b.paymentStatus === 'completed').reduce((sum: number, b: any) => sum + 1 + (b.guests?.length || 0), 0) || 0} / {event.maxParticipants}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="bg-sport-teal/10 p-2 rounded-lg">
                  <Euro className="w-6 h-6 text-sport-teal" />
                </div>
                <div>
                  <p className="font-semibold text-sport-navy">Costo</p>
                  <p className="text-sport-teal text-3xl font-bold">€{event.price}</p>
                  {event.guestPrice !== event.price && (
                    <p className="text-gray-500 text-sm mt-1">Ospite: €{event.guestPrice}</p>
                  )}
                </div>
              </div>
            </div>

            {/* Politica di cancellazione */}
            <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 mb-8">
              <p className="text-gray-700 text-sm flex items-center gap-2">
                <span className="font-semibold text-sport-navy">Politica di cancellazione:</span>
                {event.cancellationDeadlineDays > 0 
                  ? `Puoi cancellare la prenotazione fino a ${event.cancellationDeadlineDays} giorni prima dell'inizio dell'evento.`
                  : "Puoi cancellare la prenotazione fino all'inizio dell'evento."}
              </p>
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
                  <p><strong>Costo:</strong> €{event.price + (hasGuest ? event.guestPrice : 0)} {hasGuest ? `(Persona: €${event.price} + Ospite: €${event.guestPrice})` : '(1 persona)'}</p>
                  <p><strong>Data:</strong> {new Date(event.dateTime).toLocaleDateString('it-IT', {
                    weekday: 'long',
                    day: 'numeric',
                    month: 'long',
                    year: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit',
                  })}</p>
                </div>

                <div className="mb-4 bg-white p-4 rounded-lg border border-blue-100">
                  <label className="flex items-center gap-2 cursor-pointer text-blue-900 font-semibold">
                    <input
                      type="checkbox"
                      checked={hasGuest}
                      onChange={(e) => setHasGuest(e.target.checked)}
                      className="w-4 h-4 text-sport-teal rounded"
                    />
                    Invita una persona in più (+ €{event.price})
                  </label>
                  
                  {hasGuest && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-3">
                      <div>
                        <label className="block text-xs font-semibold text-gray-600 mb-1 uppercase">Nome Ospite</label>
                        <input
                          type="text"
                          value={guestFirstName}
                          onChange={(e) => setGuestFirstName(e.target.value)}
                          placeholder="Nome"
                          className="w-full px-3 py-2 border rounded-md text-sm focus:ring-1 focus:ring-sport-teal outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-gray-600 mb-1 uppercase">Cognome Ospite</label>
                        <input
                          type="text"
                          value={guestLastName}
                          onChange={(e) => setGuestLastName(e.target.value)}
                          placeholder="Cognome"
                          className="w-full px-3 py-2 border rounded-md text-sm focus:ring-1 focus:ring-sport-teal outline-none"
                        />
                      </div>
                    </div>
                  )}
                </div>

                {/* Custom Fields */}
                {event.customFields && event.customFields.length > 0 && (
                  <div className="space-y-4 mb-6 border-t border-gray-100 pt-4">
                    <h4 className="font-bold text-gray-900">Informazioni Aggiuntive</h4>
                    {event.customFields.map((field) => (
                      <div key={field.id}>
                        <div className="flex justify-between items-center mb-1">
                          <label className="block text-xs font-semibold text-gray-600 uppercase">
                            {field.label} {field.required && <span className="text-red-500">*</span>}
                          </label>
                          {field.guideUrl && (
                            <a
                              href={`${import.meta.env.VITE_API_URL || 'http://localhost:3000'}${field.guideUrl}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-xs text-sport-teal font-medium hover:underline flex items-center gap-1"
                            >
                              <HelpCircle size={12} /> Guida {field.label}
                            </a>
                          )}
                        </div>
                        
                        {field.type === 'select' ? (
                          <select
                            value={customFieldAnswers[field.id] || ''}
                            onChange={(e) => setCustomFieldAnswers({ ...customFieldAnswers, [field.id]: e.target.value })}
                            className="w-full px-3 py-2 border rounded-md text-sm focus:ring-1 focus:ring-sport-teal outline-none bg-white"
                          >
                            <option value="">Seleziona...</option>
                            {field.options?.map((opt) => (
                              <option key={opt} value={opt}>{opt}</option>
                            ))}
                          </select>
                        ) : field.type === 'number' ? (
                          <input
                            type="number"
                            value={customFieldAnswers[field.id] || ''}
                            onChange={(e) => setCustomFieldAnswers({ ...customFieldAnswers, [field.id]: e.target.value })}
                            className="w-full px-3 py-2 border rounded-md text-sm focus:ring-1 focus:ring-sport-teal outline-none"
                          />
                        ) : field.type === 'date' ? (
                          <input
                            type="date"
                            value={customFieldAnswers[field.id] || ''}
                            onChange={(e) => setCustomFieldAnswers({ ...customFieldAnswers, [field.id]: e.target.value })}
                            className="w-full px-3 py-2 border rounded-md text-sm focus:ring-1 focus:ring-sport-teal outline-none"
                          />
                        ) : (
                          <input
                            type="text"
                            value={customFieldAnswers[field.id] || ''}
                            onChange={(e) => setCustomFieldAnswers({ ...customFieldAnswers, [field.id]: e.target.value })}
                            className="w-full px-3 py-2 border rounded-md text-sm focus:ring-1 focus:ring-sport-teal outline-none"
                          />
                        )}
                      </div>
                    ))}
                  </div>
                )}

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
                  amount={event.price * (hasGuest ? 2 : 1)}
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

            {/* Action Buttons */}
            {!showConfirmation && !showPayment && !paymentSuccess && (
              <div className="flex flex-col gap-3 mb-6">
                {isConfirmed && (
                  <button
                    onClick={handleDownloadCalendar}
                    className="w-full py-3 rounded-lg font-semibold text-base bg-white border-2 border-sport-teal text-sport-teal hover:bg-sport-teal hover:text-white transition-all flex items-center justify-center gap-2"
                  >
                    <Calendar className="w-5 h-5" />
                    Aggiungi al Calendario
                  </button>
                )}

                <button
                  onClick={() => setIsContactModalOpen(true)}
                  className="w-full py-3 rounded-lg font-semibold text-base bg-white border-2 border-sport-navy text-sport-navy hover:bg-sport-navy hover:text-white transition-all flex items-center justify-center gap-2"
                >
                  <MessageCircle className="w-5 h-5" />
                  Chiedi informazioni
                </button>
              </div>
            )}

            {/* Registration Button */}
            {!showConfirmation && !showPayment && (
              <div className="space-y-3">
                <button
                  onClick={isPending ? handleContinuePayment : handleRegister}
                  disabled={(isFullyBooked || isPastEvent || isConfirmed) && !isPending}
                  className={`w-full py-4 rounded-lg font-bold text-lg transition-opacity ${
                    (isFullyBooked || isPastEvent || isConfirmed) && !isPending
                      ? 'bg-gray-400 text-gray-200 cursor-not-allowed'
                      : 'bg-sport-gradient text-white hover:opacity-90'
                  }`}
                >
                  {isPastEvent 
                    ? 'Evento Terminato' 
                    : isConfirmed 
                      ? 'Sei già iscritto' 
                      : isPending 
                        ? 'Completa il pagamento' 
                        : isFullyBooked 
                          ? 'Evento Completo' 
                          : 'Iscriviti Ora'}
                </button>
                
                {isPending && !isPastEvent && (
                  <button
                    onClick={() => setIsCancelModalOpen(true)}
                    disabled={booking}
                    className="w-full py-2 text-sm font-semibold text-red-600 hover:text-red-800 transition-colors flex items-center justify-center gap-1"
                  >
                    Annulla per modificare i dati o gli ospiti
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      </main>

      {/* Contact Modal */}
      <Modal
        isOpen={isContactModalOpen}
        onClose={() => setIsContactModalOpen(false)}
        title="Chiedi informazioni"
      >
        {contactSuccess ? (
          <div className="text-center py-8">
            <div className="bg-green-100 text-green-700 p-4 rounded-lg mb-4">
              Messaggio inviato con successo! Ti risponderemo il prima possibile.
            </div>
          </div>
        ) : (
          <form onSubmit={handleContactSubmit} className="space-y-4">
            <p className="text-gray-600 text-sm mb-4">
              Invia un messaggio agli organizzatori per chiedere chiarimenti su <strong>{event.title}</strong>.
            </p>
            
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">Oggetto</label>
              <input
                type="text"
                value={contactSubject}
                onChange={(e) => setContactSubject(e.target.value)}
                placeholder="E.g. Informazioni sul punto di ritrovo"
                className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-sport-teal outline-none"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">Messaggio</label>
              <textarea
                value={contactMessage}
                onChange={(e) => setContactMessage(e.target.value)}
                placeholder="Scrivi qui la tua domanda..."
                rows={4}
                className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-sport-teal outline-none resize-none"
                required
              ></textarea>
            </div>

            <div className="flex gap-3 pt-2">
              <Button
                type="submit"
                isLoading={isSendingContact}
                fullWidth
              >
                Invia Messaggio
              </Button>
            </div>
          </form>
        )}
      </Modal>

      {/* Cancel Attempt Modal */}
      <Modal
        isOpen={isCancelModalOpen}
        onClose={() => setIsCancelModalOpen(false)}
        title="Annulla iscrizione non completata"
      >
        <div className="space-y-4">
          <p className="text-gray-600">
            Sei sicuro di voler annullare questo tentativo di iscrizione? Dovrai inserire nuovamente i dati se deciderai di iscriverti più tardi.
          </p>
          
          {bookingError && (
            <div className="bg-red-100 border border-red-300 text-red-700 px-3 py-2 rounded text-sm">
              {bookingError}
            </div>
          )}

          <div className="flex gap-3 pt-2">
            <Button
              variant="danger"
              onClick={handleCancelPending}
              isLoading={booking}
              fullWidth
            >
              Sì, Annulla
            </Button>
            <Button
              variant="outline"
              onClick={() => setIsCancelModalOpen(false)}
              disabled={booking}
              fullWidth
            >
              No, Mantieni
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};
