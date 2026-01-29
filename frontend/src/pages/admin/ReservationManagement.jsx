import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  Calendar,
  Search,
  Filter,
  ChevronDown,
  Users,
  BedDouble,
  DollarSign,
  CheckCircle,
  XCircle,
  AlertCircle,
  Clock,
  Mail,
  Phone,
  Eye,
  Edit,
  Download,
  RefreshCw,
  Trash2,
  UtensilsCrossed,
  Crown
} from 'lucide-react';
import api from '../../api/axios';
import { useAuth } from '../../context/AuthContext';

const ReservationManagement = () => {
  const { user } = useAuth();
  const [reservations, setReservations] = useState([]);
  const [reservasMesas, setReservasMesas] = useState([]);
  const [reservasSalones, setReservasSalones] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterDate, setFilterDate] = useState('all');
  const [showFilters, setShowFilters] = useState(false);
  const [selectedReservation, setSelectedReservation] = useState(null);
  const [activeTab, setActiveTab] = useState('todas'); // todas, habitaciones, restaurante, salones

  useEffect(() => {
    fetchAllReservations();
  }, []);

  const fetchAllReservations = async () => {
    try {
      setLoading(true);
      
      // Fetch todas las reservas en paralelo
      const [habitacionesRes, mesasRes, salonesRes] = await Promise.all([
        api.get('/api/reservas-habitacion/'),
        api.get('/api/reservas-restaurante/reservas/'),
        api.get('/api/reservas-salon/reservas/')
      ]);

      const habitaciones = habitacionesRes.data.results || habitacionesRes.data || [];
      const mesas = mesasRes.data.results || mesasRes.data || [];
      const salones = salonesRes.data.results || salonesRes.data || [];

      // DEBUG: Log de datos recibidos
      console.log('=== DEBUG: Datos de APIs ===');
      console.log('Habitaciones:', habitaciones.length, habitaciones);
      console.log('Mesas:', mesas.length, mesas);
      console.log('Salones:', salones.length, salones);

      // Unificar todas las reservas en una sola estructura
      const unifiedReservations = [
        ...habitaciones.map(h => ({
          id: `habitacion_${h.id}`,
          tipo: 'habitacion',
          codigo: h.codigo_confirmacion,
          cliente: h.usuario?.username || 'Sin usuario',
          email: h.usuario?.email || '',
          fecha: h.fecha_checkin,
          fecha_fin: h.fecha_checkout,
          descripcion: `Habitación ${h.habitacion?.numero_habitacion || 'N/A'} - ${h.huespedes} huésped${h.huespedes !== 1 ? 'es' : ''}`,
          estado: h.estado,
          total: h.total || 0,
          fecha_creacion: h.fecha_creacion,
          datos_originales: h
        })),
        ...mesas.map(m => ({
          id: `mesa_${m.id}`,
          tipo: 'restaurante',
          codigo: m.codigo_reserva,
          cliente: m.usuario?.username || 'Sin usuario',
          email: m.usuario?.email || '',
          fecha: m.fecha_reserva,
          fecha_fin: null,
          descripcion: `Mesa ${m.mesa?.numero_mesa || 'N/A'} - ${m.cantidad_personas} personas`,
          estado: m.estado,
          total: m.total_reserva || 0,
          fecha_creacion: m.fecha_creacion,
          datos_originales: m
        })),
        ...salones.map(s => ({
          id: `salon_${s.id}`,
          tipo: 'salon',
          codigo: s.codigo_evento,
          cliente: s.usuario?.username || 'Sin usuario',
          email: s.usuario?.email || '',
          fecha: s.fecha_evento,
          fecha_fin: null,
          descripcion: `Salón ${s.salon?.nombre || 'N/A'} - ${s.cantidad_invitados} invitados`,
          estado: s.estado,
          total: s.total_reserva || 0,
          fecha_creacion: s.fecha_creacion,
          datos_originales: s
        }))
      ];

      // Ordenar por fecha (más reciente primero)
      unifiedReservations.sort((a, b) => new Date(b.fecha_creacion) - new Date(a.fecha_creacion));

      // DEBUG: Log de datos unificados
      console.log('=== DEBUG: Reservas Unificadas ===');
      console.log('Total unificadas:', unifiedReservations.length);
      console.log('Por tipo:', {
        habitaciones: unifiedReservations.filter(r => r.tipo === 'habitacion').length,
        restaurante: unifiedReservations.filter(r => r.tipo === 'restaurante').length,
        salon: unifiedReservations.filter(r => r.tipo === 'salon').length
      });
      console.log('Muestra de datos:', unifiedReservations.slice(0, 3));

      setReservations(unifiedReservations);
      setReservasMesas(mesas);
      setReservasSalones(salones);
      
    } catch (error) {
      console.error('=== ERROR: Detalles del problema ===');
      console.error('Error completo:', error);
      console.error('Response de habitaciones:', error.response?.data || 'No response data');
      console.error('Response de mesas:', error.response?.data || 'No response data');
      console.error('Response de salones:', error.response?.data || 'No response data');
      console.error('Status:', error.response?.status);
      console.error('Headers:', error.response?.headers);
      
      setReservations([]);
      setReservasMesas([]);
      setReservasSalones([]);
    } finally {
      setLoading(false);
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'confirmada':
        return <CheckCircle className="w-4 h-4 text-green-500" />;
      case 'pendiente':
        return <Clock className="w-4 h-4 text-orange-500" />;
      case 'cancelada':
        return <XCircle className="w-4 h-4 text-red-500" />;
      case 'completada':
        return <CheckCircle className="w-4 h-4 text-blue-500" />;
      default:
        return <AlertCircle className="w-4 h-4 text-gray-500" />;
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'confirmada':
        return 'bg-green-100 text-green-800';
      case 'pendiente':
        return 'bg-orange-100 text-orange-800';
      case 'cancelada':
        return 'bg-red-100 text-red-800';
      case 'completada':
        return 'bg-blue-100 text-blue-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getOTPStatus = (reservation) => {
    if (reservation.otp_verificado) {
      return { icon: <CheckCircle className="w-4 h-4 text-green-500" />, text: 'Verificado', color: 'text-green-600' };
    } else if (reservation.codigo_otp && reservation.otp_expira) {
      return { icon: <Clock className="w-4 h-4 text-orange-500" />, text: 'Pendiente', color: 'text-orange-600' };
    }
    return { icon: <AlertCircle className="w-4 h-4 text-gray-500" />, text: 'Sin OTP', color: 'text-gray-500' };
  };

  const formatDate = (dateString) => {
    if (!dateString) return '-';
    const date = new Date(dateString);
    return date.toLocaleDateString('es-ES', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    });
  };

  const formatDateTime = (dateString) => {
    if (!dateString) return '-';
    const date = new Date(dateString);
    return date.toLocaleDateString('es-ES', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const calculateNights = (checkin, checkout) => {
    if (!checkin || !checkout) return 0;
    const start = new Date(checkin);
    const end = new Date(checkout);
    const diffTime = Math.abs(end - start);
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  };

  const handleDeleteReservation = async (reservationId) => {
    if (window.confirm('¿Estás seguro de que deseas eliminar esta reserva? Esta acción no se puede deshacer.')) {
      try {
        await api.delete(`/api/reservas-habitacion/${reservationId}/`);

        // Actualizar estado localmente para feedback inmediato
        setReservations(prev => prev.filter(r => r.id !== reservationId));

        if (selectedReservation && selectedReservation.id === reservationId) {
          setSelectedReservation(null); // Cerrar modal si estaba abierto
        }
      } catch (error) {
        console.error('Error eliminando reserva:', error);
        alert('Error al eliminar la reserva. Intente nuevamente.');
      }
    }
  };

  // Filtrar reservas según pestaña activa y filtros
  const getFilteredReservations = () => {
    let filtered = Array.isArray(reservations) ? reservations.filter(reservation => {
      const matchesSearch =
        reservation.codigo?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        reservation.cliente?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        reservation.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        reservation.descripcion?.toLowerCase().includes(searchTerm.toLowerCase());

      const matchesStatus = filterStatus === 'all' || reservation.estado === filterStatus;

      // Solo mostrar reservas que tienen un usuario asociado (reservas de clientes)
      // Solo filtramos si NO es admin. Si es admin, mostramos todo.
      const isClientReservation = user?.rol === 'admin' || user?.rol === 'recepcionista' || reservation.cliente !== 'Sin usuario';

      let matchesDate = true;
      if (filterDate === 'today') {
        const today = new Date().toDateString();
        matchesDate = new Date(reservation.fecha).toDateString() === today;
      } else if (filterDate === 'week') {
        const now = new Date();
        const weekFromNow = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
        matchesDate = new Date(reservation.fecha) >= now && new Date(reservation.fecha) <= weekFromNow;
      } else if (filterDate === 'month') {
        const now = new Date();
        const monthFromNow = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
        matchesDate = new Date(reservation.fecha) >= now && new Date(reservation.fecha) <= monthFromNow;
      }

      return matchesSearch && matchesStatus && matchesDate && isClientReservation;
    }) : [];

    // Filtrar por tipo según pestaña activa
    if (activeTab === 'todas') {
      return filtered;
    } else if (activeTab === 'habitaciones') {
      return filtered.filter(r => r.tipo === 'habitacion');
    } else if (activeTab === 'mesas') {
      return filtered.filter(r => r.tipo === 'restaurante');
    } else if (activeTab === 'salones') {
      return filtered.filter(r => r.tipo === 'salon');
    }

    return filtered;
  };

  const filteredReservations = getFilteredReservations();

  // Estadísticas
  const stats = {
    total: reservations.length,
    pendientes: reservations.filter(r => r.estado === 'pendiente').length,
    confirmadas: reservations.filter(r => r.estado === 'confirmada').length,
    canceladas: reservations.filter(r => r.estado === 'cancelada').length,
    completadas: reservations.filter(r => r.estado === 'completada').length,
    ingresos: reservations.reduce((sum, r) => sum + parseFloat(r.total || 0), 0),
    habitaciones: reservations.filter(r => r.tipo === 'habitacion').length,
    restaurante: reservations.filter(r => r.tipo === 'restaurante').length,
    salones: reservations.filter(r => r.tipo === 'salon').length
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Gestión de Reservas</h1>
          <p className="text-slate-500 mt-1">Administra todas las reservaciones del hotel</p>
        </div>
        <button
          onClick={fetchAllReservations}
          className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
        >
          <RefreshCw className="w-4 h-4" />
          Actualizar
        </button>
      </div>

      {/* Pestañas de Navegación */}
      <div className="bg-white rounded-lg border border-slate-200 p-1">
        <div className="flex space-x-1">
          <button
            onClick={() => setActiveTab('todas')}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-all ${
              activeTab === 'todas'
                ? 'bg-blue-600 text-white'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Calendar className="w-4 h-4" />
            Todas las Reservas
            <span className="bg-white/20 px-2 py-0.5 rounded-full text-xs">
              {reservations.length}
            </span>
          </button>
          
          <button
            onClick={() => setActiveTab('habitaciones')}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-all ${
              activeTab === 'habitaciones'
                ? 'bg-blue-600 text-white'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <BedDouble className="w-4 h-4" />
            Habitaciones
            <span className="bg-white/20 px-2 py-0.5 rounded-full text-xs">
              {stats.habitaciones}
            </span>
          </button>
          
          <button
            onClick={() => setActiveTab('mesas')}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-all ${
              activeTab === 'mesas'
                ? 'bg-blue-600 text-white'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <UtensilsCrossed className="w-4 h-4" />
            Restaurante
            <span className="bg-white/20 px-2 py-0.5 rounded-full text-xs">
              {stats.restaurante}
            </span>
          </button>
          
          <button
            onClick={() => setActiveTab('salones')}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-all ${
              activeTab === 'salones'
                ? 'bg-blue-600 text-white'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Crown className="w-4 h-4" />
            Salones
            <span className="bg-white/20 px-2 py-0.5 rounded-full text-xs">
              {stats.salones}
            </span>
          </button>
        </div>
      </div>

      {/* Estadísticas */}
      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-4">
        <div className="bg-white p-4 rounded-lg border border-slate-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-500">Total</p>
              <p className="text-2xl font-bold text-slate-900">{stats.total}</p>
            </div>
            <Calendar className="w-8 h-8 text-blue-500" />
          </div>
        </div>

        <div className="bg-white p-4 rounded-lg border border-slate-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-500">Pendientes</p>
              <p className="text-2xl font-bold text-orange-600">{stats.pendientes}</p>
            </div>
            <Clock className="w-8 h-8 text-orange-500" />
          </div>
        </div>

        <div className="bg-white p-4 rounded-lg border border-slate-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-500">Confirmadas</p>
              <p className="text-2xl font-bold text-green-600">{stats.confirmadas}</p>
            </div>
            <CheckCircle className="w-8 h-8 text-green-500" />
          </div>
        </div>

        <div className="bg-white p-4 rounded-lg border border-slate-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-500">Canceladas</p>
              <p className="text-2xl font-bold text-red-600">{stats.canceladas}</p>
            </div>
            <XCircle className="w-8 h-8 text-red-500" />
          </div>
        </div>

        <div className="bg-white p-4 rounded-lg border border-slate-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-500">Completadas</p>
              <p className="text-2xl font-bold text-blue-600">{stats.completadas}</p>
            </div>
            <CheckCircle className="w-8 h-8 text-blue-500" />
          </div>
        </div>

        <div className="bg-white p-4 rounded-lg border border-slate-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-500">Ingresos</p>
              <p className="text-2xl font-bold text-green-600">${stats.ingresos.toFixed(2)}</p>
            </div>
            <DollarSign className="w-8 h-8 text-green-500" />
          </div>
        </div>
      </div>

      {/* Filtros */}
      <div className="bg-white p-4 rounded-lg border border-slate-200">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-4 h-4" />
              <input
                type="text"
                placeholder="Buscar reserva..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          <button
            onClick={() => setShowFilters(!showFilters)}
            className="flex items-center gap-2 px-4 py-2 border border-slate-200 rounded-lg hover:bg-slate-50"
          >
            <Filter className="w-4 h-4" />
            Filtros
            <ChevronDown className={`w-4 h-4 transform transition-transform ${showFilters ? 'rotate-180' : ''}`} />
          </button>
        </div>

        {showFilters && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">Todos los estados</option>
              <option value="pendiente">Pendiente</option>
              <option value="confirmada">Confirmada</option>
              <option value="cancelada">Cancelada</option>
              <option value="completada">Completada</option>
            </select>

            <select
              value={filterDate}
              onChange={(e) => setFilterDate(e.target.value)}
              className="px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">Todas las fechas</option>
              <option value="today">Hoy</option>
              <option value="week">Esta semana</option>
              <option value="month">Este mes</option>
            </select>
          </div>
        )}
      </div>

      {/* Lista de Reservas */}
      <div className="bg-white rounded-lg border border-slate-200 overflow-hidden">
        {loading ? (
          <div className="p-8 text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
            <p className="mt-2 text-slate-500">Cargando reservas...</p>
          </div>
        ) : filteredReservations.length === 0 ? (
          <div className="p-8 text-center text-slate-500">
            <Calendar className="w-12 h-12 mx-auto mb-4 text-slate-300" />
            <p>No se encontraron reservas</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-slate-50 border-b border-slate-200">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Tipo</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Código</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Cliente</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Descripción</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Fecha</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Estado</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Total</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Acciones</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-slate-200">
                {filteredReservations.map((reservation) => {
                  const getTipoIcon = (tipo) => {
                    switch (tipo) {
                      case 'habitacion':
                        return <BedDouble className="w-4 h-4 text-blue-500" />;
                      case 'restaurante':
                        return <UtensilsCrossed className="w-4 h-4 text-orange-500" />;
                      case 'salon':
                        return <Crown className="w-4 h-4 text-purple-500" />;
                      default:
                        return <Calendar className="w-4 h-4 text-gray-500" />;
                    }
                  };

                  const getTipoColor = (tipo) => {
                    switch (tipo) {
                      case 'habitacion':
                        return 'bg-blue-100 text-blue-800';
                      case 'restaurante':
                        return 'bg-orange-100 text-orange-800';
                      case 'salon':
                        return 'bg-purple-100 text-purple-800';
                      default:
                        return 'bg-gray-100 text-gray-800';
                    }
                  };

                  return (
                    <motion.tr
                      key={reservation.id}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="hover:bg-slate-50"
                    >
                      <td className="px-4 py-4 whitespace-nowrap">
                        <span className={`inline-flex items-center gap-1 px-2 py-1 text-xs font-medium rounded-full ${getTipoColor(reservation.tipo)}`}>
                          {getTipoIcon(reservation.tipo)}
                          {reservation.tipo === 'habitacion' ? 'Habitación' :
                           reservation.tipo === 'restaurante' ? 'Restaurante' : 'Salón'}
                        </span>
                      </td>
                      <td className="px-4 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-slate-900">
                          {reservation.codigo || `#${reservation.id}`}
                        </div>
                        <div className="text-xs text-slate-500">
                          {formatDateTime(reservation.fecha_creacion)}
                        </div>
                      </td>
                      <td className="px-4 py-4 whitespace-nowrap">
                        <div className="text-sm text-slate-900">
                          {reservation.cliente}
                        </div>
                        <div className="text-xs text-slate-500">
                          {reservation.email || '-'}
                        </div>
                        <div className="text-xs text-slate-400">
                          Usuario: {reservation.datos_originales.usuario?.username || 'N/A'}
                        </div>
                      </td>
                      <td className="px-4 py-4">
                        <div className="text-sm text-slate-900 max-w-xs">
                          {reservation.descripcion}
                        </div>
                      </td>
                      <td className="px-4 py-4 whitespace-nowrap">
                        <div className="text-sm text-slate-900">
                          {formatDate(reservation.fecha)}
                          {reservation.fecha_fin && ` - ${formatDate(reservation.fecha_fin)}`}
                        </div>
                        <div className="text-xs text-slate-500">
                          {formatDateTime(reservation.fecha)}
                        </div>
                      </td>
                      <td className="px-4 py-4 whitespace-nowrap">
                        <span className={`inline-flex items-center gap-1 px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(reservation.estado)}`}>
                          {getStatusIcon(reservation.estado)}
                          {reservation.estado === 'pendiente' ? 'Pendiente' :
                            reservation.estado === 'confirmada' ? 'Confirmada' :
                              reservation.estado === 'cancelada' ? 'Cancelada' : 'Completada'}
                        </span>
                      </td>
                      <td className="px-4 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-slate-900">
                          ${parseFloat(reservation.total || 0).toFixed(2)}
                        </div>
                      </td>
                      <td className="px-4 py-4 whitespace-nowrap text-sm font-medium">
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => setSelectedReservation(reservation)}
                            className="text-slate-400 hover:text-slate-600"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDeleteReservation(reservation.id)}
                            className="text-red-500 hover:text-red-700"
                            title="Eliminar Reserva"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </motion.tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modal Ver Detalles */}
      {selectedReservation && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-lg p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto"
          >
            <div className="flex justify-between items-start mb-6">
              <h2 className="text-xl font-bold text-slate-900">Detalles de Reserva</h2>
              <button
                onClick={() => setSelectedReservation(null)}
                className="text-slate-400 hover:text-slate-600"
              >
                <XCircle className="w-5 h-5" />
              </button>
            </div>

            {/* Unique ID Highlight */}
            <div className="bg-slate-100 p-3 rounded-lg flex justify-between items-center mb-6">
              <div>
                <span className="text-xs uppercase font-bold text-slate-500 block">ID Interno de Base de Datos</span>
                <span className="font-mono text-sm text-slate-700">#{selectedReservation.id}</span>
              </div>
              <div>
                <span className="text-xs uppercase font-bold text-slate-500 block">Identificador Único (UUID)</span>
                <span className="font-mono text-sm text-slate-700">{selectedReservation.codigo_confirmacion}</span>
              </div>
            </div>

            <div className="space-y-6">
              {/* Información Principal */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div>
                    <h3 className="text-lg font-semibold text-slate-900 mb-3">Información de Reserva</h3>
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span className="text-sm text-slate-500">Tipo:</span>
                        <span className={`inline-flex items-center gap-1 px-2 py-1 text-xs font-medium rounded-full ${
                          selectedReservation.tipo === 'habitacion' ? 'bg-blue-100 text-blue-800' :
                          selectedReservation.tipo === 'restaurante' ? 'bg-orange-100 text-orange-800' :
                          'bg-purple-100 text-purple-800'
                        }`}>
                          {selectedReservation.tipo === 'habitacion' ? 'Habitación' :
                           selectedReservation.tipo === 'restaurante' ? 'Restaurante' : 'Salón'}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm text-slate-500">Código:</span>
                        <span className="font-medium">{selectedReservation.codigo || `#${selectedReservation.id}`}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm text-slate-500">Estado:</span>
                        <span className={`inline-flex items-center gap-1 px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(selectedReservation.estado)}`}>
                          {getStatusIcon(selectedReservation.estado)}
                          {selectedReservation.estado === 'pendiente' ? 'Pendiente' :
                            selectedReservation.estado === 'confirmada' ? 'Confirmada' :
                              selectedReservation.estado === 'cancelada' ? 'Cancelada' : 'Completada'}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm text-slate-500">Creación:</span>
                        <span className="font-medium">{formatDateTime(selectedReservation.fecha_creacion)}</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <div>
                    <h3 className="text-lg font-semibold text-slate-900 mb-3">Información del Cliente</h3>
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <Users className="w-4 h-4 text-slate-400" />
                        <span className="font-medium">{selectedReservation.cliente}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Mail className="w-4 h-4 text-slate-400" />
                        <span className="text-sm">{selectedReservation.email || '-'}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-slate-500">Usuario:</span>
                        <span className="font-mono text-sm text-slate-700">{selectedReservation.datos_originales.usuario?.username || 'N/A'}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Detalles de la Reserva */}
              <div>
                <h3 className="text-lg font-semibold text-slate-900 mb-3">Detalles de la Reserva</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="bg-slate-50 p-4 rounded-lg">
                    <div className="flex items-center gap-2 mb-2">
                      <Calendar className="w-4 h-4 text-slate-400" />
                      <span className="text-sm text-slate-500">Descripción</span>
                    </div>
                    <p className="font-medium">{selectedReservation.descripcion}</p>
                  </div>

                  <div className="bg-slate-50 p-4 rounded-lg">
                    <div className="flex items-center gap-2 mb-2">
                      <Calendar className="w-4 h-4 text-slate-400" />
                      <span className="text-sm text-slate-500">Fecha</span>
                    </div>
                    <p className="font-medium">{formatDate(selectedReservation.fecha)}</p>
                    {selectedReservation.fecha_fin && (
                      <p className="text-sm text-slate-500">hasta {formatDate(selectedReservation.fecha_fin)}</p>
                    )}
                    <p className="text-sm text-slate-500">
                      {formatDateTime(selectedReservation.fecha)}
                    </p>
                  </div>

                  <div className="bg-slate-50 p-4 rounded-lg">
                    <div className="flex items-center gap-2 mb-2">
                      <DollarSign className="w-4 h-4 text-slate-400" />
                      <span className="text-sm text-slate-500">Total</span>
                    </div>
                    <p className="font-medium text-lg">${parseFloat(selectedReservation.total || 0).toFixed(2)}</p>
                  </div>

                  <div className="bg-slate-50 p-4 rounded-lg">
                    <div className="flex items-center gap-2 mb-2">
                      <Eye className="w-4 h-4 text-slate-400" />
                      <span className="text-sm text-slate-500">ID Interno</span>
                    </div>
                    <p className="font-medium font-mono">{selectedReservation.id}</p>
                  </div>
                </div>
              </div>

              {/* Acciones del Modal */}
              <div className="border-t border-slate-200 pt-6 mt-6 flex justify-end gap-3">
                <button
                  onClick={() => handleDeleteReservation(selectedReservation.id)}
                  className="flex items-center gap-2 bg-red-50 text-red-600 hover:bg-red-100 px-4 py-2 rounded-lg transition-colors font-medium text-sm"
                >
                  <Trash2 className="w-4 h-4" />
                  Eliminar Reserva
                </button>
                <button
                  onClick={() => setSelectedReservation(null)}
                  className="bg-slate-900 text-white hover:bg-slate-800 px-6 py-2 rounded-lg transition-colors font-medium text-sm"
                >
                  Cerrar
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
};

export default ReservationManagement;
