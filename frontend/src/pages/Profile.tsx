import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';

export const Profile = () => {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navigation */}
      <nav className="bg-sport-gradient text-white shadow-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <img
              src="/logo.png"
              alt="Sport Network"
              className="h-14 w-auto cursor-pointer object-contain"
              onClick={() => navigate('/dashboard')}
            />
            <div className="flex items-center gap-6">
              <button onClick={() => navigate('/dashboard')} className="hover:opacity-80 transition-opacity">
                Eventi
              </button>
              <button onClick={() => navigate('/bookings')} className="hover:opacity-80 transition-opacity">
                Le mie iscrizioni
              </button>
              <button onClick={() => navigate('/profile')} className="hover:opacity-80 transition-opacity font-semibold">
                Profilo
              </button>
              <button
                onClick={handleLogout}
                className="bg-white/20 backdrop-blur px-4 py-2 rounded-lg hover:bg-white/30 transition-colors"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-white rounded-xl shadow-md p-8">
          <div className="flex flex-col items-center">
            <div className="w-24 h-24 bg-sport-gradient rounded-full flex items-center justify-center text-3xl font-bold mb-4 text-white">
              {user?.firstName?.[0]}{user?.lastName?.[0]}
            </div>
            <h2 className="text-3xl font-bold text-sport-navy">{user?.firstName} {user?.lastName}</h2>
            <p className="text-gray-600 mt-2">{user?.email}</p>
          </div>

          <div className="mt-8 border-t border-gray-200 pt-8">
            <h3 className="text-xl font-semibold text-sport-navy mb-6">Informazioni Account</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-gradient-to-br from-sport-teal/10 to-sport-lime/10 p-6 rounded-lg">
                <p className="text-xs text-sport-teal uppercase font-semibold mb-2">Ruolo</p>
                <p className="font-bold text-sport-navy text-lg capitalize">{user?.role}</p>
              </div>
              <div className="bg-gradient-to-br from-sport-navy/10 to-sport-teal/10 p-6 rounded-lg">
                <p className="text-xs text-sport-navy uppercase font-semibold mb-2">Stato</p>
                <p className="font-bold text-sport-teal text-lg">Attivo</p>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};
