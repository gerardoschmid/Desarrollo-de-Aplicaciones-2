import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate, useLocation } from 'react-router-dom';
import Navigation from '../components/Navigation';
import { Users, Bed, Wifi, Car, Coffee, Dumbbell, Check, Star, MapPin, DollarSign, Search, Wind, Tv, Bell, Mail, Lock } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../api/axios';
import { createReservation } from '../api/reservations';

const ReservationPage = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [habitaciones, setHabitaciones] = useState([]);
  const [habitacionSeleccionada, setHabitacionSeleccionada] = useState(null);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filtroCategoria, setFiltroCategoria] = useState('todas');
  const [mostrarFormulario, setMostrarFormulario] = useState(false);

  // --- ESTADOS PARA VERIFICACIÓN DE CORREO ---
  const [mostrarModalCodigo, setMostrarModalCodigo] = useState(false);
  const [codigoIngresado, setCodigoIngresado] = useState('');
  const [enviandoCodigo, setEnviandoCodigo] = useState(false);
  
  // Variable para guardar la llave de sesión manual (Silenciosa)
  const [serverSessionKey, setServerSessionKey] = useState(null);
  // -------------------------------------------

  // Datos del formulario
  const [formData, setFormData] = useState({
    fecha_checkin: '',
    fecha_checkout: '',
    huespedes: 1
  });

  // Servicios adicionales
  const [servicios, setServicios] = useState({
    aireAcondicionado: false,
    ventilador: false,
    tvPlasma: false,
    servicioAlCuarto: false
  });

  useEffect(() => {
    fetchHabitaciones();
    
    if (location.state?.selectedRoom) {
      setHabitacionSeleccionada(location.state.selectedRoom);
      setMostrarFormulario(true);
    }
  }, [location.state]);

  const fetchHabitaciones = async () => {
    try {
      setLoading(true);
      const response = await api.get('/api/habitaciones/habitaciones/');
      setHabitaciones(response.data);
    } catch (error) {
      console.error('Error obteniendo habitaciones:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleServicioChange = (servicio) => {
    setServicios(prev => ({
      ...prev,
      [servicio]: !prev[servicio]
    }));
  };

  // --- PASO 1: SOLICITAR CÓDIGO ---
  const handleSolicitarCodigo = async () => {
    if (!formData.fecha_checkin || !formData.fecha_checkout) {
      alert('Por favor selecciona las fechas de check-in y check-out');
      return;
    }

    setEnviandoCodigo(true);
    
    try {
      const response = await api.post('/api/reservas-habitacion/solicitar-codigo/');
      
      // Guardamos la llave silenciosamente si el servidor la envía
      if (response.data.session_key_manual) {
          setServerSessionKey(response.data.session_key_manual);
      }

      setEnviandoCodigo(false);
      setMostrarModalCodigo(true);
      
    } catch (error) {
      console.error('Error solicitando código:', error);
      
      const serverMessage = error.response?.data?.error || error.response?.data?.detail;
      if (error.response?.status === 404) {
         alert("Error 404: No se encuentra la ruta en el servidor.");
      } else if (serverMessage) {
         alert(`Error del servidor: ${serverMessage}`);
      } else {
         alert('No se pudo conectar con el servidor.');
      }
      setEnviandoCodigo(false);
    }
  };

  // --- PASO 2: CONFIRMAR CÓDIGO Y GUARDAR ---
  const handleConfirmarReserva = async () => {
    if (!codigoIngresado || codigoIngresado.length < 6) {
        alert("Por favor ingresa el código completo.");
        return;
    }

    setLoading(true);
    
    try {
      const reservaData = {
        habitacion: habitacionSeleccionada.id,
        fecha_checkin: formData.fecha_checkin,
        fecha_checkout: formData.fecha_checkout,
        huespedes: formData.huespedes,
        servicios_adicionales: servicios,
        codigo_verificacion: codigoIngresado,
        // Enviamos la llave manual de vuelta (si existe) para bypass de cookies
        session_key_manual: serverSessionKey 
      };
      
      await createReservation(reservaData);
      
      setMostrarModalCodigo(false);
      alert('¡Código verificado correctamente! Tu reserva ha sido confirmada.');
      navigate('/mis-reservas');
      
    } catch (error) {
      console.error('Error creando reserva:', error);
      const errorMessage = error.response?.data?.detail || 
                           error.response?.data?.non_field_errors?.[0] ||
                           'El código es incorrecto o ha expirado.';
      alert(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleSelectHabitacion = (habitacion) => {
    setHabitacionSeleccionada(habitacion);
    setMostrarFormulario(true);
  };

  const handleVolverHabitaciones = () => {
    setHabitacionSeleccionada(null);
    setMostrarFormulario(false);
  };

  const calculateTotal = () => {
    if (!habitacionSeleccionada || !formData.fecha_checkin || !formData.fecha_checkout) return 0;
    
    const checkin = new Date(formData.fecha_checkin);
    const checkout = new Date(formData.fecha_checkout);
    const nights = Math.ceil((checkout - checkin) / (1000 * 60 * 60 * 24));
    
    return nights * parseFloat(habitacionSeleccionada.precio_base || 0);
  };

  const calculateNights = () => {
    if (!formData.fecha_checkin || !formData.fecha_checkout) return 0;
    
    const checkin = new Date(formData.fecha_checkin);
    const checkout = new Date(formData.fecha_checkout);
    return Math.ceil((checkout - checkin) / (1000 * 60 * 60 * 24));
  };

  const filteredHabitaciones = habitaciones.filter(habitacion => {
    const matchesSearch = habitacion.numero_habitacion.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          habitacion.categoria.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategoria = filtroCategoria === 'todas' || habitacion.categoria === filtroCategoria;
    return matchesSearch && matchesCategoria && habitacion.estado === 'disponible';
  });

  const getAmenitiesIcon = (amenity) => {
    const icons = {
      'wifi': Wifi,
      'parking': Car,
      'coffee': Coffee,
      'gym': Dumbbell,
      'bed': Bed
    };
    return icons[amenity] || Check;
  };

  const getCategoriaColor = (categoria) => {
    switch (categoria) {
      case 'estandar': return 'bg-slate-100 text-slate-800 border-slate-200';
      case 'deluxe': return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'suite': return 'bg-purple-100 text-purple-800 border-purple-200';
      case 'suite_presidencial': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-slate-900 mb-4">Inicia sesión para reservar</h2>
          <button
            onClick={() => navigate('/login')}
            className="bg-primary text-white px-6 py-3 rounded-lg hover:bg-primary/90 transition-colors"
          >
            Iniciar Sesión
          </button>
        </div>
      </div>
    );
  }

  if (loading && !mostrarModalCodigo) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-slate-600">Cargando...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 relative">
      <Navigation />
      
      <div className="bg-white shadow-sm border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-slate-900">Reservar Habitación</h1>
              <p className="text-slate-600 mt-1">Selecciona la habitación perfecta para tu estancia</p>
            </div>
            <div className="flex items-center gap-3">
              <div className="text-right">
                <p className="text-sm text-slate-500">Bienvenido</p>
                <p className="font-medium text-slate-900">{user.first_name} {user.last_name}</p>
              </div>
              <div className="w-10 h-10 bg-primary text-white rounded-full flex items-center justify-center">
                {user.first_name?.[0] || 'U'}
              </div>
            </div>
          </div>
        </div>
      </div>

      {!mostrarFormulario ? (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 mb-8">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                  <input
                    type="text"
                    placeholder="Buscar por número o categoría..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all"
                  />
                </div>
              </div>
              <div className="md:w-64">
                <select
                  value={filtroCategoria}
                  onChange={(e) => setFiltroCategoria(e.target.value)}
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all"
                >
                  <option value="todas">Todas las categorías</option>
                  <option value="estandar">Estándar</option>
                  <option value="deluxe">Deluxe</option>
                  <option value="suite">Suite</option>
                  <option value="suite_presidencial">Suite Presidencial</option>
                </select>
              </div>
            </div>
          </div>

          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filteredHabitaciones.map((habitacion, index) => (
              <motion.div
                key={habitacion.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden hover:shadow-lg transition-all duration-300 group"
              >
                <div className="relative h-48 bg-gradient-to-br from-primary to-primary/80">
                  <div className="absolute inset-0 bg-black/20"></div>
                  <div className="relative p-6 h-full flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between mb-3">
                        <span className={`px-3 py-1 rounded-full text-sm font-medium border ${getCategoriaColor(habitacion.categoria)}`}>
                          {habitacion.categoria.charAt(0).toUpperCase() + habitacion.categoria.slice(1)}
                        </span>
                        <div className="flex items-center gap-1">
                          <Star className="w-4 h-4 text-yellow-400 fill-current" />
                          <span className="text-white text-sm">4.8</span>
                        </div>
                      </div>
                      <h3 className="text-2xl font-bold text-white mb-2">
                        Habitación {habitacion.tipo_ocupacion}
                      </h3>
                      <div className="flex items-center gap-4 text-white/90 text-sm">
                        <div className="flex items-center gap-1">
                          <Users className="w-4 h-4" />
                          <span>{habitacion.tipo_ocupacion === 'doble' ? '2' : habitacion.tipo_ocupacion === 'triple' ? '3' : '4'} personas</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <MapPin className="w-4 h-4" />
                          <span>Piso {habitacion.piso}</span>
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-white/80 text-sm">Por noche</p>
                      <p className="text-3xl font-bold text-white">
                        ${parseFloat(habitacion.precio_base || 0).toFixed(2)}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="p-6">
                  <div className="mb-4">
                    <div className="flex items-center gap-2 mb-3">
                      <Bed className="w-4 h-4 text-slate-600" />
                      <span className="text-sm font-medium text-slate-700">Cama {habitacion.tamaño_cama}</span>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {['wifi', 'parking', 'coffee'].slice(0, 3).map((amenity, idx) => {
                        const Icon = getAmenitiesIcon(amenity);
                        return (
                          <div key={idx} className="flex items-center gap-1 text-xs text-slate-600">
                            <Icon className="w-3 h-3" />
                            <span>{amenity === 'wifi' ? 'WiFi' : amenity === 'parking' ? 'Estacionamiento' : 'Café'}</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {habitacion.descripcion && (
                    <p className="text-slate-600 text-sm mb-4 line-clamp-2">
                      {habitacion.descripcion}
                    </p>
                  )}

                  <button
                    onClick={() => handleSelectHabitacion(habitacion)}
                    className="w-full bg-primary text-white py-3 rounded-lg hover:bg-primary/90 transition-colors font-medium group-hover:shadow-lg"
                  >
                    Seleccionar Habitación
                  </button>
                </div>
              </motion.div>
            ))}
          </div>

          {filteredHabitaciones.length === 0 && (
            <div className="text-center py-12">
              <Bed className="w-16 h-16 text-slate-300 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-slate-700 mb-2">
                No hay habitaciones disponibles
              </h3>
              <p className="text-slate-500">
                Intenta con otros filtros o fechas diferentes
              </p>
            </div>
          )}
        </div>
      ) : (
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
            <div className="bg-gradient-to-r from-primary to-primary/80 p-6">
              <div className="flex items-center justify-between text-white">
                <div>
                  <h2 className="text-2xl font-bold mb-2">
                    Habitación {habitacionSeleccionada.numero_habitacion}
                  </h2>
                  <p className="text-white/90">
                    {habitacionSeleccionada.categoria.charAt(0).toUpperCase() + habitacionSeleccionada.categoria.slice(1)} - Piso {habitacionSeleccionada.piso}
                  </p>
                  {location.state?.selectedRoom && (
                    <div className="mt-2">
                      <span className="bg-green-500 text-white text-xs px-2 py-1 rounded-full">
                        Preseleccionada desde el inicio
                      </span>
                    </div>
                  )}
                </div>
                <div className="text-right">
                  <p className="text-white/80 text-sm">Por noche</p>
                  <p className="text-3xl font-bold">
                    ${parseFloat(habitacionSeleccionada.precio_base || 0).toFixed(2)}
                  </p>
                </div>
              </div>
            </div>

            <div className="p-6">
              <div className="grid md:grid-cols-2 gap-8">
                <div>
                  <h3 className="text-lg font-semibold text-slate-900 mb-6">Detalles de la Reserva</h3>
                  
                  <div className="space-y-6">
                    <div className="space-y-4">
                      <div>
                        <label className="block text-sm font-medium text-slate-700 mb-2">
                          Check-in
                        </label>
                        <input
                          type="date"
                          name="fecha_checkin"
                          value={formData.fecha_checkin}
                          onChange={handleInputChange}
                          min={new Date().toISOString().split('T')[0]}
                          className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-slate-700 mb-2">
                          Check-out
                        </label>
                        <input
                          type="date"
                          name="fecha_checkout"
                          value={formData.fecha_checkout}
                          onChange={handleInputChange}
                          min={formData.fecha_checkin || new Date().toISOString().split('T')[0]}
                          className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-slate-700 mb-2">
                          Número de Huéspedes
                        </label>
                        <select
                          name="huespedes"
                          value={formData.huespedes}
                          onChange={handleInputChange}
                          className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all"
                        >
                          {[1,2,3,4].map(num => (
                            <option key={num} value={num}>{num} {num === 1 ? 'Huésped' : 'Huéspedes'}</option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div>
                      <h4 className="text-md font-medium text-slate-900 mb-4">Servicios Adicionales</h4>
                      <div className="grid grid-cols-2 gap-3">
                        <button
                          onClick={() => handleServicioChange('aireAcondicionado')}
                          className={`p-3 rounded-lg border-2 transition-all flex flex-col items-center gap-2 ${
                            servicios.aireAcondicionado 
                              ? 'border-primary bg-primary/10 text-primary' 
                              : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'
                          }`}
                        >
                          <Wind className="w-6 h-6" />
                          <span className="text-sm font-medium">Aire Acondicionado</span>
                        </button>

                        <button
                          onClick={() => handleServicioChange('ventilador')}
                          className={`p-3 rounded-lg border-2 transition-all flex flex-col items-center gap-2 ${
                            servicios.ventilador 
                              ? 'border-primary bg-primary/10 text-primary' 
                              : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'
                          }`}
                        >
                          <Wind className="w-6 h-6" />
                          <span className="text-sm font-medium">Ventilador</span>
                        </button>

                        <button
                          onClick={() => handleServicioChange('tvPlasma')}
                          className={`p-3 rounded-lg border-2 transition-all flex flex-col items-center gap-2 ${
                            servicios.tvPlasma 
                              ? 'border-primary bg-primary/10 text-primary' 
                              : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'
                          }`}
                        >
                          <Tv className="w-6 h-6" />
                          <span className="text-sm font-medium">TV Plasma</span>
                        </button>

                        <button
                          onClick={() => handleServicioChange('servicioAlCuarto')}
                          className={`p-3 rounded-lg border-2 transition-all flex flex-col items-center gap-2 ${
                            servicios.servicioAlCuarto 
                              ? 'border-primary bg-primary/10 text-primary' 
                              : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'
                          }`}
                        >
                          <Bell className="w-6 h-6" />
                          <span className="text-sm font-medium">Servicio al Cuarto</span>
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className="flex gap-3 mt-6">
                    <button
                      onClick={handleVolverHabitaciones}
                      className="flex-1 bg-slate-100 text-slate-700 py-3 rounded-lg hover:bg-slate-200 transition-colors font-medium"
                    >
                      Volver
                    </button>
                    <button
                      onClick={handleSolicitarCodigo}
                      disabled={enviandoCodigo || !formData.fecha_checkin || !formData.fecha_checkout}
                      className="flex-1 bg-primary text-white py-3 rounded-lg hover:bg-primary/90 transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {enviandoCodigo ? (
                        <div className="flex items-center justify-center gap-2">
                          <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                          Enviando Código...
                        </div>
                      ) : (
                        'Crear Reserva'
                      )}
                    </button>
                  </div>
                </div>

                <div>
                  <h3 className="text-lg font-semibold text-slate-900 mb-6">Resumen de Reserva</h3>
                  
                  <div className="bg-slate-50 rounded-xl p-6 space-y-4">
                    <div className="flex justify-between">
                      <span className="text-slate-600">Habitación:</span>
                      <span className="font-medium text-slate-900">{habitacionSeleccionada.numero_habitacion}</span>
                    </div>
                    
                    <div className="flex justify-between">
                      <span className="text-slate-600">Categoría:</span>
                      <span className="font-medium text-slate-900">
                        {habitacionSeleccionada.categoria.charAt(0).toUpperCase() + habitacionSeleccionada.categoria.slice(1)}
                      </span>
                    </div>

                    <div className="flex justify-between">
                      <span className="text-slate-600">Tipo de cama:</span>
                      <span className="font-medium text-slate-900">{habitacionSeleccionada.tamaño_cama}</span>
                    </div>

                    {formData.fecha_checkin && formData.fecha_checkout && (
                      <>
                        <div className="flex justify-between">
                          <span className="text-slate-600">Check-in:</span>
                          <span className="font-medium text-slate-900">
                            {new Date(formData.fecha_checkin).toLocaleDateString('es-ES', { 
                              weekday: 'short', 
                              year: 'numeric', 
                              month: 'short', 
                              day: 'numeric' 
                            })}
                          </span>
                        </div>

                        <div className="flex justify-between">
                          <span className="text-slate-600">Check-out:</span>
                          <span className="font-medium text-slate-900">
                            {new Date(formData.fecha_checkout).toLocaleDateString('es-ES', { 
                              weekday: 'short', 
                              year: 'numeric', 
                              month: 'short', 
                              day: 'numeric' 
                            })}
                          </span>
                        </div>

                        <div className="flex justify-between">
                          <span className="text-slate-600">Noches:</span>
                          <span className="font-medium text-slate-900">{calculateNights()}</span>
                        </div>
                      </>
                    )}

                    <div className="flex justify-between">
                      <span className="text-slate-600">Huéspedes:</span>
                      <span className="font-medium text-slate-900">{formData.huespedes}</span>
                    </div>

                    <div className="pb-4 border-b border-slate-100">
                      <span className="text-slate-600 block mb-2">Servicios Adicionales:</span>
                      <div className="flex flex-wrap gap-2">
                        {servicios.aireAcondicionado && (
                          <span className="px-2 py-1 bg-primary/10 text-primary rounded-full text-xs font-medium">
                            🌬️ Aire Acondicionado
                          </span>
                        )}
                        {servicios.ventilador && (
                          <span className="px-2 py-1 bg-primary/10 text-primary rounded-full text-xs font-medium">
                            🌀 Ventilador
                          </span>
                        )}
                        {servicios.tvPlasma && (
                          <span className="px-2 py-1 bg-primary/10 text-primary rounded-full text-xs font-medium">
                            📺 TV Plasma
                          </span>
                        )}
                        {servicios.servicioAlCuarto && (
                          <span className="px-2 py-1 bg-primary/10 text-primary rounded-full text-xs font-medium">
                            🛎️ Servicio al Cuarto
                          </span>
                        )}
                        {!servicios.aireAcondicionado && !servicios.ventilador && !servicios.tvPlasma && !servicios.servicioAlCuarto && (
                          <span className="text-slate-400 text-xs">Ningún servicio adicional seleccionado</span>
                        )}
                      </div>
                    </div>

                    <div className="border-t border-slate-200 pt-4">
                      <div className="flex justify-between items-center">
                        <span className="text-lg font-semibold text-slate-900">Total a pagar:</span>
                        <div className="text-right">
                          <p className="text-2xl font-bold text-primary">
                            ${calculateTotal().toFixed(2)}
                          </p>
                          {formData.fecha_checkin && formData.fecha_checkout && (
                            <p className="text-sm text-slate-500">
                              ${parseFloat(habitacionSeleccionada.precio_base || 0).toFixed(2)} × {calculateNights()} noches
                            </p>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                      <div className="flex items-start gap-3">
                        <DollarSign className="w-5 h-5 text-blue-600 mt-0.5" />
                        <div>
                          <p className="text-sm font-medium text-blue-900">Métodos de pago aceptados</p>
                          <p className="text-sm text-blue-700 mt-1">
                            Tarjetas de crédito/débito, transferencia bancaria, efectivo
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      <AnimatePresence>
        {mostrarModalCodigo && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
                <motion.div 
                    initial={{ scale: 0.9, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.9, opacity: 0 }}
                    className="bg-white rounded-2xl shadow-2xl p-8 max-w-md w-full"
                >
                    <div className="text-center mb-6">
                        <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                            <Mail className="w-8 h-8 text-blue-600" />
                        </div>
                        <h3 className="text-2xl font-bold text-gray-900">Verifica tu Correo</h3>
                        <p className="text-gray-500 mt-2">
                            Hemos enviado un código de confirmación a: <br/>
                            <span className="font-semibold text-gray-800">{user.email}</span>
                        </p>
                    </div>

                    <div className="space-y-4">
                        <input 
                            type="text" 
                            value={codigoIngresado}
                            onChange={(e) => setCodigoIngresado(e.target.value)}
                            placeholder="código de 6 dígitos"
                            className="w-full p-3 border border-gray-300 rounded-xl text-center text-2xl tracking-widest font-mono"
                        />
                        <button 
                            onClick={handleConfirmarReserva}
                            disabled={loading}
                            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-xl"
                        >
                            {loading ? 'Verificando...' : 'Confirmar Reserva'}
                        </button>
                        <button onClick={() => setMostrarModalCodigo(false)} className="w-full text-gray-500 py-2">Cancelar</button>
                    </div>
                </motion.div>
            </div>
        )}
      </AnimatePresence>

    </div>
  );
};

export default ReservationPage;