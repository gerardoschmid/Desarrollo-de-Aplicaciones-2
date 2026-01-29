import { Outlet, Navigate } from 'react-router-dom';
import AdminSidebar from '../components/AdminSidebar';
import { Bell, Search, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const AdminLayout = () => {
    const { user, loading } = useAuth();

    // Si está cargando, mostrar spinner
    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-slate-50">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
                    <p className="text-slate-600">Cargando panel administrativo...</p>
                </div>
            </div>
        );
    }

    // Validar si hay usuario y es administrador
    if (!user) {
        console.log('AdminLayout: No hay usuario, redirigiendo a login');
        return <Navigate to="/admin-login" replace />;
    }

    // Validar rol de administrador
    if (user.rol !== 'admin' && !user.is_staff) {
        console.log('AdminLayout: Usuario no es administrador:', user);
        return <Navigate to="/admin-login" replace />;
    }

    return (
        <div className="flex min-h-screen bg-slate-50">
            <AdminSidebar />

            <main className="flex-1 overflow-y-auto">
                {/* Header del Top */}
                <header className="bg-white border-b border-slate-200 h-16 flex items-center justify-between px-8 sticky top-0 z-10">
                    <div className="relative w-96">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
                        <input
                            type="text"
                            placeholder="Buscar reservas, habitaciones..."
                            className="w-full bg-slate-100 border-none rounded-lg pl-10 pr-4 py-2 text-sm focus:ring-2 focus:ring-blue-500/20 outline-none"
                        />
                    </div>

                    <div className="flex items-center gap-4">
                        <button className="p-2 text-slate-500 hover:bg-slate-100 rounded-full relative">
                            <Bell size={20} />
                            <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full border-2 border-white"></span>
                        </button>
                        <div className="h-8 w-px bg-slate-200 mx-2"></div>
                        <div className="flex items-center gap-2">
                            <span className="text-sm font-medium text-slate-700">{user?.username}</span>
                            <div className="w-8 h-8 rounded-full bg-slate-200 flex items-center justify-center">
                                <User size={16} className="text-slate-500" />
                            </div>
                        </div>
                    </div>
                </header>

                {/* Contenido de la página */}
                <div className="p-8">
                    <Outlet />
                </div>
            </main>
        </div>
    );
};

export default AdminLayout;
