import { motion } from 'framer-motion';
import { Users, Calendar, BedDouble, TrendingUp, ArrowUpRight } from 'lucide-react';

const AdminDashboard = () => {
    const stats = [
        { title: 'Usuarios Registrados', value: '124', icon: <Users className="text-blue-600" />, trend: '+12%', color: 'bg-blue-50' },
        { title: 'Reservas Activas', value: '45', icon: <Calendar className="text-purple-600" />, trend: '+5%', color: 'bg-purple-50' },
        { title: 'Habitaciones Ocupadas', value: '18/25', icon: <BedDouble className="text-emerald-600" />, trend: '72%', color: 'bg-emerald-50' },
        { title: 'Ingresos Mensuales', value: '$12,450', icon: <TrendingUp className="text-amber-600" />, trend: '+18%', color: 'bg-amber-50' },
    ];

    return (
        <div className="space-y-8">
            <div>
                <h1 className="text-3xl font-bold text-slate-900 border-none outline-none">Panel de Resumen</h1>
                <p className="text-slate-500 mt-1">Bienvenido de nuevo, esto es lo que está pasando hoy.</p>
            </div>

            {/* Tarjetas de Estadísticas */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {stats.map((stat, index) => (
                    <motion.div
                        key={index}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.1 }}
                        className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 hover:shadow-md transition-shadow"
                    >
                        <div className="flex justify-between items-start">
                            <div className={`p-3 rounded-2xl ${stat.color}`}>
                                {stat.icon}
                            </div>
                            <span className="flex items-center text-xs font-bold text-emerald-600 bg-emerald-50 px-2 py-1 rounded-lg">
                                <ArrowUpRight size={14} className="mr-1" /> {stat.trend}
                            </span>
                        </div>
                        <div className="mt-4">
                            <p className="text-slate-500 text-sm font-medium">{stat.title}</p>
                            <h3 className="text-2xl font-bold text-slate-900 mt-1">{stat.value}</h3>
                        </div>
                    </motion.div>
                ))}
            </div>

            {/* Espacio para Gráfico (Mockup visual premium) */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 bg-white p-8 rounded-3xl border border-slate-100 shadow-sm relative overflow-hidden">
                    <h3 className="text-lg font-bold text-slate-900 mb-6 font-primary">Ocupación de la Semana</h3>
                    <div className="h-64 flex items-end justify-between gap-2">
                        {[40, 70, 45, 90, 65, 80, 50].map((height, i) => (
                            <motion.div
                                key={i}
                                initial={{ height: 0 }}
                                animate={{ height: `${height}%` }}
                                className="w-full bg-blue-500/10 rounded-t-xl relative group"
                            >
                                <div className="absolute inset-x-0 bottom-0 bg-blue-600 rounded-t-xl transition-all h-1/2 group-hover:h-full"></div>
                            </motion.div>
                        ))}
                    </div>
                    <div className="flex justify-between mt-4 text-xs text-slate-400 font-medium px-2">
                        <span>Lun</span><span>Mar</span><span>Mie</span><span>Jue</span><span>Vie</span><span>Sab</span><span>Dom</span>
                    </div>
                </div>

                <div className="bg-slate-900 p-8 rounded-3xl text-white shadow-xl flex flex-col justify-between">
                    <div>
                        <h3 className="text-lg font-bold">Estado del Hotel</h3>
                        <p className="text-slate-400 text-sm mt-2">Capacidad máxima optimizada.</p>
                    </div>
                    <div className="py-8 text-center">
                        <div className="inline-block relative">
                            <svg className="w-32 h-32 transform -rotate-90">
                                <circle cx="64" cy="64" r="58" stroke="currentColor" strokeWidth="8" fill="transparent" className="text-slate-800" />
                                <circle cx="64" cy="64" r="58" stroke="currentColor" strokeWidth="8" fill="transparent" strokeDasharray="364.4" strokeDashoffset="91.1" className="text-blue-500" />
                            </svg>
                            <div className="absolute inset-0 flex flex-col items-center justify-center">
                                <span className="text-2xl font-bold">75%</span>
                                <span className="text-[10px] text-slate-400 uppercase">Lleno</span>
                            </div>
                        </div>
                    </div>
                    <button className="w-full py-3 bg-white/10 hover:bg-white/20 rounded-xl text-sm font-semibold transition-all">
                        Ver Reporte Detallado
                    </button>
                </div>
            </div>
        </div>
    );
};

export default AdminDashboard;
