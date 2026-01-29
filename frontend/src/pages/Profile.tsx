import React from 'react';
import { useAuthStore } from '../../store/authStore';

export const Profile = () => {
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-blue-600 text-white p-4 flex justify-between items-center shadow-lg">
        <h1 className="text-xl font-bold cursor-pointer" onClick={() => window.location.href='/dashboard'}>Leonardo Sport</h1>
        <div className="flex items-center gap-4">
          <a href="/dashboard" className="hover:underline">Eventi</a>
          <a href="/bookings" className="hover:underline">Le mie iscrizioni</a>
          <button onClick={logout} className="bg-blue-800 px-3 py-1 rounded hover:bg-blue-900">Logout</button>
        </div>
      </nav>

      <main className="p-8 max-w-2xl mx-auto">
        <div className="bg-white rounded-lg shadow-md p-8">
          <div className="flex flex-col items-center">
            <div className="w-24 h-24 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center text-3xl font-bold mb-4">
              {user?.firstName?.[0]}{user?.lastName?.[0]}
            </div>
            <h2 className="text-2xl font-bold">{user?.firstName} {user?.lastName}</h2>
            <p className="text-gray-500">{user?.email}</p>
          </div>

          <div className="mt-8 border-t pt-8">
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-gray-50 p-4 rounded-md">
                <p className="text-xs text-gray-500 uppercase">Ruolo</p>
                <p className="font-bold">{user?.role}</p>
              </div>
              <div className="bg-gray-50 p-4 rounded-md">
                <p className="text-xs text-gray-500 uppercase">Membro dal</p>
                <p className="font-bold">Recentemente</p>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};
