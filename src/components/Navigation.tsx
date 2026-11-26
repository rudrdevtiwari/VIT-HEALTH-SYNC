import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Activity, ShieldAlert, Users, Stethoscope, LogOut, ShieldCheck } from 'lucide-react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface NavigationProps {
  userRole: string | null;
  setUserRole: (role: string | null) => void;
}

export default function Navigation({ userRole, setUserRole }: NavigationProps) {
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUserRole(null);
    navigate('/login');
  };

  return (
    <nav className="bg-blue-600 text-white shadow-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <Link to="/" className="flex items-center space-x-3 group">
            <div className="bg-white px-2.5 py-1 rounded-lg shadow-sm flex items-center justify-center">
              <img
                src="/vit-bhopal-logo.png"
                alt="VIT Bhopal Logo"
                className="h-8 w-auto object-contain"
              />
            </div>
            <div className="flex flex-col">
              <div className="flex items-center space-x-1.5">
                <span className="font-extrabold text-lg tracking-tight text-white group-hover:text-blue-100 transition-colors">
                  HEALTH SYNC
                </span>
                <span className="bg-blue-800 text-blue-200 text-[10px] font-bold px-1.5 py-0.5 rounded tracking-wide uppercase">
                  Bhopal
                </span>
              </div>
              <span className="text-[10px] text-blue-100 font-medium tracking-wider -mt-0.5">
                Medical & Leave Surveillance
              </span>
            </div>
          </Link>
          <div className="flex space-x-4 items-center">
            {userRole === 'student' && (
              <Link
                to="/student"
                className={cn(
                  'flex items-center space-x-2 px-3 py-2 rounded-md text-sm font-medium transition-colors',
                  location.pathname === '/student'
                    ? 'bg-blue-700 text-white'
                    : 'text-blue-100 hover:bg-blue-500 hover:text-white'
                )}
              >
                <Activity className="w-4 h-4" />
                <span className="hidden sm:inline">Student Portal</span>
              </Link>
            )}
            
            {userRole === 'doctor' && (
              <Link
                to="/doctor"
                className={cn(
                  'flex items-center space-x-2 px-3 py-2 rounded-md text-sm font-medium transition-colors',
                  location.pathname === '/doctor'
                    ? 'bg-blue-700 text-white'
                    : 'text-blue-100 hover:bg-blue-500 hover:text-white'
                )}
              >
                <Stethoscope className="w-4 h-4" />
                <span className="hidden sm:inline">Doctor Dashboard</span>
              </Link>
            )}

            {(userRole === 'parent' || userRole === 'faculty') && (
              <Link
                to={`/${userRole}`}
                className={cn(
                  'flex items-center space-x-2 px-3 py-2 rounded-md text-sm font-medium transition-colors',
                  location.pathname === `/${userRole}`
                    ? 'bg-blue-700 text-white'
                    : 'text-blue-100 hover:bg-blue-500 hover:text-white'
                )}
              >
                <Users className="w-4 h-4" />
                <span className="hidden sm:inline">
                  {userRole === 'parent' ? 'Parent Portal' : 'Faculty Portal'}
                </span>
              </Link>
            )}

            {userRole === 'admin' && (
              <Link
                to="/admin"
                className={cn(
                  'flex items-center space-x-2 px-3 py-2 rounded-md text-sm font-medium transition-colors',
                  location.pathname === '/admin'
                    ? 'bg-blue-700 text-white'
                    : 'text-blue-100 hover:bg-blue-500 hover:text-white'
                )}
              >
                <ShieldCheck className="w-4 h-4" />
                <span className="hidden sm:inline">Admin Central</span>
              </Link>
            )}

            {userRole && (
              <button
                onClick={handleLogout}
                className="flex items-center space-x-2 px-3 py-2 rounded-md text-sm font-medium text-blue-100 hover:bg-blue-500 hover:text-white transition-colors ml-2"
              >
                <LogOut className="w-4 h-4" />
                <span className="hidden sm:inline">Logout</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
