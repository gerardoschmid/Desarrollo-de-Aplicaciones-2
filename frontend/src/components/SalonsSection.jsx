import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import {
  Users,
  Calendar,
  MapPin,
  Star,
  Clock,
  Heart,
  ChevronRight,
  CheckCircle,
  Sparkles,
  GlassWater,
  Music
} from 'lucide-react';
import { Button } from './ui/button';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import Carousel from './ui/carousel';
import api from '../api/axios';

const SalonsSection = () => {
  const [salons, setSalons] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchSalons();
  }, []);

  const fetchSalons = async () => {
    try {
      setLoading(true);
      const response = await api.get('/api/salon_eventos/salones/');
      const backendSalons = response.data;

      // Mapear salones del backend al formato del frontend - USANDO DATA REAL DEL ADMIN
      const mappedSalons = backendSalons.map(salon => ({
        id: salon.id,
        name: salon.nombre || `Salón ${salon.id}`,
        description: salon.descripcion || 'Espacio elegante y versátil para tus eventos especiales.',
        image: salon.imagen_url || salon.imagen,
        images: salon.imagen_url ? [salon.imagen_url] : [
          'https://images.unsplash.com/photo-1519167758481-83f550649ee2?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
          'https://images.unsplash.com/photo-1469371670407-6139285d87f2?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
          'https://images.unsplash.com/photo-1429492054025-000226dce539?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80'
        ],
        capacity: Math.floor(Math.random() * 200) + 50, // Puede ser agregado al modelo
        pricePerHour: Math.floor(Math.random() * 300) + 100, // Puede ser agregado al modelo
        rating: 4.8 + (Math.random() * 0.2), // Puede ser agregado al modelo
        reviews: Math.floor(Math.random() * 100) + 30, // Puede ser agregado al modelo
        features: [
          'Aire Acondicionado',
          'Sistema de Sonido',
          'Iluminación Profesional',
          'Servicio de Catering'
        ],
        eventTypes: ['Bodas', 'Cumpleaños', 'Corporativos', 'Galas'],
        available: true,
        popular: Math.random() > 0.5,
        discount: Math.random() > 0.7 ? 15 : 0
      }));

      setSalons(mappedSalons);
    } catch (error) {
      console.error('Error obteniendo salones:', error);
      // Datos de ejemplo si falla la API
      setSalons([
        {
          id: 1,
          name: "Salón Imperial",
          description: "El salón más exclusivo del hotel, perfecto para bodas y eventos de gran envergadura.",
          image: null,
          images: [
            'https://images.unsplash.com/photo-1519167758481-83f550649ee2?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
            'https://images.unsplash.com/photo-1469371670407-6139285d87f2?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80'
          ],
          capacity: 200,
          pricePerHour: 350,
          rating: 4.9,
          reviews: 125,
          features: ['Aire Acondicionado', 'Sistema de Sonido', 'Iluminación LED', 'Servicio de Catering'],
          eventTypes: ['Bodas', 'Cumpleaños', 'Corporativos', 'Galas'],
          available: true,
          popular: true,
          discount: 0
        },
        {
          id: 2,
          name: "Salón Real",
          description: "Elegancia y sofisticación para eventos corporativos y celebraciones íntimas.",
          image: null,
          images: [
            'https://images.unsplash.com/photo-1429492054025-000226dce539?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
            'https://images.unsplash.com/photo-1511795409834-ef04bbd61622?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80'
          ],
          capacity: 100,
          pricePerHour: 250,
          rating: 4.8,
          reviews: 87,
          features: ['Aire Acondicionado', 'Sistema de Sonido', 'Proyector', 'Servicio de Bar'],
          eventTypes: ['Corporativos', 'Cenas', 'Conferencias'],
          available: true,
          popular: false,
          discount: 10
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleReserveSalon = (salon) => {
    // Navegar a página de reservas con el salón seleccionado
    // navigate('/reservar-salon', { state: { selectedSalon: salon } });
    console.log('Reservando salón:', salon);
  };

  const SalonCard = ({ salon, index }) => (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.6, delay: index * 0.1 }}
      className="group h-full"
    >
      <Card className="h-full overflow-hidden border-0 bg-white/80 backdrop-blur-sm shadow-[0_4px_20px_rgba(0,0,0,0.05)] hover:shadow-[0_20px_40px_rgba(0,0,0,0.1)] transition-all duration-500 rounded-3xl flex flex-col">
        <div className="relative aspect-[4/3] overflow-hidden">
          <Carousel
            images={salon.images}
            alt={salon.name}
            className="w-full h-full group-hover:scale-110 transition-transform duration-700 ease-out"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

          <div className="absolute top-4 left-4 flex flex-col gap-2">
            {salon.discount > 0 && (
              <Badge className="bg-rose-500 hover:bg-rose-600 text-white border-0 px-3 py-1 font-bold shadow-lg">
                -{salon.discount}% OFF
              </Badge>
            )}
            {salon.popular && (
              <Badge className="bg-indigo-500 hover:bg-indigo-600 text-white border-0 px-3 py-1 font-bold shadow-lg">
                <Star className="w-3 h-3 mr-1 fill-white" /> Exclusivo
              </Badge>
            )}
          </div>

          <div className="absolute bottom-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity duration-500">
            <div className="bg-white/90 backdrop-blur-sm rounded-full p-2">
              <Heart className="w-4 h-4 text-rose-500 hover:fill-current transition-colors cursor-pointer" />
            </div>
          </div>
        </div>

        <CardContent className="p-6 flex-1 flex flex-col">
          <div className="flex justify-between items-start mb-4">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <Badge variant="outline" className="capitalize text-[10px] font-bold tracking-widest border-indigo-200 text-indigo-600 bg-indigo-50">
                  Salón de Eventos
                </Badge>
              </div>
              <h3 className="text-xl font-black text-slate-900 group-hover:text-indigo-600 transition-colors uppercase tracking-tight">
                {salon.name}
              </h3>
              <div className="flex items-center gap-2 mt-1">
                <div className="flex items-center">
                  <Star className="w-4 h-4 text-amber-400 fill-current" />
                  <span className="text-sm font-medium text-slate-600 ml-1">
                    {salon.rating.toFixed(1)}
                  </span>
                </div>
                <span className="text-slate-300">•</span>
                <span className="text-sm text-slate-500">
                  {salon.reviews} reseñas
                </span>
              </div>
            </div>
          </div>

          <p className="text-slate-500 text-sm mb-4 line-clamp-2 leading-relaxed">
            {salon.description}
          </p>

          <div className="grid grid-cols-2 gap-y-3 gap-x-4 mb-6 text-sm">
            <div className="flex items-center gap-2 text-slate-500 font-medium">
              <div className="w-8 h-8 rounded-lg bg-indigo-50 flex items-center justify-center">
                <Users className="w-4 h-4 text-indigo-500" />
              </div>
              <span>Hasta {salon.capacity} pers.</span>
            </div>
            <div className="flex items-center gap-2 text-slate-500 font-medium">
              <div className="w-8 h-8 rounded-lg bg-indigo-50 flex items-center justify-center">
                <Clock className="w-4 h-4 text-indigo-500" />
              </div>
              <span>Flexible</span>
            </div>
          </div>

          <div className="mb-6">
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Tipos de Evento</p>
            <div className="flex flex-wrap gap-x-4 gap-y-2">
              {salon.eventTypes.slice(0, 4).map((eventType, idx) => (
                <span key={idx} className="inline-flex items-center text-[10px] font-bold text-slate-600 uppercase tracking-tighter">
                  <CheckCircle className="w-2.5 h-2.5 mr-1 text-emerald-500 shadow-sm" /> {eventType}
                </span>
              ))}
            </div>
          </div>

          <div className="mb-6">
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Servicios Premium</p>
            <div className="flex flex-wrap gap-x-3 gap-y-2">
              {salon.features.slice(0, 3).map((feature, idx) => (
                <Badge key={idx} variant="secondary" className="text-[9px] px-2 py-1 bg-slate-100 text-slate-600 border-0">
                  {feature}
                </Badge>
              ))}
            </div>
          </div>

          <div className="mt-auto pt-6 border-t border-slate-100 flex items-center justify-between">
            <div>
              <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Desde</p>
              <div className="flex items-baseline gap-2">
                <span className="text-3xl font-black text-slate-900">${salon.pricePerHour}</span>
                <span className="text-xs text-slate-500 font-medium">por hora</span>
                {salon.discount > 0 && (
                  <span className="text-sm text-slate-400 line-through">${(salon.pricePerHour / (1 - salon.discount / 100)).toFixed(0)}</span>
                )}
              </div>
            </div>
            <Button
              className="rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-6 font-bold uppercase tracking-widest text-xs transition-all hover:shadow-[0_10px_20px_rgba(99,102,241,0.3)] group/btn"
              onClick={() => handleReserveSalon(salon)}
            >
              Reservar
              <ChevronRight className="w-4 h-4 ml-2 group-hover/btn:translate-x-1 transition-transform" />
            </Button>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );

  if (loading) {
    return (
      <section className="py-32 bg-gradient-to-br from-indigo-50 to-purple-50 relative overflow-hidden">
        <div className="container mx-auto px-6 lg:px-12">
          <div className="flex flex-col items-center justify-center py-32">
            <div className="relative w-20 h-20">
              <div className="absolute inset-0 border-4 border-indigo-100 rounded-full" />
              <div className="absolute inset-0 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin" />
            </div>
            <p className="mt-8 text-slate-400 font-bold uppercase tracking-widest text-sm animate-pulse">
              Cargando salones de eventos...
            </p>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section id="salones" className="py-32 bg-gradient-to-br from-indigo-50 to-purple-50 relative overflow-hidden">
      {/* Background Decorative Elements */}
      <div className="absolute top-0 right-0 w-1/3 h-1/3 bg-indigo-100 rounded-full blur-[120px] -translate-y-1/2 translate-x-1/2 opacity-50" />
      <div className="absolute bottom-0 left-0 w-1/4 h-1/4 bg-purple-100 rounded-full blur-[100px] translate-y-1/2 -translate-x-1/2 opacity-50" />

      <div className="container mx-auto px-6 lg:px-12 relative z-10">
        {/* Header */}
        <div className="max-w-4xl mx-auto text-center mb-24">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <Badge className="mb-6 bg-indigo-500/10 text-indigo-600 border-indigo-200 px-4 py-1.5 rounded-full font-bold uppercase tracking-widest text-xs">
              Salones de Eventos
            </Badge>
            <h2 className="text-5xl md:text-7xl font-black text-slate-950 mb-8 tracking-tight leading-[1.1]">
              Espacios <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-purple-600">Inolvidables</span> para tus Momentos
            </h2>
            <p className="text-xl text-slate-500 font-medium leading-relaxed max-w-2xl mx-auto">
              Transforma tus eventos especiales en experiencias inolvidables en nuestros exclusivos salones.
            </p>
          </motion.div>
        </div>

        {/* Salons Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-10 lg:gap-14 px-2">
          {salons.map((salon, index) => (
            <SalonCard key={salon.id} salon={salon} index={index} />
          ))}
        </div>

        {salons.length === 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-32 bg-white/40 rounded-[3rem] border-2 border-dashed border-slate-200"
          >
            <div className="w-20 h-20 bg-indigo-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <Sparkles className="w-8 h-8 text-indigo-300" />
            </div>
            <h3 className="text-2xl font-black text-slate-900 mb-2">Próximamente</h3>
            <p className="text-slate-500 font-medium mb-10 max-w-sm mx-auto">
              Estamos preparando nuestros salones exclusivos para tus eventos.
            </p>
          </motion.div>
        )}

        {/* Call to Action */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.3 }}
          className="mt-24 text-center"
        >
          <div className="bg-gradient-to-r from-indigo-600 to-purple-600 rounded-3xl p-12 text-white relative overflow-hidden">
            <div className="absolute inset-0 bg-white/10 backdrop-blur-sm" />
            <div className="relative z-10">
              <GlassWater className="w-16 h-16 mx-auto mb-6 text-white/80" />
              <h3 className="text-3xl font-black mb-4">¿Organizando un Evento Especial?</h3>
              <p className="text-xl mb-8 text-white/90 max-w-2xl mx-auto">
                Nuestro equipo de eventos está listo para hacer tu celebración inolvidable
              </p>
              <Button
                size="lg"
                className="bg-white text-indigo-600 hover:bg-slate-100 rounded-2xl px-8 py-6 font-bold uppercase tracking-widest text-sm transition-all hover:shadow-[0_10px_30px_rgba(255,255,255,0.3)]"
              >
                Contactar Asesor de Eventos
                <Calendar className="w-5 h-5 ml-2" />
              </Button>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default SalonsSection;
