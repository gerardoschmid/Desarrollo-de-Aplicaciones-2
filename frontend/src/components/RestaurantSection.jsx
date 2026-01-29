import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { UtensilsCrossed, X, Clock, MapPin, Star, User, Calendar } from 'lucide-react';
import api from '../api/axios';

const RestaurantSection = () => {
  const [dishes, setDishes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedDish, setSelectedDish] = useState(null);

  useEffect(() => {
    fetchDishes();
  }, []);

  const fetchDishes = async () => {
    try {
      setLoading(true);
      const response = await api.get('/api/platos/platos/disponibles/?limit=8');
      setDishes(response.data.platos || []);
    } catch (error) {
      console.error('Error cargando platos:', error);
      setDishes([]);
    } finally {
      setLoading(false);
    }
  };

  const DishCard = ({ dish }) => {
    const imageUrl = dish.url_imagen_completa 
      ? (dish.url_imagen_completa.startsWith('http') 
          ? dish.url_imagen_completa 
          : `http://127.0.0.1:8000${dish.url_imagen_completa}`)
      : null;

    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        whileHover={{ y: -5 }}
        className="bg-white rounded-lg shadow-md hover:shadow-xl transition-all duration-300 overflow-hidden group cursor-pointer"
        onClick={() => setSelectedDish(dish)}
      >
        {imageUrl && (
          <div className="h-48 bg-gradient-to-br from-orange-100 to-amber-100 relative overflow-hidden">
            <img
              src={imageUrl}
              alt={dish.nombre}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              onError={(e) => {
                e.target.onerror = null;
                e.target.src = 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80';
              }}
            />
          </div>
        )}
        
        <div className="p-6">
          <h3 className="text-xl font-bold text-slate-900 mb-2">{dish.nombre}</h3>
          <p className="text-slate-600 text-sm mb-3">{dish.descripcion}</p>
          <div className="text-lg font-semibold" style={{color: '#b18331'}}>
            ${parseFloat(dish.precio || 0).toFixed(2)}
          </div>
        </div>
      </motion.div>
    );
  };

  // Modal para detalles del plato
  const DishModal = () => {
    if (!selectedDish) return null;

    const imageUrl = selectedDish.url_imagen_completa 
      ? (selectedDish.url_imagen_completa.startsWith('http') 
          ? selectedDish.url_imagen_completa 
          : `http://127.0.0.1:8000${selectedDish.url_imagen_completa}`)
      : null;

    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4"
           onClick={() => setSelectedDish(null)}>
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.9 }}
          className="bg-white rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header del modal */}
          <div className="relative">
            {imageUrl && (
              <div className="h-64 md:h-80 relative">
                <img
                  src={imageUrl}
                  alt={selectedDish.nombre}
                  className="w-full h-full object-cover rounded-t-2xl"
                  onError={(e) => {
                    e.target.onerror = null;
                    e.target.src = 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80';
                  }}
                />
                <button
                  onClick={() => setSelectedDish(null)}
                  className="absolute top-4 right-4 bg-white/90 backdrop-blur-sm rounded-full p-2 hover:bg-white transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            )}
          </div>

          <div className="p-6 md:p-8">
            <div className="grid md:grid-cols-2 gap-8">
              {/* Información del plato */}
              <div>
                <h3 className="text-3xl font-bold text-slate-900 mb-4">{selectedDish.nombre}</h3>
                
                <div className="flex items-center gap-4 mb-6">
                  <div className="text-2xl font-bold" style={{color: '#b18331'}}>
                    ${parseFloat(selectedDish.precio || 0).toFixed(2)}
                  </div>
                  <div className="px-3 py-1 bg-orange-100 text-orange-800 rounded-full text-sm font-medium">
                    {selectedDish.categoria_display}
                  </div>
                </div>

                <p className="text-slate-600 mb-6 leading-relaxed">
                  {selectedDish.descripcion || 'Delicioso plato preparado con los mejores ingredientes frescos.'}
                </p>

                {selectedDish.ingredientes && (
                  <div className="mb-6">
                    <h4 className="font-semibold text-slate-900 mb-2">Ingredientes:</h4>
                    <p className="text-slate-600">{selectedDish.ingredientes}</p>
                  </div>
                )}

                {selectedDish.tiempo_preparacion && (
                  <div className="flex items-center gap-2 text-slate-600">
                    <Clock className="w-4 h-4" />
                    <span>Tiempo de preparación: {selectedDish.tiempo_preparacion} minutos</span>
                  </div>
                )}
              </div>

              {/* Información del restaurante */}
              <div className="bg-gradient-to-br from-orange-50 to-amber-50 rounded-xl p-6">
                <h4 className="text-xl font-bold text-slate-900 mb-4 flex items-center gap-2">
                  <MapPin className="w-5 h-5" style={{color: '#b18331'}} />
                  Restaurante Hotel Indigo
                </h4>

                <div className="space-y-4">
                  <div>
                    <h5 className="font-semibold text-slate-900 mb-2 flex items-center gap-2">
                      <Clock className="w-4 h-4" style={{color: '#b18331'}} />
                      Horario
                    </h5>
                    <div className="text-slate-600 space-y-1">
                      <p>Lunes a Viernes: 7:00 AM - 10:00 PM</p>
                      <p>Sábado y Domingo: 7:00 AM - 10:00 PM</p>
                    </div>
                  </div>

                  <div>
                    <h5 className="font-semibold text-slate-900 mb-2 flex items-center gap-2">
                      <Star className="w-4 h-4" style={{color: '#b18331'}} />
                      Experiencia Culinaría
                    </h5>
                    <p className="text-slate-600 text-sm mb-4">
                      Disfruta de una experiencia única con nuestros chefs especializados 
                      que combinan técnicas tradicionales con innovación moderna.
                    </p>
                  </div>

                  <div>
                    <h5 className="font-semibold text-slate-900 mb-2 flex items-center gap-2">
                      <User className="w-4 h-4" style={{color: '#b18331'}} />
                      Chef Ejecutivo
                    </h5>
                    <div className="flex items-center gap-1 mb-2">
                      {[...Array(5)].map((_, i) => (
                        <Star key={i} className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                      ))}
                    </div>
                    <p className="text-slate-600 text-sm">
                      Chef Michel Rodriguez - Premiado Estrella Michelin 2024
                    </p>
                  </div>

                  <div className="pt-4">
                    <button className="w-full bg-gradient-to-r text-white font-semibold py-3 px-6 rounded-lg hover:shadow-lg transition-all duration-300 flex items-center justify-center gap-2"
                            style={{background: 'linear-gradient(to right, #b18331, #d4a574)'}}
                            onClick={() => {
                              // Aquí puedes agregar la lógica para reservar mesa
                              alert('Redirigiendo a reserva de mesa...');
                            }}>
                      <Calendar className="w-5 h-5" />
                      Reservar Mesa
                    </button>
                  </div>


                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    );
  };

  if (loading) {
    return (
      <section className="py-16 bg-gradient-to-br from-orange-50 to-amber-50">
        <div className="container mx-auto px-4">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 mx-auto" style={{borderColor: '#b18331'}}></div>
            <p className="mt-4 text-slate-600">Cargando nuestro menú...</p>
          </div>
        </div>
      </section>
    );
  }

  return (
    <>
      <section className="py-16 bg-gradient-to-br from-orange-50 to-amber-50">
        <div className="container mx-auto px-4">
          {/* Header */}
          <div className="text-center mb-12">
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              className="inline-flex items-center gap-3 mb-6"
            >
              <UtensilsCrossed className="w-10 h-10" style={{color: '#b18331'}} />
              <h2 className="text-3xl md:text-4xl font-bold text-slate-900">
                Nuestro Restaurante
              </h2>
            </motion.div>
            <p className="text-xl text-slate-600 max-w-3xl mx-auto mb-8">
              Descubre nuestras deliciosas preparaciones elaboradas con los ingredientes más frescos
            </p>
            
            {/* Mensaje especial */}
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-gradient-to-r text-white p-6 rounded-lg max-w-2xl mx-auto mb-12"
              style={{background: 'linear-gradient(to right, #b18331, #d4a574)'}}
            >
              <h3 className="text-2xl font-bold mb-2">Ven y Disfruta en el Restaurante Indigo Hotel</h3>
              <p className="text-lg">
                Una experiencia culinaria única te espera con los mejores sabores y un ambiente inolvidable
              </p>
            </motion.div>
          </div>

          {/* Platos */}
          {dishes.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {dishes.map((dish) => (
                <DishCard key={dish.id} dish={dish} />
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <UtensilsCrossed className="w-16 h-16 text-slate-300 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-slate-600 mb-2">Próximamente</h3>
              <p className="text-slate-500">Estamos preparando deliciosos platos para ti</p>
            </div>
          )}
        </div>
      </section>
      <DishModal />
    </>
  );
};

export default RestaurantSection;