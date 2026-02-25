const defaultFallbackImage = 'https://images.unsplash.com/photo-1541252260730-0412e8fe550d?auto=format&fit=crop&q=80&w=800';

export const getEventImage = (categoryName: string | null | undefined, eventImageUrl?: string | null, eventTitle?: string | null, categoryImageUrl?: string | null): string => {
  const finalEventUrl = cleanImageUrl(eventImageUrl);
  const finalCategoryUrl = cleanImageUrl(categoryImageUrl);

  if (finalEventUrl && finalEventUrl !== '' && finalEventUrl !== 'null') return finalEventUrl;
  if (finalCategoryUrl && finalCategoryUrl !== '' && finalCategoryUrl !== 'null') return finalCategoryUrl;
  
  return defaultFallbackImage;
};

/**
 * Pulisce e trasforma l'URL dell'immagine.
 * Se viene inserito un link di una pagina Unsplash, lo converte nel link diretto al file immagine.
 */
export const cleanImageUrl = (url: string | null | undefined): string => {
  if (!url || typeof url !== 'string' || url === '' || url === 'null') return '';
  
  const trimmedUrl = url.trim();
  
  // Se non inizia con http, non è un URL valido per il caricamento
  if (!trimmedUrl.startsWith('http')) return '';

  // Se è un link di una pagina Unsplash (es. https://unsplash.com/photos/XXXXX)
  // o un link diretto senza parametri, aggiungiamo i parametri di ottimizzazione
  const unsplashMatch = trimmedUrl.match(/unsplash\.com\/(?:photos\/|photo-)([a-zA-Z0-9_-]+)/);
  if (unsplashMatch && unsplashMatch[1]) {
    // Se è un link della pagina (contiene /photos/) o un link diretto senza query params
    if (trimmedUrl.includes('/photos/') || !trimmedUrl.includes('?')) {
      return `https://images.unsplash.com/photo-${unsplashMatch[1]}?auto=format&fit=crop&q=80&w=800`;
    }
  }
  
  return trimmedUrl;
};

/**
 * Rimuove i tag HTML e decodifica le entità (come &nbsp;) per ottenere testo piano
 */
export const stripHtml = (html: string): string => {
  if (!html) return '';
  try {
    const doc = new DOMParser().parseFromString(html, 'text/html');
    return doc.body.textContent || "";
  } catch (e) {
    // Fallback in caso di errore (es. in ambienti non browser se mai accadesse)
    return html.replace(/<[^>]*>?/gm, '').replace(/&nbsp;/g, ' ');
  }
};
