import { useNavigate, useLocation } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';

export const Header = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout } = useAuthStore();
  const isAdmin = user?.role === 'admin';
  const isAdminArea = location.pathname.startsWith('/admin');

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="bg-sport-gradient text-white shadow-lg sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row justify-between items-center py-4 sm:h-16 gap-4 sm:gap-0">
          <div className="flex items-center gap-3">
            <img
              src="/logo.png"
              alt="Sport Network"
              className={`${isAdminArea ? 'h-9 sm:h-10' : 'h-12 sm:h-14'} w-auto cursor-pointer object-contain brightness-0 invert transition-all`}
              onClick={() => navigate(isAdmin ? '/admin' : '/dashboard')}
            />
            {isAdmin && (
              <span className="text-xs font-bold bg-white/20 px-3 py-1 rounded-full uppercase tracking-wider">Admin</span>
            )}
          </div>
          
          <div className="flex flex-wrap items-center justify-center gap-4 sm:gap-6">
            {!isAdmin ? (
              // User Menu
              <>
                <button 
                  onClick={() => navigate('/dashboard')} 
                  className="hover:opacity-80 transition-opacity text-sm sm:text-base font-semibold"
                >
                  Eventi
                </button>
                <button 
                  onClick={() => navigate('/bookings')} 
                  className="hover:opacity-80 transition-opacity text-sm sm:text-base font-semibold"
                >
                  Le mie iscrizioni
                </button>
                <button 
                  onClick={() => navigate('/profile')} 
                  className="hover:opacity-80 transition-opacity text-sm sm:text-base font-semibold"
                >
                  Profilo
                </button>
              </>
            ) : (
              // Admin Menu
              <>
                <button 
                  onClick={() => navigate('/admin')} 
                  className="hover:opacity-80 transition-opacity text-sm sm:text-base font-semibold"
                >
                  Dashboard
                </button>
                <button 
                  onClick={() => navigate('/admin/users')} 
                  className="hover:opacity-80 transition-opacity text-sm sm:text-base font-semibold"
                >
                  Utenti
                </button>
                <button 
                  onClick={() => navigate('/admin/events')} 
                  className="hover:opacity-80 transition-opacity text-sm sm:text-base font-semibold"
                >
                  Eventi
                </button>
                <button 
                  onClick={() => navigate('/admin/categories')} 
                  className="hover:opacity-80 transition-opacity text-sm sm:text-base font-semibold"
                >
                  Categorie
                </button>
                <button 
                  onClick={() => navigate('/admin/candidacies')} 
                  className="hover:opacity-80 transition-opacity text-sm sm:text-base font-semibold"
                >
                  Candidature
                </button>
              </>
            )}
            
            <button
              onClick={handleLogout}
              className="bg-white/20 backdrop-blur px-4 py-2 rounded-lg hover:bg-white/30 transition-colors text-sm sm:text-base font-bold"
            >
              Logout
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
};
