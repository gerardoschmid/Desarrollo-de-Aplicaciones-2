import { Link, useLocation } from 'react-router-dom';
import {
    LayoutDashboard,
    BedDouble,
    CalendarCheck,
    Users,
    Settings,
    LogOut,
    UtensilsCrossed,
    Bell,
    Home,
    Crown
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const AdminSidebar = () => {
    const location = useLocation();
    const { logout, user } = useAuth();

    const menuItems = [
        { title: 'Dashboard', icon: <LayoutDashboard size={20} />, path: '/admin/dashboard' },
        { title: 'Habitaciones', icon: <BedDouble size={20} />, path: '/admin/habitaciones' },
        { title: 'Restaurante', icon: <UtensilsCrossed size={20} />, path: '/admin/restaurante' },
        { title: 'Reservas', icon: <CalendarCheck size={20} />, path: '/admin/reservas' },
        
        // Separador
        { title: 'GESTIÓN', isSeparator: true },
        
        // Gestión de Mesas y Salones
        { title: 'Gestión Mesas', icon: <UtensilsCrossed size={20} />, path: '/admin/gestion/mesas' },
        { title: 'Gestión Salones', icon: <Crown size={20} />, path: '/admin/gestion/salones' },
        
        { title: 'Usuarios', icon: <Users size={20} />, path: '/admin/usuarios' },
    ];

    return (
        <aside className="w-64 bg-slate-900 text-white min-h-screen flex flex-col shadow-xl">
            <div className="p-6 border-b border-slate-800">
                <h2 className="text-2xl font-bold bg-linear-to-r from-blue-400 to-indigo-400 bg-clip-text text-transparent">
                    Hotel Admin
                </h2>
                <p className="text-xs text-slate-500 mt-1 uppercase tracking-widest font-semibold">
                    Panel de Gestión
                </p>
            </div>

            <nav className="flex-1 p-4 space-y-2">
                {menuItems.map((item, index) => {
                    if (item.isSeparator) {
                        return (
                            <div key={index} className="py-2">
                                <p className="text-xs text-slate-500 uppercase tracking-widest font-semibold px-4">
                                    {item.title}
                                </p>
                            </div>
                        );
                    }
                    
                    const isActive = location.pathname === item.path;
                    return (
                        <Link
                            key={item.path}
                            to={item.path}
                            className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${isActive
                                ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/20'
                                : 'text-slate-400 hover:bg-slate-800 hover:text-white'
                                }`}
                        >
                            {item.icon}
                            <span className="font-medium">{item.title}</span>
                        </Link>
                    );
                })}
            </nav>

            <div className="p-4 border-t border-slate-800 space-y-4">
                <div className="flex items-center gap-3 px-2">
                    <div className="w-10 h-10 rounded-full bg-blue-500 flex items-center justify-center font-bold">
                        {user?.username?.charAt(0).toUpperCase() || 'A'}
                    </div>
                    <div className="overflow-hidden">
                        <p className="text-sm font-bold truncate">{user?.username || 'Administrador'}</p>
                        <p className="text-xs text-slate-500 truncate">{user?.email || 'admin@hotel.com'}</p>
                    </div>
                </div>

                <button
                    onClick={logout}
                    className="w-full flex items-center gap-3 px-4 py-3 text-red-400 hover:bg-red-500/10 rounded-xl transition-all"
                >
                    <LogOut size={20} />
                    <span className="font-medium">Cerrar Sesión</span>
                </button>
            </div>
        </aside>
    );
};

export default AdminSidebar;
