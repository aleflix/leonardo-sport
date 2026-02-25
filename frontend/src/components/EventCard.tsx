import React from 'react';
import { useNavigate } from 'react-router-dom';
import { getEventImage } from '../api/imageUtils';
import { Badge } from './Badge';
import { Card } from './Card';

interface EventCardProps {
  event: {
    id: string;
    title: string;
    description: string;
    dateTime: string;
    location: string;
    price: number;
    guestPrice: number;
    maxParticipants: number;
    imageUrl: string | null;
    category: {
      name: string;
      imageUrl?: string | null;
    };
    sites?: { id: number; name: string }[];
    bookings?: any[];
  };
  currentUserId?: string;
}

export const EventCard: React.FC<EventCardProps> = ({ event, currentUserId }) => {
  const navigate = useNavigate();
  
  const getAvailableSpots = () => {
    const confirmedBookings = event.bookings?.filter((b: any) => b.status === 'confirmed' || b.paymentStatus === 'completed') || [];
    const totalParticipants = confirmedBookings.reduce((sum: number, b: any) => sum + 1 + (b.guests?.length || 0), 0);
    return event.maxParticipants - totalParticipants;
  };

  const availableSpots = getAvailableSpots();
  const isFullyBooked = availableSpots <= 0;
  const isConfirmed = event.bookings?.some((b: any) => b.user?.id === currentUserId && (b.status === 'confirmed' || b.paymentStatus === 'completed'));
  const isPending = event.bookings?.some((b: any) => b.user?.id === currentUserId && b.status === 'pending');

  return (
    <Card 
      hoverable 
      className={isFullyBooked ? 'opacity-75' : ''}
      onClick={() => navigate(`/events/${event.id}`)}
    >
      <div className="relative aspect-[2/1] w-full overflow-hidden bg-gray-100">
        <img
          src={getEventImage(event.category.name, event.imageUrl, event.title, event.category.imageUrl)}
          alt={event.title}
          className="w-full h-full object-cover transition-transform duration-300 hover:scale-105 grayscale"
          referrerPolicy="no-referrer"
          onError={(e) => {
            const target = e.target as HTMLImageElement;
            target.onerror = null;
            target.src = 'https://images.unsplash.com/photo-1541252260730-0412e8fe550d?auto=format&fit=crop&q=80&w=800';
          }}
        />
        <div className="absolute inset-0 bg-sport-gradient opacity-50 mix-blend-multiply transition-opacity hover:opacity-40"></div>
      </div>

      <div className="p-6">
        <div className="flex justify-between items-start mb-3">
          <div className="inline-block bg-sport-gradient-button text-white text-xs font-semibold px-3 py-1 rounded-full">
            {event.category.name}
          </div>
          <div className="flex flex-col items-end gap-1">
            {isConfirmed ? (
              <Badge color="green">ISCRITTO</Badge>
            ) : isPending ? (
              <Badge color="yellow">DA PAGARE</Badge>
            ) : isFullyBooked ? (
              <Badge color="red">COMPLETO</Badge>
            ) : availableSpots <= 5 ? (
              <Badge color="yellow">{availableSpots} posti</Badge>
            ) : (
              <Badge color="green">{availableSpots} posti</Badge>
            )}
          </div>
        </div>

        <h4 className="text-xl font-bold text-sport-navy mb-2">{event.title}</h4>
        <p className="text-gray-600 text-sm mb-4 line-clamp-2">{event.description}</p>

        <div className="space-y-1 text-sm text-gray-500 mb-4">
          <div className="flex items-center gap-2">
            <span title="Sito Leonardo">🏢</span>
            <span className="truncate font-medium text-sport-navy/70">
              {event.sites && event.sites.length > 0 
                ? event.sites.map(s => s.name).join(', ') 
                : 'Tutti i siti'}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span>📍</span>
            <span className="truncate">{event.location}</span>
          </div>
          <div className="flex items-center gap-2">
            <span>📅</span>
            <span>
              {new Date(event.dateTime).toLocaleDateString('it-IT', {
                weekday: 'short',
                day: 'numeric',
                month: 'short',
                hour: '2-digit',
                minute: '2-digit',
              })}
            </span>
          </div>
        </div>

        <div className="flex justify-between items-center">
          <span className="text-2xl font-bold text-sport-teal">€{event.price}</span>
          <span className="text-sport-teal font-bold group-hover:underline">Dettagli →</span>
        </div>
      </div>
    </Card>
  );
};
