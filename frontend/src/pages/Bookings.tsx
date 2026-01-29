import React, { useEffect, useState } from 'react';
import api from '../../api/axios';
import { useAuthStore } from '../../store/authStore';

export const Bookings = () => {
  const [bookings, setBookings] = useState([]);
  const logout = useAuthStore((state) => state.logout);

  useEffect(() => {
    const fetchBookings = async () => {
      try {
        const { data } = await api.get('/bookings/my');
        setBookings(data);
      } catch (error) {
        console.error('Errore nel caricamento iscrizioni');
      }
    };
    fetchBookings();
  }, []);

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-blue-600 text-white p-4 flex justify-between items-center shadow-lg">
        <h1 className="text-xl font-bold cursor-pointer" onClick={() => window.location.href='/dashboard'}>Leonardo Sport</h1>
        <div className="flex items-center gap-4">
          <a href="/dashboard" className="hover:underline">Eventi</a>
          <a href="/profile" className="hover:underline">Profilo</a>
          <button onClick={logout} className="bg-blue-800 px-3 py-1 rounded hover:bg-blue-900">Logout</button>
        </div>
      </nav>

      <main className="p-8 max-w-4xl mx-auto">
        <h2 className="text-3xl font-bold mb-8">Le mie Iscrizioni</h2>
        {bookings.length === 0 ? (
          <div className="bg-white p-8 rounded shadow text-center text-gray-500">
            Non sei ancora iscritto a nessun evento.
          </div>
        ) : (
          <div className="space-y-4">
            {bookings.map((booking: any) => (
              <div key={booking.id} className="bg-white p-6 rounded-lg shadow flex justify-between items-center">
                <div>
                  <h3 className="text-xl font-bold">{booking.event.title}</h3>
                  <p className="text-gray-600">Data iscrizione: {new Date(booking.createdAt).toLocaleDateString()}</p>
                  <span className="inline-block mt-2 px-2 py-1 bg-green-100 text-green-800 text-xs font-bold rounded">
                    {booking.paymentStatus.toUpperCase()}
                  </span>
                </div>
                <div className="text-right">
                  <span className="text-lg font-bold">€{booking.amount}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
};
