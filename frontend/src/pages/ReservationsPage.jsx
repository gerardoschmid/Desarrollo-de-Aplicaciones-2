import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import Navigation from '../components/Navigation';
import { Calendar, Clock, User, CheckCircle, XCircle, AlertCircle, RefreshCw, Eye, Trash2 } from 'lucide-react';
import { motion } from 'framer-motion';
import api from '../api/axios';

const ReservationsPage = () => {
  const { user } = useAuth();
  const [reservations, setReservations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedReservation, setSelectedReservation] = useState(null);
  const [showDetails, setShowDetails] = useState(false);

  useEffect(() => {
    fetchUserReservations();
  }, []);

  const fetchUserReservations = async () => {
    try {
      setLoading(true);
      const response = await api.get('/api/reservas-habitacion/');
      const allReservations = response.data.results || response.data;
      // Filtrar adicionalmente en el frontend para mayor seguridad
      const activeReservations = allReservations.filter(r => r.estado !== 'cancelada');
      setReservations(activeReservations);
    } catch (error) {
      console.error('Error obteniendo reservaciones:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (estado) => {
    switch (estado) {
      case 'confirmada':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'pendiente':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'cancelada':
        return 'bg-red-100 text-red-800 border-red-200';
      case 'completada':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getStatusIcon = (estado) => {
    switch (estado) {
      case 'confirmada':
        return <CheckCircle className="w-4 h-4" />;
      case 'pendiente':
        return <AlertCircle className="w-4 h-4" />;
      case 'cancelada':
        return <XCircle className="w-4 h-4" />;
      case 'completada':
        return <CheckCircle className="w-4 h-4" />;
      default:
        return <Clock className="w-4 h-4" />;
    }
  };

  const formatDate = (dateString) => {
    const options = { year: 'numeric', month: 'long', day: 'numeric' };
    return new Date(dateString).toLocaleDateString('es-ES', options);
  };

  const calculateNights = (checkin, checkout) => {
    const start = new Date(checkin);
    const end = new Date(checkout);
    const diffTime = Math.abs(end - start);
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  };

  const handleDeleteReservation = async (reservationId) => {
    if (!window.confirm('¿Estás seguro de ELIMINAR esta reserva? Esta acción no se puede deshacer.')) return;

    try {
      // Eliminar la reserva usando el método DELETE
      await api.delete(`/api/reservas-habitacion/${reservationId}/`);
      
      // Eliminar inmediatamente de la lista para mejor UX
      setReservations(prev => prev.filter(r => r.id !== reservationId));
      
    } catch (error) {
      console.error('Error eliminando reserva:', error);
      alert('Error al eliminar la reserva. Por favor intenta nuevamente.');
    }
  };

  const handleCancelReservation = async (reservationId) => {
    if (!window.confirm('¿Estás seguro de cancelar esta reserva?')) return;

    try {
      await api.patch(`/api/reservas-habitacion/${reservationId}/`, {
        estado: 'cancelada'
      });
      fetchUserReservations(); // Refresh list
    } catch (error) {
      console.error('Error cancelando reserva:', error);
      alert('Error al cancelar la reserva');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50">
        <Navigation />
        <div className="flex items-center justify-center py-20">
          <div className="text-center">
            <RefreshCw className="w-8 h-8 animate-spin text-primary mx-auto mb-4" />
            <p className="text-slate-600">Cargando tus reservaciones...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <Navigation />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h1 className="text-3xl font-bold text-slate-900 mb-2">
            Mis Reservaciones
          </h1>
          <p className="text-slate-600">
            Gestiona y revisa el estado de todas tus reservaciones en Hotel Indigo
          </p>
        </motion.div>

        {/* Reservations Grid */}
        {reservations.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-12"
          >
            <Calendar className="w-16 h-16 text-slate-300 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-slate-700 mb-2">
              No tienes reservaciones aún
            </h3>
            <p className="text-slate-500 mb-6">
              Cuando reserves una habitación, aparecerá aquí
            </p>
            <button
              onClick={() => window.location.href = '/reservar'}
              className="bg-primary text-white px-6 py-3 rounded-lg hover:bg-primary/90 transition-colors"
            >
              Explorar Habitaciones
            </button>
          </motion.div>
        ) : (
          <div className="space-y-4">
            {reservations.map((reservation, index) => (
              <motion.div
                key={reservation.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                className="bg-white rounded-lg shadow-sm border border-slate-200 overflow-hidden hover:shadow-md transition-shadow"
              >
                <div className="p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-3">
                        <span className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-sm font-medium border ${getStatusColor(reservation.estado)}`}>
                          {getStatusIcon(reservation.estado)}
                          {reservation.estado.charAt(0).toUpperCase() + reservation.estado.slice(1)}
                        </span>
                        <h3 className="text-lg font-semibold text-slate-900">
                          Habitación {reservation.numero_habitacion || 'N/A'}
                        </h3>
                      </div>
                      
                      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-3 text-sm">
                        <div className="flex items-center gap-2">
                          <Calendar className="w-4 h-4 text-slate-400" />
                          <div>
                            <div className="text-xs text-slate-500">Check-in</div>
                            <div className="font-medium">{formatDate(reservation.fecha_checkin)}</div>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <Calendar className="w-4 h-4 text-slate-400" />
                          <div>
                            <div className="text-xs text-slate-500">Check-out</div>
                            <div className="font-medium">{formatDate(reservation.fecha_checkout)}</div>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <Clock className="w-4 h-4 text-slate-400" />
                          <div>
                            <div className="text-xs text-slate-500">Noches</div>
                            <div className="font-medium">{calculateNights(reservation.fecha_checkin, reservation.fecha_checkout)}</div>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <User className="w-4 h-4 text-slate-400" />
                          <div>
                            <div className="text-xs text-slate-500">Huéspedes</div>
                            <div className="font-medium">{reservation.huespedes}</div>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="w-4 h-4 text-slate-400">@</span>
                          <div>
                            <div className="text-xs text-slate-500">Cliente</div>
                            <div className="font-medium text-xs">{reservation.usuario?.username || user?.username || 'N/A'}</div>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="w-4 h-4 text-slate-400">$</span>
                          <div>
                            <div className="text-xs text-slate-500">Total</div>
                            <div className="font-medium">${parseFloat(reservation.total || 0).toFixed(2)}</div>
                          </div>
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-2 ml-4">
                      <button
                        onClick={() => {
                          setSelectedReservation(reservation);
                          setShowDetails(true);
                        }}
                        className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
                        title="Ver detalles"
                      >
                        <Eye className="w-5 h-5" />
                      </button>
                      <button
                        onClick={() => handleDeleteReservation(reservation.id)}
                        className="p-2 text-red-500 hover:text-red-700 hover:bg-red-50 rounded-lg transition-colors"
                        title="Eliminar reserva"
                      >
                        <Trash2 className="w-5 h-5" />
                      </button>
                    </div>
                  </div>
                  
                  {reservation.estado === 'pendiente' && (
                    <div className="mt-3 pt-3 border-t border-slate-100">
                      <button
                        onClick={() => handleCancelReservation(reservation.id)}
                        className="bg-red-50 text-red-600 px-4 py-2 rounded-lg hover:bg-red-100 transition-colors text-sm font-medium"
                      >
                        Cancelar Reserva
                      </button>
                    </div>
                  )}
                </div>
              </motion.div>
            ))}
          </div>
        )}

        {/* Details Modal */}
        {showDetails && selectedReservation && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50"
            onClick={() => setShowDetails(false)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="p-6 border-b border-slate-100">
                <div className="flex items-center justify-between">
                  <h2 className="text-2xl font-bold text-slate-900">
                    Detalles de Reserva
                  </h2>
                  <button
                    onClick={() => setShowDetails(false)}
                    className="text-slate-400 hover:text-slate-600"
                  >
                    <XCircle className="w-6 h-6" />
                  </button>
                </div>
              </div>

              <div className="p-6 space-y-6">
                {/* Status */}
                <div className="flex items-center gap-3">
                  <span className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium border ${getStatusColor(selectedReservation.estado)}`}>
                    {getStatusIcon(selectedReservation.estado)}
                    {selectedReservation.estado.charAt(0).toUpperCase() + selectedReservation.estado.slice(1)}
                  </span>
                </div>

                {/* Reservation Info */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm text-slate-500">Código de Confirmación</label>
                    <p className="font-mono text-slate-900">{selectedReservation.codigo_confirmacion}</p>
                  </div>
                  <div>
                    <label className="text-sm text-slate-500">Nombre del Cliente</label>
                    <p className="font-mono text-slate-900">{selectedReservation.usuario?.username || user?.username || 'N/A'}</p>
                  </div>
                  <div>
                    <label className="text-sm text-slate-500">Correo Electrónico</label>
                    <p className="font-mono text-slate-900">{selectedReservation.usuario?.email || user?.email || 'N/A'}</p>
                  </div>
                  <div>
                    <label className="text-sm text-slate-500">Habitación</label>
                    <p className="text-slate-900">{selectedReservation.numero_habitacion || 'N/A'}</p>
                  </div>
                  <div>
                    <label className="text-sm text-slate-500">Check-in</label>
                    <p className="text-slate-900">{formatDate(selectedReservation.fecha_checkin)}</p>
                  </div>
                  <div>
                    <label className="text-sm text-slate-500">Check-out</label>
                    <p className="text-slate-900">{formatDate(selectedReservation.fecha_checkout)}</p>
                  </div>
                  <div>
                    <label className="text-sm text-slate-500">Huéspedes</label>
                    <p className="text-slate-900">{selectedReservation.huespedes}</p>
                  </div>
                  <div>
                    <label className="text-sm text-slate-500">Total</label>
                    <p className="text-2xl font-bold text-slate-900">
                      ${parseFloat(selectedReservation.total || 0).toFixed(2)}
                    </p>
                  </div>
                </div>

                {/* Actions */}
                {selectedReservation.estado === 'pendiente' && (
                  <div className="flex gap-3 pt-4 border-t border-slate-100">
                    <button
                      onClick={() => {
                        handleCancelReservation(selectedReservation.id);
                        setShowDetails(false);
                      }}
                      className="flex-1 bg-red-50 text-red-600 px-6 py-3 rounded-lg hover:bg-red-100 transition-colors font-medium"
                    >
                      Cancelar Reserva
                    </button>
                  </div>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </div>
    </div>
  );
};

export default ReservationsPage;
