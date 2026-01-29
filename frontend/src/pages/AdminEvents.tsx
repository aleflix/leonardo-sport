import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';
import { useAuthStore } from '../store/authStore';

interface Category {
  id: number;
  name: string;
}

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
  category: Category;
  bookings?: any[];
}

export const AdminEvents = () => {
  const [events, setEvents] = useState<Event[]>([]);
  const [filteredEvents, setFilteredEvents] = useState<Event[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showParticipantsModal, setShowParticipantsModal] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState<Event | null>(null);
  const [participants, setParticipants] = useState<any[]>([]);
  const [actionLoading, setActionLoading] = useState(false);
  const [actionError, setActionError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const navigate = useNavigate();
  const { logout, user: currentUser } = useAuthStore();

  // Form state
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    dateTime: '',
    location: '',
    price: 0,
    maxParticipants: 0,
    imageUrl: '',
    categoryId: 0,
    status: 'open',
  });

  useEffect(() => {
    if (currentUser && currentUser.role !== 'admin') {
      navigate('/dashboard');
      return;
    }
    fetchEvents();
    fetchCategories();
  }, [currentUser, navigate]);

  useEffect(() => {
    let filtered = events;

    if (searchTerm) {
      filtered = filtered.filter(
        (e) =>
          e.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
          e.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
          e.location.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (statusFilter !== 'all') {
      filtered = filtered.filter((e) => e.status === statusFilter);
    }

    setFilteredEvents(filtered);
  }, [searchTerm, statusFilter, events]);

  const fetchEvents = async () => {
    try {
      const { data } = await api.get('/events');
      setEvents(data);
      setFilteredEvents(data);
    } catch (err: any) {
      setError('Errore nel caricamento degli eventi');
    } finally {
      setLoading(false);
    }
  };

  const fetchCategories = async () => {
    try {
      const { data } = await api.get('/categories');
      setCategories(data);
    } catch (err: any) {
      console.error('Failed to fetch categories:', err);
    }
  };

  const handleCreateEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    setActionLoading(true);
    setActionError('');

    try {
      await api.post('/events', formData);
      await fetchEvents();
      setSuccessMessage('Evento creato con successo');
      setTimeout(() => setSuccessMessage(''), 3000);
      setShowCreateModal(false);
      resetForm();
    } catch (err: any) {
      setActionError(err.response?.data?.message || 'Errore nella creazione dell\'evento');
    } finally {
      setActionLoading(false);
    }
  };

  const handleUpdateEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedEvent) return;

    setActionLoading(true);
    setActionError('');

    try {
      await api.patch(`/events/${selectedEvent.id}`, formData);
      await fetchEvents();
      setSuccessMessage('Evento aggiornato con successo');
      setTimeout(() => setSuccessMessage(''), 3000);
      setShowEditModal(false);
      setSelectedEvent(null);
      resetForm();
    } catch (err: any) {
      setActionError(err.response?.data?.message || 'Errore nell\'aggiornamento dell\'evento');
    } finally {
      setActionLoading(false);
    }
  };

  const handleCloseEvent = async (eventId: string) => {
    if (!confirm('Sei sicuro di voler chiudere questo evento?')) return;

    setActionLoading(true);
    setActionError('');

    try {
      await api.post(`/events/${eventId}/close`);
      await fetchEvents();
      setSuccessMessage('Evento chiuso con successo');
      setTimeout(() => setSuccessMessage(''), 3000);
    } catch (err: any) {
      setActionError('Errore nella chiusura dell\'evento');
    } finally {
      setActionLoading(false);
    }
  };

  const handleDeleteEvent = async (eventId: string) => {
    if (!confirm('Sei sicuro di voler eliminare questo evento? Questa azione è irreversibile.')) return;

    setActionLoading(true);
    setActionError('');

    try {
      await api.delete(`/events/${eventId}`);
      await fetchEvents();
      setSuccessMessage('Evento eliminato con successo');
      setTimeout(() => setSuccessMessage(''), 3000);
    } catch (err: any) {
      setActionError('Errore nell\'eliminazione dell\'evento');
    } finally {
      setActionLoading(false);
    }
  };

  const handleViewParticipants = async (eventId: string) => {
    setActionLoading(true);
    try {
      const { data } = await api.get(`/events/${eventId}/participants`);
      setParticipants(data.participants);
      setSelectedEvent(events.find((e) => e.id === eventId) || null);
      setShowParticipantsModal(true);
    } catch (err: any) {
      setError('Errore nel caricamento dei partecipanti');
    } finally {
      setActionLoading(false);
    }
  };

  const openEditModal = (event: Event) => {
    setSelectedEvent(event);
    setFormData({
      title: event.title,
      description: event.description,
      dateTime: event.dateTime.substring(0, 16), // Format for datetime-local input
      location: event.location,
      price: event.price,
      maxParticipants: event.maxParticipants,
      imageUrl: event.imageUrl || '',
      categoryId: event.category.id,
      status: event.status,
    });
    setShowEditModal(true);
  };

  const resetForm = () => {
    setFormData({
      title: '',
      description: '',
      dateTime: '',
      location: '',
      price: 0,
      maxParticipants: 0,
      imageUrl: '',
      categoryId: categories[0]?.id || 0,
      status: 'open',
    });
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const getStatusBadgeColor = (status: string) => {
    switch (status) {
      case 'open':
        return 'bg-green-100 text-green-800';
      case 'closed':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'open':
        return 'Aperto';
      case 'closed':
        return 'Chiuso';
      default:
        return status;
    }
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
              <button onClick={() => navigate('/admin')} className="hover:opacity-80 transition-opacity text-sm sm:text-base">
                Dashboard
              </button>
              <button onClick={() => navigate('/admin/users')} className="hover:opacity-80 transition-opacity text-sm sm:text-base">
                Utenti
              </button>
              <button onClick={() => navigate('/admin/events')} className="hover:opacity-80 transition-opacity text-sm sm:text-base font-semibold">
                Eventi
              </button>
              <button onClick={() => navigate('/admin/categories')} className="hover:opacity-80 transition-opacity text-sm sm:text-base">
                Categorie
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
        <div className="mb-8 flex justify-between items-center">
          <div>
            <h2 className="text-3xl font-bold text-sport-navy mb-2">Gestione Eventi</h2>
            <p className="text-gray-600">Crea e gestisci gli eventi sportivi</p>
          </div>
          <button
            onClick={() => {
              resetForm();
              setShowCreateModal(true);
            }}
            className="bg-sport-gradient text-white px-6 py-3 rounded-lg font-semibold hover:opacity-90 transition-opacity"
          >
            + Crea Evento
          </button>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6">
            {error}
          </div>
        )}

        {successMessage && (
          <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg mb-6">
            {successMessage}
          </div>
        )}

        {/* Search and Filter */}
        <div className="bg-white p-6 rounded-xl shadow-md mb-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Cerca Evento</label>
              <input
                type="text"
                placeholder="Titolo, descrizione o luogo..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-sport-teal"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Filtra per Stato</label>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-sport-teal"
              >
                <option value="all">Tutti gli stati</option>
                <option value="open">Aperto</option>
                <option value="closed">Chiuso</option>
              </select>
            </div>
          </div>

          <div className="mt-4 text-sm text-gray-600">
            Mostrando {filteredEvents.length} di {events.length} eventi
          </div>
        </div>

        {/* Events Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredEvents.map((event) => {
            return (
              <div key={event.id} className="bg-white rounded-xl shadow-md overflow-hidden hover:shadow-lg transition-shadow">
                {event.imageUrl ? (
                  <img src={event.imageUrl} alt={event.title} className="w-full h-48 object-cover" />
                ) : (
                  <div className="w-full h-48 bg-sport-gradient flex items-center justify-center">
                    <span className="text-white text-4xl">🏃</span>
                  </div>
                )}
                <div className="p-6">
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="text-xl font-bold text-sport-navy">{event.title}</h3>
                    <span className={`px-2 py-1 text-xs font-semibold rounded-full ${getStatusBadgeColor(event.status)}`}>
                      {getStatusLabel(event.status)}
                    </span>
                  </div>
                  <p className="text-sm text-gray-600 mb-3 line-clamp-2">{event.description}</p>
                  <div className="space-y-2 mb-4 text-sm text-gray-600">
                    <div className="flex items-center gap-2">
                      <span>📅</span>
                      <span>{new Date(event.dateTime).toLocaleDateString('it-IT')}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span>📍</span>
                      <span>{event.location}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span>👥</span>
                      <span>
                        {event.bookings?.length || 0} / {event.maxParticipants} partecipanti
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span>💰</span>
                      <span className="font-bold text-sport-teal">€{event.price}</span>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleViewParticipants(event.id)}
                      className="flex-1 bg-blue-100 text-blue-800 px-3 py-2 rounded-lg text-sm font-semibold hover:bg-blue-200 transition-colors"
                      disabled={actionLoading}
                    >
                      Partecipanti
                    </button>
                    <button
                      onClick={() => openEditModal(event)}
                      className="flex-1 bg-sport-teal/10 text-sport-teal px-3 py-2 rounded-lg text-sm font-semibold hover:bg-sport-teal/20 transition-colors"
                      disabled={actionLoading}
                    >
                      Modifica
                    </button>
                  </div>
                  <div className="flex gap-2 mt-2">
                    {event.status === 'open' && (
                      <button
                        onClick={() => handleCloseEvent(event.id)}
                        className="flex-1 bg-yellow-100 text-yellow-800 px-3 py-2 rounded-lg text-sm font-semibold hover:bg-yellow-200 transition-colors"
                        disabled={actionLoading}
                      >
                        Chiudi
                      </button>
                    )}
                    <button
                      onClick={() => handleDeleteEvent(event.id)}
                      className="flex-1 bg-red-100 text-red-800 px-3 py-2 rounded-lg text-sm font-semibold hover:bg-red-200 transition-colors"
                      disabled={actionLoading}
                    >
                      Elimina
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {filteredEvents.length === 0 && (
          <div className="text-center py-12 text-gray-500">
            Nessun evento trovato
          </div>
        )}
      </main>

      {/* Create/Edit Event Modal */}
      {(showCreateModal || showEditModal) && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50 overflow-y-auto" onClick={() => {
          setShowCreateModal(false);
          setShowEditModal(false);
          setActionError('');
        }}>
          <div className="bg-white rounded-xl max-w-2xl w-full my-8" onClick={(e) => e.stopPropagation()}>
            <div className="p-6">
              <h3 className="text-2xl font-bold text-sport-navy mb-6">
                {showCreateModal ? 'Crea Nuovo Evento' : 'Modifica Evento'}
              </h3>

              {actionError && (
                <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-4">
                  {actionError}
                </div>
              )}

              <form onSubmit={showCreateModal ? handleCreateEvent : handleUpdateEvent} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Titolo *</label>
                  <input
                    type="text"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    required
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-sport-teal"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Descrizione *</label>
                  <textarea
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    required
                    rows={3}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-sport-teal"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Data e Ora *</label>
                    <input
                      type="datetime-local"
                      value={formData.dateTime}
                      onChange={(e) => setFormData({ ...formData, dateTime: e.target.value })}
                      required
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-sport-teal"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Categoria *</label>
                    <select
                      value={formData.categoryId}
                      onChange={(e) => setFormData({ ...formData, categoryId: parseInt(e.target.value) })}
                      required
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-sport-teal"
                    >
                      <option value="">Seleziona...</option>
                      {categories.map((cat) => (
                        <option key={cat.id} value={cat.id}>
                          {cat.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Luogo *</label>
                  <input
                    type="text"
                    value={formData.location}
                    onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                    required
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-sport-teal"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Prezzo (€) *</label>
                    <input
                      type="number"
                      value={formData.price}
                      onChange={(e) => setFormData({ ...formData, price: parseFloat(e.target.value) })}
                      required
                      min="0"
                      step="0.01"
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-sport-teal"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Max Partecipanti *</label>
                    <input
                      type="number"
                      value={formData.maxParticipants}
                      onChange={(e) => setFormData({ ...formData, maxParticipants: parseInt(e.target.value) })}
                      required
                      min="1"
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-sport-teal"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">URL Immagine</label>
                  <input
                    type="url"
                    value={formData.imageUrl}
                    onChange={(e) => setFormData({ ...formData, imageUrl: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-sport-teal"
                  />
                </div>

                <div className="flex gap-3 mt-6">
                  <button
                    type="submit"
                    disabled={actionLoading}
                    className="flex-1 bg-sport-gradient text-white py-3 rounded-lg font-semibold hover:opacity-90 transition-opacity disabled:opacity-50"
                  >
                    {actionLoading ? 'Elaborazione...' : showCreateModal ? 'Crea Evento' : 'Salva Modifiche'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowCreateModal(false);
                      setShowEditModal(false);
                      setActionError('');
                    }}
                    disabled={actionLoading}
                    className="flex-1 bg-gray-200 text-gray-800 py-3 rounded-lg font-semibold hover:bg-gray-300 transition-colors"
                  >
                    Annulla
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Participants Modal */}
      {showParticipantsModal && selectedEvent && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50" onClick={() => setShowParticipantsModal(false)}>
          <div className="bg-white rounded-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <div className="p-6">
              <div className="flex justify-between items-start mb-6">
                <div>
                  <h3 className="text-2xl font-bold text-sport-navy">Partecipanti</h3>
                  <p className="text-gray-600">{selectedEvent.title}</p>
                  <p className="text-sm text-gray-500 mt-1">
                    {participants.length} / {selectedEvent.maxParticipants} iscritti
                  </p>
                </div>
                <button
                  onClick={() => setShowParticipantsModal(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              {participants.length === 0 ? (
                <div className="text-center py-12 text-gray-500">
                  Nessun partecipante registrato
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-gray-50 border-b border-gray-200">
                      <tr>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                          Partecipante
                        </th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                          Stato
                        </th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                          Pagamento
                        </th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                          Importo
                        </th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                          Data Iscrizione
                        </th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {participants.map((p) => (
                        <tr key={p.bookingId}>
                          <td className="px-4 py-3">
                            <div>
                              <div className="font-medium text-gray-900">
                                {p.firstName} {p.lastName}
                              </div>
                              <div className="text-sm text-gray-500">{p.email}</div>
                            </div>
                          </td>
                          <td className="px-4 py-3">
                            <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                              p.status === 'confirmed' ? 'bg-green-100 text-green-800' :
                              p.status === 'cancelled' ? 'bg-red-100 text-red-800' :
                              'bg-yellow-100 text-yellow-800'
                            }`}>
                              {p.status}
                            </span>
                          </td>
                          <td className="px-4 py-3">
                            <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                              p.paymentStatus === 'completed' ? 'bg-green-100 text-green-800' :
                              p.paymentStatus === 'refunded' ? 'bg-purple-100 text-purple-800' :
                              'bg-yellow-100 text-yellow-800'
                            }`}>
                              {p.paymentStatus}
                            </span>
                          </td>
                          <td className="px-4 py-3 text-gray-900">
                            €{p.amount}
                          </td>
                          <td className="px-4 py-3 text-sm text-gray-500">
                            {new Date(p.createdAt).toLocaleDateString('it-IT')}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              <div className="mt-6 flex justify-end">
                <button
                  onClick={() => setShowParticipantsModal(false)}
                  className="px-4 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300 transition-colors"
                >
                  Chiudi
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
