import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';
import { useAuthStore } from '../store/authStore';
import type { User } from '../store/authStore';

interface UserWithBookings extends User {
  bookings?: any[];
  isActive?: boolean;
}

export const AdminUsers = () => {
  const [users, setUsers] = useState<UserWithBookings[]>([]);
  const [filteredUsers, setFilteredUsers] = useState<UserWithBookings[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState<string>('all');
  const [selectedUser, setSelectedUser] = useState<UserWithBookings | null>(null);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [showResetPasswordModal, setShowResetPasswordModal] = useState(false);
  const [newPassword, setNewPassword] = useState('');
  const [actionLoading, setActionLoading] = useState(false);
  const [actionError, setActionError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const navigate = useNavigate();
  const { logout, user: currentUser } = useAuthStore();

  useEffect(() => {
    if (currentUser && currentUser.role !== 'admin') {
      navigate('/dashboard');
      return;
    }
    fetchUsers();
  }, [currentUser, navigate]);

  useEffect(() => {
    let filtered = users;

    if (searchTerm) {
      filtered = filtered.filter(
        (u) =>
          u.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
          u.firstName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          u.lastName?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (roleFilter !== 'all') {
      filtered = filtered.filter((u) => u.role === roleFilter);
    }

    setFilteredUsers(filtered);
  }, [searchTerm, roleFilter, users]);

  const fetchUsers = async () => {
    try {
      const { data } = await api.get('/users');
      setUsers(data);
      setFilteredUsers(data);
    } catch (err: any) {
      setError('Errore nel caricamento degli utenti');
    } finally {
      setLoading(false);
    }
  };

  const handleViewDetails = async (userId: string) => {
    setActionLoading(true);
    setError('');
    try {
      const { data } = await api.get(`/users/${userId}/with-bookings`);
      setSelectedUser(data);
      setShowDetailModal(true);
    } catch (err: any) {
      console.error('Error loading user details:', err);
      const errorMessage = err.response?.data?.message || err.message || 'Errore nel caricamento dei dettagli utente';
      setError(`Errore nel caricamento dei dettagli utente: ${errorMessage}`);
    } finally {
      setActionLoading(false);
    }
  };

  const handleToggleActive = async (userId: string) => {
    setActionLoading(true);
    setActionError('');
    try {
      await api.post(`/users/${userId}/toggle-active`);
      await fetchUsers();
      setSuccessMessage('Stato utente aggiornato con successo');
      setTimeout(() => setSuccessMessage(''), 3000);
    } catch (err: any) {
      setActionError('Errore nell\'aggiornamento dello stato utente');
    } finally {
      setActionLoading(false);
    }
  };

  const handleUpdateRole = async (userId: string, newRole: string) => {
    setActionLoading(true);
    setActionError('');
    try {
      await api.post(`/users/${userId}/update-role`, { role: newRole });
      await fetchUsers();
      setSuccessMessage('Ruolo utente aggiornato con successo');
      setTimeout(() => setSuccessMessage(''), 3000);
    } catch (err: any) {
      setActionError('Errore nell\'aggiornamento del ruolo');
    } finally {
      setActionLoading(false);
    }
  };

  const handleResetPassword = async () => {
    if (!selectedUser || !newPassword) return;

    setActionLoading(true);
    setActionError('');
    try {
      await api.post(`/users/${selectedUser.id}/reset-password`, { password: newPassword });
      setSuccessMessage('Password resettata con successo');
      setTimeout(() => setSuccessMessage(''), 3000);
      setShowResetPasswordModal(false);
      setNewPassword('');
    } catch (err: any) {
      setActionError('Errore nel reset della password');
    } finally {
      setActionLoading(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const getRoleBadgeColor = (role: string) => {
    switch (role) {
      case 'admin':
        return 'bg-red-100 text-red-800';
      case 'sport_champion':
        return 'bg-purple-100 text-purple-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getRoleLabel = (role: string) => {
    switch (role) {
      case 'admin':
        return 'Amministratore';
      case 'sport_champion':
        return 'Sport Champion';
      default:
        return 'Utente';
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
              <button onClick={() => navigate('/admin/users')} className="hover:opacity-80 transition-opacity text-sm sm:text-base font-semibold">
                Utenti
              </button>
              <button onClick={() => navigate('/admin/events')} className="hover:opacity-80 transition-opacity text-sm sm:text-base">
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
        <div className="mb-8">
          <h2 className="text-3xl font-bold text-sport-navy mb-2">Gestione Utenti</h2>
          <p className="text-gray-600">Visualizza e gestisci gli utenti registrati</p>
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
              <label className="block text-sm font-medium text-gray-700 mb-2">Cerca Utente</label>
              <input
                type="text"
                placeholder="Email, nome o cognome..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-sport-teal"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Filtra per Ruolo</label>
              <select
                value={roleFilter}
                onChange={(e) => setRoleFilter(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-sport-teal"
              >
                <option value="all">Tutti i ruoli</option>
                <option value="user">Utente</option>
                <option value="sport_champion">Sport Champion</option>
                <option value="admin">Amministratore</option>
              </select>
            </div>
          </div>

          <div className="mt-4 text-sm text-gray-600">
            Mostrando {filteredUsers.length} di {users.length} utenti
          </div>
        </div>

        {/* Users Table */}
        <div className="bg-white rounded-xl shadow-md overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Utente
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Ruolo
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Stato
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Registrato
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Azioni
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredUsers.map((user) => (
                  <tr key={user.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div>
                        <div className="font-medium text-gray-900">
                          {user.firstName} {user.lastName}
                        </div>
                        <div className="text-sm text-gray-500">{user.email}</div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getRoleBadgeColor(user.role)}`}>
                        {getRoleLabel(user.role)}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span
                        className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                          user.isActive ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                        }`}
                      >
                        {user.isActive ? 'Attivo' : 'Disattivato'}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {new Date(user.createdAt!).toLocaleDateString('it-IT')}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleViewDetails(user.id)}
                          className="text-sport-teal hover:text-sport-navy font-medium"
                          disabled={actionLoading}
                        >
                          Dettagli
                        </button>
                        <button
                          onClick={() => handleToggleActive(user.id)}
                          className="text-gray-600 hover:text-gray-900 font-medium"
                          disabled={actionLoading}
                        >
                          {user.isActive ? 'Disattiva' : 'Attiva'}
                        </button>
                        <button
                          onClick={() => {
                            setSelectedUser(user);
                            setShowResetPasswordModal(true);
                          }}
                          className="text-blue-600 hover:text-blue-900 font-medium"
                          disabled={actionLoading}
                        >
                          Reset Pwd
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {filteredUsers.length === 0 && (
            <div className="text-center py-12 text-gray-500">
              Nessun utente trovato
            </div>
          )}
        </div>
      </main>

      {/* User Detail Modal */}
      {showDetailModal && selectedUser && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50" onClick={() => setShowDetailModal(false)}>
          <div className="bg-white rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <div className="p-6">
              <div className="flex justify-between items-start mb-6">
                <div>
                  <h3 className="text-2xl font-bold text-sport-navy">Dettagli Utente</h3>
                  <p className="text-gray-600">{selectedUser.email}</p>
                </div>
                <button
                  onClick={() => setShowDetailModal(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              {actionError && (
                <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-4">
                  {actionError}
                </div>
              )}

              {/* User Info */}
              <div className="space-y-4 mb-6">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium text-gray-500">Nome</label>
                    <p className="text-gray-900">{selectedUser.firstName}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-500">Cognome</label>
                    <p className="text-gray-900">{selectedUser.lastName}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-500">Sede</label>
                    <p className="text-gray-900">{selectedUser.sede || 'Non specificata'}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-500">Registrato</label>
                    <p className="text-gray-900">
                      {new Date(selectedUser.createdAt!).toLocaleDateString('it-IT')}
                    </p>
                  </div>
                </div>

                <div>
                  <label className="text-sm font-medium text-gray-500 block mb-2">Ruolo</label>
                  <select
                    value={selectedUser.role}
                    onChange={(e) => handleUpdateRole(selectedUser.id, e.target.value)}
                    disabled={actionLoading}
                    className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-sport-teal disabled:bg-gray-100"
                  >
                    <option value="user">Utente</option>
                    <option value="sport_champion">Sport Champion</option>
                    <option value="admin">Amministratore</option>
                  </select>
                </div>

                {selectedUser.preferredCategories && selectedUser.preferredCategories.length > 0 && (
                  <div>
                    <label className="text-sm font-medium text-gray-500 block mb-2">Sport Preferiti</label>
                    <div className="flex flex-wrap gap-2">
                      {selectedUser.preferredCategories.map((cat: any) => (
                        <span key={cat.id} className="inline-flex px-3 py-1 text-sm font-semibold rounded-full bg-sport-gradient text-white">
                          {cat.name}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* User Bookings */}
              {selectedUser.bookings && selectedUser.bookings.length > 0 && (
                <div>
                  <h4 className="text-lg font-bold text-gray-900 mb-3">
                    Prenotazioni ({selectedUser.bookings.length})
                  </h4>
                  <div className="space-y-2">
                    {selectedUser.bookings.map((booking: any) => (
                      <div key={booking.id} className="p-3 bg-gray-50 rounded-lg">
                        <div className="flex justify-between items-start">
                          <div>
                            <p className="font-medium text-gray-900">{booking.event.title}</p>
                            <p className="text-sm text-gray-600">
                              {new Date(booking.event.dateTime).toLocaleDateString('it-IT')}
                            </p>
                          </div>
                          <div className="text-right">
                            <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                              booking.status === 'confirmed' ? 'bg-green-100 text-green-800' :
                              booking.status === 'cancelled' ? 'bg-red-100 text-red-800' :
                              'bg-yellow-100 text-yellow-800'
                            }`}>
                              {booking.status}
                            </span>
                            <p className="text-sm text-gray-600 mt-1">€{booking.amount}</p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="mt-6 flex justify-end gap-3">
                <button
                  onClick={() => setShowDetailModal(false)}
                  className="px-4 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300 transition-colors"
                >
                  Chiudi
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Reset Password Modal */}
      {showResetPasswordModal && selectedUser && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50" onClick={() => setShowResetPasswordModal(false)}>
          <div className="bg-white rounded-xl max-w-md w-full" onClick={(e) => e.stopPropagation()}>
            <div className="p-6">
              <h3 className="text-xl font-bold text-sport-navy mb-4">Reset Password</h3>
              <p className="text-gray-600 mb-4">
                Reset password per: <strong>{selectedUser.email}</strong>
              </p>

              {actionError && (
                <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-4">
                  {actionError}
                </div>
              )}

              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">Nuova Password</label>
                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Inserisci nuova password"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-sport-teal"
                />
              </div>

              <div className="flex gap-3">
                <button
                  onClick={handleResetPassword}
                  disabled={!newPassword || actionLoading}
                  className="flex-1 bg-sport-gradient text-white py-2 rounded-lg font-semibold hover:opacity-90 transition-opacity disabled:opacity-50"
                >
                  {actionLoading ? 'Elaborazione...' : 'Conferma Reset'}
                </button>
                <button
                  onClick={() => {
                    setShowResetPasswordModal(false);
                    setNewPassword('');
                    setActionError('');
                  }}
                  disabled={actionLoading}
                  className="flex-1 bg-gray-200 text-gray-800 py-2 rounded-lg font-semibold hover:bg-gray-300 transition-colors"
                >
                  Annulla
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
