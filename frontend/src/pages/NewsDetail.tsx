import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import api from '../api/axios';
import { Calendar, User, Newspaper } from 'lucide-react';
import { cleanImageUrl } from '../api/imageUtils';
import DOMPurify from 'dompurify';
import { Header } from '../components/Header';
import { BackButton } from '../components/BackButton';
interface NewsItem {
  id: string;
  title: string;
  content: string;
  imageUrl?: string;
  createdAt: string;
  author: {
    firstName: string;
    lastName: string;
  };
  category: {
    name: string;
  };
}

export const NewsDetail = () => {
  const { id } = useParams<{ id: string }>();
  const [news, setNews] = useState<NewsItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchNewsDetail = async () => {
      try {
        setLoading(true);
        const response = await api.get(`/categories/news/${id}`);
        setNews(response.data);
      } catch (err) {
        console.error('Failed to fetch news detail:', err);
        setError('Impossibile caricare la news');
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      fetchNewsDetail();
    }
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-sport-teal"></div>
      </div>
    );
  }

  if (error || !news) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-4">
        <Newspaper className="h-16 w-16 text-gray-300 mb-4" />
        <h2 className="text-2xl font-bold text-gray-900 mb-2">{error || 'News non trovata'}</h2>
        <BackButton label="Torna indietro" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />

      {/* Hero Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-4xl mx-auto px-4 py-8">
          <BackButton label="Torna alla lista" className="mb-6" />
          
          <div className="flex items-center gap-2 mb-4">
            <span className="px-3 py-1 bg-sport-teal/10 text-sport-teal text-xs font-bold rounded-full uppercase tracking-wider">
              {news.category.name}
            </span>
            <span className="text-gray-400 text-sm">•</span>
            <div className="flex items-center gap-1 text-gray-500 text-sm">
              <Calendar size={14} />
              {new Date(news.createdAt).toLocaleDateString('it-IT', { day: 'numeric', month: 'long', year: 'numeric' })}
            </div>
          </div>

          <h1 className="text-4xl font-extrabold text-gray-900 mb-6 leading-tight">
            {news.title}
          </h1>

          <div className="flex items-center gap-3">
            <div className="bg-gray-200 h-10 w-10 rounded-full flex items-center justify-center text-gray-500">
              <User size={20} />
            </div>
            <div>
              <p className="text-sm font-bold text-gray-900">
                {news.author.firstName} {news.author.lastName}
              </p>
              <p className="text-xs text-gray-500">Sport Champion</p>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <main className="max-w-4xl mx-auto px-4 py-12">
        {news.imageUrl && (
          <div className="mb-10 rounded-2xl overflow-hidden shadow-xl max-h-[500px] bg-gray-100">
            <img
              src={cleanImageUrl(news.imageUrl)}
              alt={news.title}
              className="w-full h-full object-cover"
              referrerPolicy="no-referrer"
              onError={(e) => {
                const target = e.target as HTMLImageElement;
                target.onerror = null;
                target.src = 'https://images.unsplash.com/photo-1504711434969-e33886168f5c?auto=format&fit=crop&q=80&w=800';
              }}
            />
          </div>
        )}

        <div 
          className="prose prose-lg prose-teal max-w-none prose-img:rounded-xl"
          dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(news.content) }}
        />
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-gray-200 mt-20">
        <div className="max-w-4xl mx-auto px-4 py-10 text-center">
          <p className="text-gray-500 text-sm">
            © {new Date().getFullYear()} Leonardo Sport Network. Tutti i diritti riservati.
          </p>
        </div>
      </footer>
    </div>
  );
};
