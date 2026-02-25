import { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../api/axios';
import { getEventImage } from '../api/imageUtils';
import { Calendar, MapPin, Users, ArrowRight } from 'lucide-react';

interface Event {
  id: string;
  title: string;
  description: string;
  dateTime: string;
  location: string;
  imageUrl: string | null;
  category: {
    name: string;
    imageUrl?: string | null;
  };
}

export const Landing = () => {
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchEvents = async () => {
      try {
        const response = await api.get('/events');
        // Prendi solo i primi 3 eventi per la preview
        setEvents(response.data.slice(0, 3));
      } catch (err) {
        console.error('Errore nel caricamento degli eventi:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchEvents();
  }, []);

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <header className="bg-white border-b border-gray-100 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-20">
            <div className="flex items-center">
              <img
                src="/logo.png"
                alt="Sport Network"
                className="h-12 w-auto object-contain cursor-pointer"
                onClick={() => navigate('/')}
              />
            </div>
            <div className="hidden md:flex items-center gap-8">
              <Link to="/login" className="text-sport-navy font-medium hover:text-sport-teal transition-colors">
                Accedi
              </Link>
              <Link 
                to="/register" 
                className="bg-sport-gradient-button text-white px-6 py-2.5 rounded-lg font-semibold hover:opacity-90 transition-opacity shadow-md"
              >
                Registrati
              </Link>
            </div>
            {/* Mobile menu toggle could go here */}
          </div>
        </div>
      </header>

      <main>
        {/* Hero Section */}
        <section className="relative overflow-hidden bg-sport-gradient py-20 sm:py-32">
          <div className="absolute inset-0 opacity-10">
            <div className="absolute top-0 left-0 w-96 h-96 bg-white rounded-full -translate-x-1/2 -translate-y-1/2 blur-3xl"></div>
            <div className="absolute bottom-0 right-0 w-96 h-96 bg-white rounded-full translate-x-1/2 translate-y-1/2 blur-3xl"></div>
          </div>
          
          <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <h1 className="text-4xl sm:text-6xl font-extrabold text-white tracking-tight mb-6">
              Connettiti con lo <span className="text-white">Sport</span> in Leonardo
            </h1>
            <p className="max-w-2xl mx-auto text-xl text-white/90 mb-10 leading-relaxed font-light">
              La piattaforma esclusiva per i dipendenti e collaboratori Leonardo. 
              Partecipa a tornei, scopri nuove attività e unisciti alla community sportiva più grande dell'azienda.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
              <Link 
                to="/register" 
                className="w-full sm:w-auto bg-white text-sport-teal px-8 py-4 rounded-xl font-bold text-lg hover:bg-gray-50 transition-colors shadow-xl flex items-center justify-center gap-2"
              >
                Inizia ora <ArrowRight size={20} />
              </Link>
              <Link 
                to="/login" 
                className="w-full sm:w-auto bg-transparent border-2 border-white text-white px-8 py-4 rounded-xl font-bold text-lg hover:bg-white/10 transition-colors"
              >
                Accedi al portale
              </Link>
            </div>
          </div>
        </section>

        {/* What is Sport Network */}
        <section className="py-24 bg-gray-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-16">
              <h2 className="text-3xl font-bold text-sport-navy mb-4">Cos'è lo Sport Network?</h2>
              <div className="w-20 h-1.5 bg-sport-gradient-button mx-auto rounded-full"></div>
            </div>

            <div className="grid md:grid-cols-3 gap-12">
              <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
                <div className="w-14 h-14 bg-sport-teal/10 rounded-xl flex items-center justify-center mb-6">
                  <Calendar className="text-sport-teal" size={30} />
                </div>
                <h3 className="text-xl font-bold text-sport-navy mb-3">Eventi e Tornei</h3>
                <p className="text-gray-600 leading-relaxed">
                  Resta aggiornato su tutti gli eventi sportivi organizzati nei vari siti Leonardo. Dal calcio al padel, dal trekking allo sci.
                </p>
              </div>

              <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
                <div className="w-14 h-14 bg-sport-lime/10 rounded-xl flex items-center justify-center mb-6">
                  <Users className="text-sport-lime" size={30} />
                </div>
                <h3 className="text-xl font-bold text-sport-navy mb-3">Community Unita</h3>
                <p className="text-gray-600 leading-relaxed">
                  Incontra colleghi che condividono le tue stesse passioni. Sport Network accoglie dipendenti, consulenti, tirocinanti e i loro accompagnatori.
                </p>
              </div>

              <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
                <div className="w-14 h-14 bg-sport-navy/10 rounded-xl flex items-center justify-center mb-6">
                  <MapPin className="text-sport-navy" size={30} />
                </div>
                <h3 className="text-xl font-bold text-sport-navy mb-3">Multisite</h3>
                <p className="text-gray-600 leading-relaxed">
                  Attivo nei siti di Cascina Costa, Vergiate, Sesto Calende e in espansione verso Brindisi, Frosinone e Anagni.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Events Preview */}
        {!loading && events.length > 0 && (
          <section className="py-24">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="flex justify-between items-end mb-12">
                <div>
                  <h2 className="text-3xl font-bold text-sport-navy mb-2">Prossimi Eventi</h2>
                  <p className="text-gray-500">Ecco cosa sta succedendo nella community</p>
                </div>
                <Link to="/login" className="text-sport-teal font-semibold flex items-center gap-1 hover:underline">
                  Vedi tutti <ArrowRight size={18} />
                </Link>
              </div>

              <div className="grid md:grid-cols-3 gap-8">
                {events.map((event) => (
                  <div key={event.id} className="group bg-white rounded-2xl overflow-hidden shadow-sm border border-gray-100 hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1">
                    <div className="aspect-[2/1] relative overflow-hidden bg-gray-100">
                      <img
                        src={getEventImage(event.category.name, event.imageUrl, event.title, event.category.imageUrl)}
                        alt={event.title}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110 grayscale"
                        referrerPolicy="no-referrer"
                        onError={(e) => {
                          const target = e.target as HTMLImageElement;
                          target.onerror = null;
                          target.src = 'https://images.unsplash.com/photo-1541252260730-0412e8fe550d?auto=format&fit=crop&q=80&w=800';
                        }}
                      />
                      <div className="absolute inset-0 bg-sport-gradient opacity-40 mix-blend-multiply group-hover:opacity-30 transition-opacity"></div>
                      <div className="absolute top-4 left-4 bg-sport-gradient-button text-white text-xs font-bold px-3 py-1.5 rounded-full shadow-lg z-10">
                        {event.category.name}
                      </div>
                    </div>
                    <div className="p-6">
                      <h3 className="text-xl font-bold text-sport-navy mb-3 line-clamp-1">{event.title}</h3>
                      <div className="space-y-2 mb-6">
                        <div className="flex items-center gap-2 text-sm text-gray-500">
                          <Calendar size={16} />
                          {new Date(event.dateTime).toLocaleDateString('it-IT', { day: 'numeric', month: 'long', year: 'numeric' })}
                        </div>
                        <div className="flex items-center gap-2 text-sm text-gray-500">
                          <MapPin size={16} />
                          {event.location}
                        </div>
                      </div>
                      <Link 
                        to="/login" 
                        className="w-full bg-gray-50 text-sport-navy border border-gray-200 py-3 rounded-xl font-bold block text-center hover:bg-sport-gradient-button hover:text-white hover:border-transparent transition-all"
                      >
                        Scopri di più
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* Footer CTA */}
        <section className="py-20">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="bg-sport-navy rounded-3xl p-8 md:p-16 text-center shadow-2xl relative overflow-hidden">
              <div className="absolute top-0 right-0 -mr-20 -mt-20 w-64 h-64 bg-sport-teal opacity-20 rounded-full blur-3xl"></div>
              <div className="absolute bottom-0 left-0 -ml-20 -mb-20 w-64 h-64 bg-sport-lime opacity-20 rounded-full blur-3xl"></div>
              
              <h2 className="text-3xl md:text-4xl font-bold text-white mb-6 relative z-10">Pronto a scendere in campo?</h2>
              <p className="text-white/80 text-lg mb-10 relative z-10">
                L'iscrizione è rapida e riservata alla community Leonardo. Unisciti a noi oggi stesso.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center relative z-10">
                <Link 
                  to="/register" 
                  className="bg-sport-gradient-button text-white px-10 py-4 rounded-xl font-bold text-lg shadow-lg hover:opacity-90 transition-opacity"
                >
                  Registrati ora
                </Link>
                <Link 
                  to="/login" 
                  className="bg-white/10 text-white border border-white/20 px-10 py-4 rounded-xl font-bold text-lg hover:bg-white/20 transition-colors"
                >
                  Ho già un account
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="bg-gray-50 py-12 border-t border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center sm:text-left">
          <div className="flex flex-col md:flex-row justify-between items-center gap-8">
            <img src="/logo.png" alt="Sport Network" className="h-10 w-auto opacity-60 grayscale hover:opacity-100 transition-opacity" />
            <div className="flex gap-8 text-gray-500 text-sm font-medium">
              <Link to="/terms" className="hover:text-sport-teal">Regolamento</Link>
              <Link to="/privacy" className="hover:text-sport-teal">Privacy Policy</Link>
              <Link to="/waiver" className="hover:text-sport-teal">Liberatoria</Link>
            </div>
            <p className="text-gray-400 text-sm">
              © 2026 Leonardo Sport Network. Tutti i diritti riservati.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
};
