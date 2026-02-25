import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import axios from '../api/axios';
import { Award, ArrowLeft, Send, CheckCircle2, Info } from 'lucide-react';
import { Header } from '../components/Header';
import { Button } from '../components/Button';
import { Loading } from '../components/Loading';

interface Category {
  id: number;
  name: string;
  description?: string;
}

export const Candidacy = () => {
  const { user } = useAuthStore();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [categoryId, setCategoryId] = useState<number | ''>('');
  const [motivation, setMotivation] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    // If user is already a sport champion or admin, redirect back
    if (user && (user.role === 'sport_champion' || user.role === 'admin')) {
      navigate('/profile');
      return;
    }

    const fetchCategories = async () => {
      try {
        setLoading(true);
        const response = await axios.get('/categories');
        setCategories(response.data);
      } catch (err) {
        console.error('Failed to fetch categories:', err);
        setError('Impossibile caricare le categorie sportive.');
      } finally {
        setLoading(false);
      }
    };

    fetchCategories();
  }, [user, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!categoryId || motivation.length < 20) return;

    try {
      setSubmitting(true);
      setError(null);
      await axios.post('/users/candidacy/submit', {
        categoryId,
        motivation,
      });
      setSubmitted(true);
    } catch (err: any) {
      console.error('Candidacy submission error:', err);
      setError(err.response?.data?.message || 'Si è verificato un errore durante l\'invio della candidatura.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <Loading />;

  return (
    <div className="min-h-screen bg-gray-50 pb-12">
      <Header />
      <main className="max-w-3xl mx-auto px-4 py-8">
        <button
          onClick={() => navigate('/profile')}
          className="flex items-center gap-2 text-gray-600 hover:text-sport-teal mb-6 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Torna al profilo
        </button>

        <div className="bg-white rounded-2xl shadow-sm overflow-hidden border border-gray-100">
          <div className="bg-sport-gradient p-8 text-white relative h-48 flex flex-col justify-end">
             <div className="absolute top-8 right-8 opacity-20">
                <Award className="w-32 h-32" />
             </div>
             <h1 className="text-3xl font-bold relative z-10">Diventa Sport Champion</h1>
             <p className="text-white/80 mt-2 relative z-10">Unisciti alla rete dei leader sportivi di Leonardo</p>
          </div>

          <div className="p-8">
            {submitted ? (
              <div className="flex flex-col items-center text-center py-12">
                <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mb-6">
                  <CheckCircle2 className="w-10 h-10 text-green-600" />
                </div>
                <h2 className="text-2xl font-bold text-gray-900 mb-2">Candidatura Inviata!</h2>
                <p className="text-gray-600 max-w-md mx-auto mb-8">
                  Grazie per il tuo interesse. La tua candidatura sarà valutata dal team Sport Network. 
                  Riceverai un aggiornamento via email sulla decisione.
                </p>
                <Button onClick={() => navigate('/profile')}>
                  Torna al profilo
                </Button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-8">
                <section>
                  <h3 className="text-xl font-bold text-sport-navy mb-4 flex items-center gap-2">
                    <Info className="w-5 h-5 text-sport-teal" />
                    Il Ruolo di Sport Champion
                  </h3>
                  <div className="bg-blue-50 border-l-4 border-sport-teal p-4 rounded-r-lg text-sm text-gray-700 space-y-3">
                    <p>
                      Gli <strong>Sport Champions</strong> sono il cuore pulsante dello Sport Network Leonardo. Come Champion, avrai un ruolo di leadership nella tua disciplina preferita.
                    </p>
                    <ul className="list-disc pl-5 space-y-1">
                      <li>Gestirai la sezione news e gallery del tuo sport</li>
                      <li>Sarai un punto di riferimento per i colleghi appassionati</li>
                      <li>Collaborerai con il Team Sport Manager per far crescere la community</li>
                      <li>Potrai proporre e coordinare nuove iniziative sportive</li>
                    </ul>
                  </div>
                </section>

                <div className="space-y-6">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Sport per cui ti candidi *
                    </label>
                    <select
                      required
                      value={categoryId}
                      onChange={(e) => setCategoryId(Number(e.target.value))}
                      className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-sport-teal focus:border-transparent outline-none transition-shadow"
                    >
                      <option value="">Seleziona uno sport...</option>
                      {categories.map((cat) => (
                        <option key={cat.id} value={cat.id}>{cat.name}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Perché vuoi diventare Sport Champion? *
                    </label>
                    <textarea
                      required
                      value={motivation}
                      onChange={(e) => setMotivation(e.target.value)}
                      placeholder="Descrivi la tua passione per questo sport e come vorresti contribuire alla community Leonardo..."
                      className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-sport-teal focus:border-transparent outline-none transition-shadow min-h-[160px] resize-none"
                    />
                    <div className="flex justify-between mt-2">
                      <p className={`text-xs ${motivation.length < 20 ? 'text-amber-600' : 'text-gray-500'}`}>
                        {motivation.length < 20 
                          ? `Ancora ${20 - motivation.length} caratteri minimi richiesti` 
                          : `${motivation.length} caratteri inseriti`}
                      </p>
                      <p className="text-xs text-gray-400">* Campi obbligatori</p>
                    </div>
                  </div>
                </div>

                {error && (
                  <div className="p-4 bg-red-50 text-red-700 rounded-lg text-sm font-medium">
                    {error}
                  </div>
                )}

                <div className="pt-4">
                  <button
                    type="submit"
                    disabled={submitting || !categoryId || motivation.length < 20}
                    className="w-full bg-sport-gradient text-white py-4 rounded-xl font-bold text-lg shadow-lg shadow-sport-teal/20 hover:scale-[1.02] active:scale-95 transition-all disabled:opacity-50 disabled:hover:scale-100 flex items-center justify-center gap-3"
                  >
                    {submitting ? (
                      <>
                        <div className="animate-spin rounded-full h-5 w-5 border-2 border-white/30 border-t-white"></div>
                        Invio in corso...
                      </>
                    ) : (
                      <>
                        <Send className="w-5 h-5" />
                        Invia la mia candidatura
                      </>
                    )}
                  </button>
                </div>
              </form>
            )}
          </div>

          <div className="p-8 bg-gray-50 border-t border-gray-100 italic text-sm text-gray-500 text-center">
            "Lo sport ha il potere di cambiare il mondo. Ha il potere di ispirare. Ha il potere di unire le persone in un modo che poche altre cose sanno fare." — Nelson Mandela
            <br />
            <span className="mt-2 block font-semibold text-sport-teal">Leonardo Sport Network - Connecting People Through Passion</span>
          </div>
        </div>
      </main>
    </div>
  );
};
