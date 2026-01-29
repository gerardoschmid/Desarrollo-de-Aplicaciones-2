import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { createReservation, verifyReservationOTP, resendReservationOTP } from '../api/reservations';
import { Calendar, Clock, Users, CreditCard, Mail, Phone, User as UserIcon, CheckCircle, AlertCircle } from 'lucide-react';
import { motion } from 'framer-motion';
import './ReservationForm.css';

const ReservationForm = ({ habitacionId, onReservationComplete }) => {
  const { user } = useAuth();
  const [currentStep, setCurrentStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [habitacionData, setHabitacionData] = useState(null);
  const [otpTimer, setOtpTimer] = useState(0);
  const [reservaId, setReservaId] = useState(null);

  // Datos del formulario
  const [formData, setFormData] = useState({
    // Datos de la reserva
    fecha_checkin: '',
    fecha_checkout: '',
    huespedes: 1,
    
    // OTP
    codigo_otp: ''
  });

  const [errors, setErrors] = useState({});

  // Cargar datos de la habitación
  useEffect(() => {
    if (habitacionId) {
      fetchHabitacionData();
    }
  }, [habitacionId]);

  // Timer para reenvío de OTP
  useEffect(() => {
    let interval;
    if (otpTimer > 0) {
      interval = setInterval(() => {
        setOtpTimer(prev => prev - 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [otpTimer]);

  const fetchHabitacionData = async () => {
    try {
      const response = await fetch(`http://127.0.0.1:8000/api/habitaciones/habitaciones/${habitacionId}/`);
      const data = await response.json();
      setHabitacionData(data);
    } catch (error) {
      console.error('Error cargando habitación:', error);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    
    // Limpiar error del campo
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const validateStep1 = () => {
    const newErrors = {};
    
    if (!formData.fecha_checkin) newErrors.fecha_checkin = 'Fecha de entrada requerida';
    if (!formData.fecha_checkout) newErrors.fecha_checkout = 'Fecha de salida requerida';
    
    if (formData.fecha_checkin && formData.fecha_checkout) {
      if (new Date(formData.fecha_checkin) >= new Date(formData.fecha_checkout)) {
        newErrors.fecha_checkout = 'La fecha de salida debe ser posterior a la entrada';
      }
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmitReservation = async () => {
    if (!validateStep1()) return;
    
    if (!user) {
      alert('Debes iniciar sesión para hacer una reserva');
      return;
    }
    
    setLoading(true);
    
    try {
      const reservaData = {
        habitacion: habitacionId,
        fecha_checkin: formData.fecha_checkin,
        fecha_checkout: formData.fecha_checkout,
        huespedes: formData.huespedes,
      };
      
      const reservaResult = await createReservation(reservaData);
      setReservaId(reservaResult.id);
      setCurrentStep(2);
      setOtpTimer(90); // 1:30 minutos
      
    } catch (error) {
      console.error('Error creando reserva:', error);
      const errorMessage = error.response?.data?.detail || 
                          error.response?.data?.non_field_errors?.[0] ||
                          'Error al crear la reserva. Por favor intente nuevamente.';
      alert(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOTP = async () => {
    if (!formData.codigo_otp || formData.codigo_otp.length !== 6) {
      setErrors({ codigo_otp: 'Ingrese el código de 6 dígitos' });
      return;
    }
    
    setLoading(true);
    
    try {
      const result = await verifyReservationOTP(reservaId, formData.codigo_otp);
      
      if (result.message) {
        setCurrentStep(3);
        if (onReservationComplete) {
          onReservationComplete();
        }
      }
      
    } catch (error) {
      console.error('Error verificando OTP:', error);
      const errorMessage = error.response?.data?.error || 'Código inválido o expirado';
      setErrors({ codigo_otp: errorMessage });
    } finally {
      setLoading(false);
    }
  };

  const handleResendOTP = async () => {
    if (otpTimer > 0) return;
    
    setLoading(true);
    
    try {
      await resendReservationOTP(reservaId);
      setOtpTimer(90);
      alert('Código reenviado exitosamente');
      
    } catch (error) {
      console.error('Error reenviando OTP:', error);
      alert('Error al reenviar el código');
    } finally {
      setLoading(false);
    }
  };

  const calculateTotal = () => {
    if (!habitacionData || !formData.fecha_checkin || !formData.fecha_checkout) return 0;
    
    const checkin = new Date(formData.fecha_checkin);
    const checkout = new Date(formData.fecha_checkout);
    const nights = Math.ceil((checkout - checkin) / (1000 * 60 * 60 * 24));
    
    return nights * parseFloat(habitacionData.precio_base || 0);
  };

  const formatTimer = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="reservation-form">
      {/* Barra de progreso */}
      <div className="progress-bar">
        <div className={`step ${currentStep >= 1 ? 'active' : ''}`}>
          <div className="step-number">1</div>
          <span>Reserva</span>
        </div>
        <div className={`step ${currentStep >= 2 ? 'active' : ''}`}>
          <div className="step-number">2</div>
          <span>Verificación</span>
        </div>
        <div className={`step ${currentStep >= 3 ? 'active' : ''}`}>
          <div className="step-number">3</div>
          <span>Confirmado</span>
        </div>
      </div>

      {/* Paso 1: Formulario de datos */}
      {currentStep === 1 && (
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="form-step"
        >
          <div className="form-header">
            <Calendar className="w-8 h-8 text-primary" />
            <div>
              <h2>Reservar Habitación</h2>
              <p>Completa los datos para tu reserva</p>
            </div>
          </div>
          
          {/* Información del usuario */}
          {user && (
            <div className="user-info">
              <div className="user-avatar">
                <UserIcon className="w-6 h-6" />
              </div>
              <div>
                <p className="font-medium">{user.first_name} {user.last_name}</p>
                <p className="text-sm text-slate-500">{user.email}</p>
              </div>
            </div>
          )}

          <div className="form-section">
            <h3>Detalles de Estancia</h3>
            <div className="form-grid">
              <div className="form-group">
                <label className="form-label">
                  <Calendar className="w-4 h-4" />
                  Check-in *
                </label>
                <input
                  type="date"
                  name="fecha_checkin"
                  value={formData.fecha_checkin}
                  onChange={handleInputChange}
                  min={new Date().toISOString().split('T')[0]}
                  className={`form-input ${errors.fecha_checkin ? 'error' : ''}`}
                />
                {errors.fecha_checkin && <span className="error-text">{errors.fecha_checkin}</span>}
              </div>
              
              <div className="form-group">
                <label className="form-label">
                  <Calendar className="w-4 h-4" />
                  Check-out *
                </label>
                <input
                  type="date"
                  name="fecha_checkout"
                  value={formData.fecha_checkout}
                  onChange={handleInputChange}
                  min={formData.fecha_checkin || new Date().toISOString().split('T')[0]}
                  className={`form-input ${errors.fecha_checkout ? 'error' : ''}`}
                />
                {errors.fecha_checkout && <span className="error-text">{errors.fecha_checkout}</span>}
              </div>
              
              <div className="form-group">
                <label className="form-label">
                  <Users className="w-4 h-4" />
                  Huéspedes
                </label>
                <select
                  name="huespedes"
                  value={formData.huespedes}
                  onChange={handleInputChange}
                  className="form-input"
                >
                  {[1,2,3,4,5,6].map(num => (
                    <option key={num} value={num}>{num} {num === 1 ? 'Huésped' : 'Huéspedes'}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Resumen */}
          {habitacionData && (
            <div className="reservation-summary">
              <h3>Resumen de Reserva</h3>
              <div className="summary-grid">
                <div className="summary-item">
                  <span>Habitación:</span>
                  <span>{habitacionData.numero_habitacion || 'N/A'}</span>
                </div>
                <div className="summary-item">
                  <span>Tipo:</span>
                  <span>{habitacionData.categoria || 'Estándar'}</span>
                </div>
                <div className="summary-item">
                  <span>Noches:</span>
                  <span>
                    {formData.fecha_checkin && formData.fecha_checkout 
                      ? Math.ceil((new Date(formData.fecha_checkout) - new Date(formData.fecha_checkin)) / (1000 * 60 * 60 * 24))
                      : 0}
                  </span>
                </div>
                <div className="summary-item total">
                  <span>Total:</span>
                  <span>${calculateTotal().toFixed(2)}</span>
                </div>
              </div>
            </div>
          )}

          <button 
            className="btn-primary"
            onClick={handleSubmitReservation}
            disabled={loading || !user}
          >
            {loading ? (
              <>
                <div className="spinner"></div>
                Procesando...
              </>
            ) : !user ? (
              'Inicia sesión para reservar'
            ) : (
              'Crear Reserva'
            )}
          </button>
        </motion.div>
      )}

      {/* Paso 2: Verificación OTP */}
      {currentStep === 2 && (
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="form-step"
        >
          <div className="form-header">
            <Mail className="w-8 h-8 text-primary" />
            <div>
              <h2>Verificación de Email</h2>
              <p>Enviamos un código a <strong>{user?.email}</strong></p>
            </div>
          </div>
          
          <div className="otp-section">
            <div className="form-group">
              <label className="form-label">Código de Verificación</label>
              <input
                type="text"
                name="codigo_otp"
                value={formData.codigo_otp}
                onChange={handleInputChange}
                maxLength="6"
                placeholder="000000"
                className={`otp-input ${errors.codigo_otp ? 'error' : ''}`}
              />
              {errors.codigo_otp && <span className="error-text">{errors.codigo_otp}</span>}
            </div>
            
            <button 
              className="btn-primary"
              onClick={handleVerifyOTP}
              disabled={loading}
            >
              {loading ? (
                <>
                  <div className="spinner"></div>
                  Verificando...
                </>
              ) : (
                'Confirmar Reserva'
              )}
            </button>
            
            <div className="resend-section">
              {otpTimer > 0 ? (
                <p className="timer">
                  <Clock className="w-4 h-4" />
                  Reenviar código en {formatTimer(otpTimer)}
                </p>
              ) : (
                <button 
                  className="btn-link"
                  onClick={handleResendOTP}
                  disabled={loading}
                >
                  Reenviar código
                </button>
              )}
            </div>
          </div>
        </motion.div>
      )}

      {/* Paso 3: Confirmación */}
      {currentStep === 3 && (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="form-step success"
        >
          <div className="success-icon">
            <CheckCircle className="w-16 h-16" />
          </div>
          <h2>¡Reserva Confirmada!</h2>
          <p>Tu reserva ha sido confirmada exitosamente.</p>
          <p>Hemos enviado los detalles completos a tu email.</p>
          
          <div className="success-actions">
            <button 
              className="btn-primary"
              onClick={() => window.location.href = '/mis-reservas'}
            >
              Ver Mis Reservas
            </button>
            <button 
              className="btn-secondary"
              onClick={() => window.location.href = '/'}
            >
              Volver al Inicio
            </button>
          </div>
        </motion.div>
      )}
    </div>
  );
};

export default ReservationForm;