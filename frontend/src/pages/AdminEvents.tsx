import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';
import { useAuthStore } from '../store/authStore';
import { getEventImage } from '../api/imageUtils';
import { Header } from '../components/Header';
import { Button } from '../components/Button';
import { Badge } from '../components/Badge';
import { Loading } from '../components/Loading';
import { Card } from '../components/Card';
import { Image as ImageIcon, Plus, Trash2, HelpCircle, FileText } from 'lucide-react';

interface Category {
  id: number;
  name: string;
  imageUrl?: string | null;
}

interface Site {
  id: number;
  name: string;
  location: string;
}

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
  category: Category;
  sites: Site[];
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

export const AdminEvents = () => {
  const [events, setEvents] = useState<Event[]>([]);
  const [filteredEvents, setFilteredEvents] = useState<Event[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [allSites, setAllSites] = useState<Site[]>([]);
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
  const { user: currentUser } = useAuthStore();

  // Form state
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    dateTime: '',
    location: '',
    price: 0,
    guestPrice: 0,
    maxParticipants: 0,
    cancellationDeadlineDays: 0,
    imageUrl: '',
    categoryId: 0,
    siteIds: [] as number[],
    status: 'open',
    customFields: [] as CustomField[],
  });

  useEffect(() => {
    if (currentUser && currentUser.role !== 'admin') {
      navigate('/dashboard');
      return;
    }
    fetchEvents();
    fetchCategories();
    fetchSites();
  }, [currentUser, navigate]);

  const fetchSites = async () => {
    try {
      const { data } = await api.get('/sites');
      setAllSites(data);
    } catch (err: any) {
      console.error('Errore nel caricamento dei siti');
    }
  };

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
      guestPrice: event.guestPrice || 0,
      maxParticipants: event.maxParticipants,
      cancellationDeadlineDays: event.cancellationDeadlineDays || 0,
      imageUrl: event.imageUrl || '',
      categoryId: event.category.id,
      siteIds: event.sites?.map(s => s.id) || [],
      status: event.status,
      customFields: event.customFields || [],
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
      guestPrice: 0,
      maxParticipants: 0,
      cancellationDeadlineDays: 0,
      imageUrl: '',
      categoryId: categories.length > 0 ? (formData.categoryId || categories[0].id) : 0,
      siteIds: [],
      status: 'open',
      customFields: [],
    });
  };

  const getStatusBadgeColor = (status: string): any => {
    switch (status) {
      case 'open':
        return 'green';
      case 'closed':
        return 'red';
      default:
        return 'gray';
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

  const addCustomField = () => {
    const newField: CustomField = {
      id: Math.random().toString(36).substr(2, 9),
      label: '',
      type: 'text',
      required: true,
    };
    setFormData({ ...formData, customFields: [...formData.customFields, newField] });
  };

  const removeCustomField = (id: string) => {
    setFormData({
      ...formData,
      customFields: formData.customFields.filter((f) => f.id !== id),
    });
  };

  const updateCustomField = (id: string, updates: Partial<CustomField>) => {
    setFormData({
      ...formData,
      customFields: formData.customFields.map((f) =>
        f.id === id ? { ...f, ...updates } : f
      ),
    });
  };

  const handleFileUpload = async (fieldId: string, file: File) => {
    const uploadFormData = new FormData();
    uploadFormData.append('file', file);

    try {
      const { data } = await api.post('/uploads', uploadFormData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      updateCustomField(fieldId, { guideUrl: data.url });
    } catch (err) {
      console.error('File upload failed:', err);
      alert('Caricamento file fallito');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col">
        <Header />
        <Loading fullPage />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
<Header />

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8 flex justify-between items-center">
          <div>
            <h2 className="text-3xl font-bold text-sport-navy mb-2">Gestione Eventi</h2>
            <p className="text-gray-600">Crea e gestisci gli eventi sportivi</p>
          </div>
          <Button
            onClick={() => {
              resetForm();
              setShowCreateModal(true);
            }}
          >
            + Crea Evento
          </Button>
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
                className="w-full h-[42px] px-4 pr-10 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-sport-teal appearance-none bg-[url('data:image/svg+xml;charset=utf-8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20fill%3D%22none%22%20viewBox%3D%220%200%2024%2024%22%20stroke%3D%22%236B7280%22%3E%3Cpath%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%20stroke-width%3D%222%22%20d%3D%22m19%209-7%207-7-7%22%2F%3E%3C%2Fsvg%3E')] bg-[length:1.25rem_1.25rem] bg-no-repeat bg-[right_10px_center]"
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
                <div className="relative h-48 w-full bg-gray-100">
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
                <div className="p-6">
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="text-xl font-bold text-sport-navy">{event.title}</h3>
                    <Badge color={getStatusBadgeColor(event.status)}>
                      {getStatusLabel(event.status)}
                    </Badge>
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
                        {event.bookings?.filter((b: any) => b.status !== 'cancelled').reduce((sum: number, b: any) => sum + 1 + (b.guests?.length || 0), 0) || 0} / {event.maxParticipants} partecipanti
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span>💰</span>
                      <span className="font-bold text-sport-teal">€{event.price}</span>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      onClick={() => handleViewParticipants(event.id)}
                      variant="outline"
                      size="sm"
                      fullWidth
                      disabled={actionLoading}
                    >
                      Partecipanti
                    </Button>
                    <Button
                      onClick={() => openEditModal(event)}
                      variant="ghost"
                      size="sm"
                      fullWidth
                      disabled={actionLoading}
                    >
                      Modifica
                    </Button>
                  </div>
                  <div className="flex gap-2 mt-2">
                    {event.status === 'open' && (
                      <Button
                        onClick={() => handleCloseEvent(event.id)}
                        variant="secondary"
                                                size="sm"
                        fullWidth
                        disabled={actionLoading}
                      >
                        Chiudi
                      </Button>
                    )}
                    <Button
                      onClick={() => handleDeleteEvent(event.id)}
                      variant="danger"
                      size="sm"
                      fullWidth
                      disabled={actionLoading}
                    >
                      Elimina
                    </Button>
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
          <div className="bg-white rounded-xl max-w-2xl w-full my-8 max-h-[90vh] overflow-y-auto scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-transparent" onClick={(e) => e.stopPropagation()}>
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
                    className="w-full h-[42px] px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-sport-teal"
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
                      className="w-full h-[42px] px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-sport-teal"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Categoria *</label>
                    <select
                      value={formData.categoryId}
                      onChange={(e) => setFormData({ ...formData, categoryId: parseInt(e.target.value) })}
                      required
                      className="w-full h-[42px] px-4 pr-10 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-sport-teal appearance-none bg-[url('data:image/svg+xml;charset=utf-8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20fill%3D%22none%22%20viewBox%3D%220%200%2024%2024%22%20stroke%3D%22%236B7280%22%3E%3Cpath%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%20stroke-width%3D%222%22%20d%3D%22m19%209-7%207-7-7%22%2F%3E%3C%2Fsvg%3E')] bg-[length:1.25rem_1.25rem] bg-no-repeat bg-[right_10px_center]"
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
                  <label className="block text-sm font-medium text-gray-700 mb-2">Siti Leonardo * (Seleziona almeno uno)</label>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 p-3 border border-gray-300 rounded-lg bg-gray-50">
                    {allSites.map((site) => (
                      <label key={site.id} className="flex items-center gap-2 cursor-pointer hover:bg-white p-1 rounded transition-colors">
                        <input
                          type="checkbox"
                          checked={formData.siteIds.includes(site.id)}
                          onChange={(e) => {
                            const newSiteIds = e.target.checked
                              ? [...formData.siteIds, site.id]
                              : formData.siteIds.filter(id => id !== site.id);
                            setFormData({ ...formData, siteIds: newSiteIds });
                          }}
                          className="w-4 h-4 rounded border-gray-300 text-sport-teal focus:ring-sport-teal"
                        />
                        <span className="text-sm text-gray-700">{site.name}</span>
                      </label>
                    ))}
                    {allSites.length === 0 && (
                      <p className="text-sm text-gray-400 col-span-3">Nessun sito disponibile</p>
                    )}
                  </div>
                  {formData.siteIds.length === 0 && (
                    <p className="text-[10px] text-red-500 mt-1">Devi selezionare almeno un sito</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Luogo *</label>
                  <input
                    type="text"
                    value={formData.location}
                    onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                    required
                    className="w-full h-[42px] px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-sport-teal"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Prezzo (€) *</label>
                    <input
                      type="number"
                      value={formData.price}
                      onChange={(e) => {
                        const val = parseFloat(e.target.value);
                        setFormData({ 
                          ...formData, 
                          price: val,
                          // If guestPrice was the same as the old price, update it too
                          guestPrice: formData.guestPrice === formData.price ? val : formData.guestPrice
                        });
                      }}
                      required
                      min="0"
                      step="0.01"
                      className="w-full h-[42px] px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-sport-teal"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Prezzo Ospite (€) *</label>
                    <input
                      type="number"
                      value={formData.guestPrice}
                      onChange={(e) => setFormData({ ...formData, guestPrice: parseFloat(e.target.value) })}
                      required
                      min="0"
                      step="0.01"
                      className="w-full h-[42px] px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-sport-teal"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Max Partecipanti *</label>
                    <input
                      type="number"
                      value={formData.maxParticipants}
                      onChange={(e) => setFormData({ ...formData, maxParticipants: parseInt(e.target.value) })}
                      required
                      min="1"
                      className="w-full h-[42px] px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-sport-teal"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Termine Cancellazione (Giorni prima) *</label>
                    <input
                      type="number"
                      value={formData.cancellationDeadlineDays}
                      onChange={(e) => setFormData({ ...formData, cancellationDeadlineDays: parseInt(e.target.value) })}
                      required
                      min="0"
                      className="w-full h-[42px] px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-sport-teal"
                    />
                    <p className="mt-1 text-[10px] text-gray-500">
                      Giorni minimi per annullamento.
                    </p>
                  </div>
                </div>

                {/* Custom Fields Section */}
                <div className="border-t border-b border-gray-100 py-4 my-4">
                  <div className="flex justify-between items-center mb-4">
                    <h4 className="text-lg font-semibold text-sport-navy">Campi Personalizzati</h4>
                    <Button type="button" size="sm" onClick={addCustomField} variant="outline">
                      <Plus size={16} className="mr-1" /> Aggiungi Campo
                    </Button>
                  </div>
                  
                  <div className="space-y-4">
                    {formData.customFields.map((field, index) => (
                      <div key={field.id} className="p-4 border border-gray-200 rounded-lg bg-gray-50 relative group">
                        <button
                          type="button"
                          onClick={() => removeCustomField(field.id)}
                          className="absolute top-2 right-2 text-gray-400 hover:text-red-500 transition-colors"
                        >
                          <Trash2 size={18} />
                        </button>
                        
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-3">
                          <div>
                            <label className="block text-xs font-medium text-gray-500 mb-1">Etichetta Campo (es: Taglia Maglia)</label>
                            <input
                              type="text"
                              value={field.label}
                              onChange={(e) => updateCustomField(field.id, { label: e.target.value })}
                              placeholder="Nome del campo..."
                              className="w-full h-[38px] px-3 py-1 text-sm border border-gray-300 rounded focus:ring-1 focus:ring-sport-teal outline-none"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-medium text-gray-500 mb-1">Tipo di Input</label>
                            <select
                              value={field.type}
                              onChange={(e) => updateCustomField(field.id, { type: e.target.value as any })}
                              className="w-full h-[38px] px-3 py-1 text-sm border border-gray-300 rounded focus:ring-1 focus:ring-sport-teal outline-none"
                            >
                              <option value="text">Testo libero</option>
                              <option value="select">Scelta multipla (Menu)</option>
                              <option value="number">Numero</option>
                              <option value="date">Data</option>
                            </select>
                          </div>
                        </div>

                        {field.type === 'select' && (
                          <div className="mb-3">
                            <label className="block text-xs font-medium text-gray-500 mb-1">Opzioni (separate da virgola)</label>
                            <input
                              type="text"
                              value={field.options?.join(', ') || ''}
                              onChange={(e) => updateCustomField(field.id, { options: e.target.value.split(',').map(s => s.trim()).filter(s => s !== '') })}
                              placeholder="S, M, L, XL..."
                              className="w-full h-[38px] px-3 py-1 text-sm border border-gray-300 rounded focus:ring-1 focus:ring-sport-teal outline-none"
                            />
                          </div>
                        )}

                        <div className="flex flex-wrap items-center gap-4">
                          <label className="flex items-center gap-2 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={field.required}
                              onChange={(e) => updateCustomField(field.id, { required: e.target.checked })}
                              className="w-4 h-4 rounded border-gray-300 text-sport-teal focus:ring-sport-teal"
                            />
                            <span className="text-sm text-gray-700">Obbligatorio</span>
                          </label>

                          <div className="flex-1 flex items-center gap-2">
                            <label className="flex items-center gap-1 cursor-pointer bg-white border border-gray-300 px-3 py-1.5 rounded text-xs hover:bg-gray-50">
                              <FileText size={14} />
                              {field.guideUrl ? 'Cambia Guida (PDF/IMG)' : 'Carica Guida (PDF/IMG)'}
                              <input
                                type="file"
                                className="hidden"
                                accept="image/*,.pdf"
                                onChange={(e) => e.target.files?.[0] && handleFileUpload(field.id, e.target.files[0])}
                              />
                            </label>
                            {field.guideUrl && (
                              <a
                                href={`${import.meta.env.VITE_API_URL || 'http://localhost:3000'}${field.guideUrl}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-sport-teal hover:underline text-xs flex items-center gap-1"
                              >
                                <HelpCircle size={14} /> Vedi guida
                              </a>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                    {formData.customFields.length === 0 && (
                      <p className="text-center text-sm text-gray-500 italic">Nessun campo extra configurato</p>
                    )}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">URL Immagine</label>
                  <input
                    type="url"
                    value={formData.imageUrl}
                    onChange={(e) => {
                      setFormData({ ...formData, imageUrl: e.target.value });
                    }}
                    placeholder="Esempio: https://images.unsplash.com/photo-..."
                    className="w-full h-[42px] px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-sport-teal"
                  />
                  <div className="mt-1 space-y-1">
                    <p className="text-xs text-gray-500">
                      {formData.imageUrl 
                        ? "✨ Se l'URL è corretto, vedrai l'anteprima qui sotto." 
                        : "ℹ️ Vuoto: verrà usata l'immagine della categoria."}
                    </p>
                  </div>
                  
                    <div className="mt-4">
                      <div className="flex justify-between items-center mb-2">
                         <label className="block text-sm font-medium text-gray-700">Anteprima</label>
                         {formData.imageUrl && <span className="text-[10px] bg-green-100 text-green-700 px-2 py-0.5 rounded">URL Personalizzato</span>}
                         {!formData.imageUrl && <span className="text-[10px] bg-blue-100 text-blue-700 px-2 py-0.5 rounded">Default Categoria</span>}
                      </div>
                      <div className="relative aspect-[2/1] w-full rounded-lg bg-gray-200 overflow-hidden border-2 border-dashed border-gray-300 flex items-center justify-center mx-auto max-w-md">
                        {!formData.imageUrl && !categories.find(c => c.id === formData.categoryId)?.imageUrl && (
                          <div className="text-gray-400 flex flex-col items-center">
                            <ImageIcon size={32} className="mb-2 opacity-20" />
                            <span className="text-xs">Nessuna immagine</span>
                          </div>
                        )}
                      {(formData.imageUrl || categories.find(c => c.id === formData.categoryId)?.imageUrl) && (
                        <>
                          <img
                            key={formData.imageUrl || 'category-default'}
                            src={getEventImage(
                              categories.find(c => c.id === formData.categoryId)?.name || '',
                              formData.imageUrl,
                              formData.title,
                              categories.find(c => c.id === formData.categoryId)?.imageUrl
                            )}
                            alt="Anteprima"
                            className="w-full h-full object-cover grayscale"
                            referrerPolicy="no-referrer"
                            onError={(e) => {
                              const target = e.target as HTMLImageElement;
                              target.onerror = null;
                              target.src = 'https://images.unsplash.com/photo-1516733725897-1aa73b87c8e8?auto=format&fit=crop&q=80&w=800';
                            }}
                          />
                          {/* Gradient Overlay identico alla card */}
                          <div className="absolute inset-0 bg-sport-gradient opacity-50 mix-blend-multiply"></div>
                        </>
                      )}
                    </div>
                  </div>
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
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                          Info Extra
                        </th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {participants.map((p) => (
                        <tr key={`${p.bookingId}-${p.email}-${p.firstName}`}>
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
                          <td className="px-4 py-3 text-sm text-gray-500">
                            {p.customFieldAnswers && Object.keys(p.customFieldAnswers).length > 0 ? (
                              <div className="space-y-1">
                                {Object.entries(p.customFieldAnswers).map(([fieldId, answer]: [string, any]) => {
                                  const field = selectedEvent.customFields?.find(f => f.id === fieldId);
                                  return (
                                    <div key={fieldId} className="whitespace-nowrap">
                                      <span className="font-semibold">{field?.label || 'Campo'}:</span> {answer}
                                    </div>
                                  );
                                })}
                              </div>
                            ) : '-'}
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
