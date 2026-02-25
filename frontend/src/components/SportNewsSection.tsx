import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from '../api/axios';
import { useAuthStore } from '../store/authStore';
import { Newspaper, Plus, Trash2, AlertCircle, ArrowRight, Image as ImageIcon, Pencil } from 'lucide-react';
import { Modal } from './Modal';
import { stripHtml, cleanImageUrl } from '../api/imageUtils';
import ReactQuill from 'react-quill-new';
import 'react-quill-new/dist/quill.snow.css';

interface Author {
  id: string;
  firstName: string;
  lastName: string;
}

interface NewsItem {
  id: string;
  title: string;
  content: string;
  imageUrl?: string;
  createdAt: string;
  author: Author;
}

interface SportNewsSectionProps {
  categoryId: number;
  categoryName: string;
  showCategoryLink?: boolean;
  limit?: number;
  title?: string;
  paginate?: boolean;
}

export const SportNewsSection = ({ 
  categoryId, 
  categoryName, 
  showCategoryLink = false, 
  limit,
  title = "Ultime News",
  paginate = false
}: SportNewsSectionProps) => {
  const [news, setNews] = useState<NewsItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;
  const [showAddModal, setShowAddModal] = useState(false);
  const [showErrorModal, setShowErrorModal] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [newTitle, setNewTitle] = useState('');
  const [newContent, setNewContent] = useState('');
  const [newImageUrl, setNewImageUrl] = useState('');
  const [editingNewsId, setEditingNewsId] = useState<string | null>(null);
  const { user } = useAuthStore();
  const navigate = useNavigate();

  const fetchNews = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`/categories/news/all?categoryId=${categoryId}`);
      setNews(response.data);
    } catch (err) {
      console.error('Failed to fetch news:', err);
      setError('Impossibile caricare le news');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNews();
    setCurrentPage(1);
  }, [categoryId]);

  const handleEditClick = (item: NewsItem) => {
    setEditingNewsId(item.id);
    setNewTitle(item.title);
    setNewContent(item.content);
    setNewImageUrl(item.imageUrl || '');
    setShowAddModal(true);
  };

  const handleSubmitNews = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingNewsId) {
        await axios.patch(`/categories/news/${editingNewsId}`, {
          title: newTitle,
          content: newContent,
          imageUrl: newImageUrl,
        });
      } else {
        await axios.post('/categories/news', {
          title: newTitle,
          content: newContent,
          imageUrl: newImageUrl,
          categoryId: categoryId,
        });
      }
      setNewTitle('');
      setNewContent('');
      setNewImageUrl('');
      setEditingNewsId(null);
      setShowAddModal(false);
      fetchNews();
    } catch (err: any) {
      setErrorMessage(err.response?.data?.message || 'Errore durante il salvataggio della news');
      setShowErrorModal(true);
    }
  };

  const handleCloseModal = () => {
    setShowAddModal(false);
    setEditingNewsId(null);
    setNewTitle('');
    setNewContent('');
    setNewImageUrl('');
  };

  const handleDeleteNews = async (id: string) => {
    // Keep confirm for deletion as it's standard, but could also be a modal
    if (!window.confirm('Sei sicuro di voler eliminare questa news?')) return;
    try {
      await axios.delete(`/categories/news/${id}`);
      fetchNews();
    } catch (err: any) {
      setErrorMessage(err.response?.data?.message || 'Errore durante l\'eliminazione');
      setShowErrorModal(true);
    }
  };

  const isChampionOfThisCategory = user?.role === 'sport_champion' && 
    user.managedCategories?.some(c => c.id === categoryId);
  const isAdmin = user?.role === 'admin';
  const canManageNews = isAdmin || isChampionOfThisCategory;

  const totalPages = Math.ceil(news.length / itemsPerPage);
  const displayedNews = limit ? news.slice(0, limit) : (paginate ? news.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage) : news);

  if (loading && news.length === 0) return <div className="p-4">Caricamento news...</div>;

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden mb-8">
      <div className="bg-sport-gradient p-4 text-white flex justify-between items-center">
        <div className="flex items-center gap-2">
          <Newspaper className="h-5 w-5" />
          <h2 className="font-bold text-lg">{title}: {categoryName}</h2>
        </div>

        <div className="flex items-center gap-3">
          {showCategoryLink && (
            <Link 
              to={`/category/${categoryId}`}
              className="hidden sm:flex items-center gap-1 text-xs font-bold bg-white/20 hover:bg-white/30 px-3 py-1 rounded-full transition-colors whitespace-nowrap"
            >
              Vai alla pagina dedicata della categoria <ArrowRight size={12} />
            </Link>
          )}
          
          {canManageNews && (
            <button
              onClick={() => setShowAddModal(true)}
              className="bg-white/20 hover:bg-white/30 p-1.5 rounded-full transition-colors"
              title="Aggiungi News"
            >
              <Plus className="h-5 w-5" />
            </button>
          )}
        </div>
      </div>

      <div className="p-4">
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-2 rounded-lg mb-4 text-sm">
            {error}
          </div>
        )}
        {news.length === 0 ? (
          <p className="text-gray-500 text-center py-4 italic">Nessuna news disponibile per questo sport.</p>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {displayedNews.map((item) => (
                <div 
                  key={item.id} 
                  className="group flex flex-col bg-white border border-gray-100 rounded-xl overflow-hidden hover:shadow-md transition-all cursor-pointer"
                  onClick={() => navigate(`/news/${item.id}`)}
                >
                    <div className="h-40 overflow-hidden bg-gray-100">
                      <img 
                        src={cleanImageUrl(item.imageUrl)} 
                        alt={item.title} 
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        referrerPolicy="no-referrer"
                        onError={(e) => {
                          const target = e.target as HTMLImageElement;
                          target.onerror = null;
                          target.src = 'https://images.unsplash.com/photo-1504711434969-e33886168f5c?auto=format&fit=crop&q=80&w=800';
                        }}
                      />
                    </div>
                  <div className="p-4 flex-1 flex flex-col">
                    <div className="flex justify-between items-start mb-2">
                      <h3 className="font-bold text-gray-900 group-hover:text-sport-teal transition-colors line-clamp-2">
                        {item.title}
                      </h3>
                      <div className="flex gap-1 ml-2">
                        {(isAdmin || isChampionOfThisCategory || item.author.id === user?.id) && (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleEditClick(item);
                            }}
                            className="text-gray-400 hover:text-sport-teal transition-colors bg-white/80 p-1 rounded-full"
                            title="Modifica"
                          >
                            <Pencil className="h-4 w-4" />
                          </button>
                        )}
                        {(isAdmin || isChampionOfThisCategory || item.author.id === user?.id) && (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDeleteNews(item.id);
                            }}
                            className="text-gray-400 hover:text-red-600 transition-colors bg-white/80 p-1 rounded-full"
                            title="Elimina"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        )}
                      </div>
                    </div>
                    
                    {/* Preview content (strip HTML tags and entities) */}
                    <p className="text-sm text-gray-600 mb-4 line-clamp-3">
                      {item.content ? stripHtml(item.content) : 'Nessun contenuto...'}
                    </p>

                    <div className="mt-auto flex justify-between items-center">
                      <div className="flex flex-col text-[10px] text-gray-400">
                        <span className="font-medium text-gray-500 uppercase">
                          {item.author.firstName} {item.author.lastName}
                        </span>
                        <span>{new Date(item.createdAt).toLocaleDateString('it-IT')}</span>
                      </div>
                      <span className="text-sport-teal text-xs font-bold flex items-center gap-1 group-hover:gap-2 transition-all">
                        Leggi tutto <ArrowRight size={14} />
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {paginate && totalPages > 1 && (
              <div className="mt-8 flex justify-center items-center gap-4">
                <button
                  onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                  disabled={currentPage === 1}
                  className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                    currentPage === 1 
                      ? 'bg-gray-100 text-gray-400 cursor-not-allowed' 
                      : 'bg-white border border-gray-200 text-sport-navy hover:bg-gray-50'
                  }`}
                >
                  Precedente
                </button>
                <div className="flex items-center gap-2">
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                    <button
                      key={page}
                      onClick={() => setCurrentPage(page)}
                      className={`w-10 h-10 rounded-lg font-bold transition-all ${
                        currentPage === page
                          ? 'bg-sport-gradient text-white shadow-md'
                          : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'
                      }`}
                    >
                      {page}
                    </button>
                  ))}
                </div>
                <button
                  onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                  disabled={currentPage === totalPages}
                  className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                    currentPage === totalPages 
                      ? 'bg-gray-100 text-gray-400 cursor-not-allowed' 
                      : 'bg-white border border-gray-200 text-sport-navy hover:bg-gray-50'
                  }`}
                >
                  Successiva
                </button>
              </div>
            )}
          </>
        )}
      </div>

      <Modal
        isOpen={showAddModal}
        onClose={handleCloseModal}
        title={editingNewsId ? `Modifica Articolo - ${categoryName}` : `Nuovo Articolo - ${categoryName}`}
        maxWidth="max-w-3xl"
      >
        <form onSubmit={handleSubmitNews} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Titolo Articolo</label>
              <input
                type="text"
                required
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-teal-500 focus:border-teal-500"
                placeholder="Introduzione al trekking..."
              />
            </div>
            <div>
              <label className="flex text-sm font-medium text-gray-700 mb-1 items-center gap-1">
                <ImageIcon size={14} /> URL Immagine (opzionale)
              </label>
              <input
                type="url"
                value={newImageUrl}
                onChange={(e) => setNewImageUrl(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-teal-500 focus:border-teal-500"
                placeholder="https://images.unsplash.com/..."
              />
              {newImageUrl && (
                <div className="mt-2">
                  <p className="text-[10px] text-gray-400 mb-1">Anteprima immagine:</p>
                  {(() => {
                    const imageSrc = cleanImageUrl(newImageUrl);
                    return (
                      <img 
                        key={imageSrc}
                        src={imageSrc} 
                        className="h-20 w-full object-cover rounded border" 
                        alt="Anteprima news" 
                        referrerPolicy="no-referrer"
                        onError={(e) => {
                          const target = e.target as HTMLImageElement;
                          target.onerror = null;
                          target.src = 'https://images.unsplash.com/photo-1504711434969-e33886168f5c?auto=format&fit=crop&q=80&w=800';
                        }}
                      />
                    );
                  })()}
                </div>
              )}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Corpo del Testo</label>
            <div className="bg-white">
              <ReactQuill 
                theme="snow"
                value={newContent}
                onChange={setNewContent}
                placeholder="Inizia a scrivere il tuo articolo..."
                className="h-64 mb-12"
                modules={{
                  toolbar: [
                    [{ 'header': [1, 2, 3, false] }],
                    ['bold', 'italic', 'underline', 'strike'],
                    [{ 'list': 'ordered'}, { 'list': 'bullet' }],
                    ['link', 'clean']
                  ],
                }}
              />
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
            <button
              type="button"
              onClick={handleCloseModal}
              className="px-6 py-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors font-medium"
            >
              Annulla
            </button>
            <button
              type="submit"
              className="px-6 py-2 bg-sport-gradient text-white rounded-lg hover:opacity-90 transition-opacity font-bold shadow-md"
            >
              {editingNewsId ? 'Salva Modifiche' : 'Pubblica Articolo'}
            </button>
          </div>
        </form>
      </Modal>

      <Modal
        isOpen={showErrorModal}
        onClose={() => setShowErrorModal(false)}
        title="Attenzione"
        maxWidth="max-w-md"
      >
        <div className="flex flex-col items-center text-center">
          <div className="bg-red-100 p-3 rounded-full mb-4">
            <AlertCircle className="h-8 w-8 text-red-600" />
          </div>
          <p className="text-gray-700 mb-6">{errorMessage}</p>
          <button
            onClick={() => setShowErrorModal(false)}
            className="w-full py-2 bg-gray-900 text-white rounded-md hover:bg-gray-800 transition-colors font-medium"
          >
            Ho capito
          </button>
        </div>
      </Modal>
    </div>
  );
};
