import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import {
  Users,
  Clock,
  MapPin,
  Star,
  Calendar,
  CheckCircle,
  UtensilsCrossed
} from 'lucide-react';
import { Button } from './ui/button';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import api from '../api/axios';

const TablesSection = () => {
  const [tables, setTables] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchTables();
  }, []);

  const fetchTables = async () => {
    try {
      setLoading(true);
      const response = await api.get('/api/restaurante_mesa/mesas/');
      const backendTables = response.data;

      // Mapear mesas del backend al formato del frontend - USANDO DATA REAL DEL ADMIN
      const mappedTables = backendTables.map(table => ({
        id: table.id,
        number: table.numero_mesa || `Mesa ${table.id}`,
        capacity: table.capacidad || 4,
        image: table.imagen_url || table.imagen,
        available: true, // Podemos agregar lógica de disponibilidad después
        features: [
          'Servicio de Mesa',
          'Ambiente Climatizado',
          'WiFi Premium',
          'Atención Personalizada'
        ],
        pricePerPerson: 25, // Puede ser configurable en el futuro
        rating: 4.7 + (Math.random() * 0.3), // Puede ser agregado al modelo
        reviews: Math.floor(Math.random() * 50) + 20, // Puede ser agregado al modelo
        description: `Mesa ${table.numero_mesa} con capacidad para ${table.capacidad || 4} personas. Espacio perfecto disfrutar de nuestra gastronomía.`
      }));

      setTables(mappedTables);
    } catch (error) {
      console.error('Error obteniendo mesas:', error);
      // Datos de ejemplo si falla la API
      setTables([
        {
          id: 1,
          number: "Mesa Real",
          capacity: 6,
          image: null,
          available: true,
          features: ['Servicio de Mesa', 'Vista al Jardín', 'Climatización', 'WiFi Premium'],
          pricePerPerson: 25,
          rating: 4.9,
          reviews: 87,
          description: "Espacio exclusivo para 6 personas con servicio premium y ambiente sofisticado."
        },
        {
          id: 2,
          number: "Mesa Imperial",
          capacity: 4,
          image: null,
          available: true,
          features: ['Servicio de Mesa', 'Terraza Privada', 'Climatización'],
          pricePerPerson: 30,
          rating: 4.8,
          reviews: 65,
          description: "Rincón íntimo para 4 personas con vista a la terraza y servicio personalizado."
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleReserveTable = (table) => {
    // Navegar a página de reservas con la mesa seleccionada
    // navigate('/reservar-mesa', { state: { selectedTable: table } });
    console.log('Reservando mesa:', table);
  };

  const TableCard = ({ table, index }) => {
    const imageUrl = table.image 
      ? (table.image.startsWith('http') 
          ? table.image 
          : `http://127.0.0.1:8000${table.image}`)
      : null;

    return (
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6, delay: index * 0.1 }}
        className="group h-full"
      >
        <Card className="h-full overflow-hidden border-0 bg-white/80 backdrop-blur-sm shadow-[0_4px_20px_rgba(0,0,0,0.05)] hover:shadow-[0_20px_40px_rgba(0,0,0,0.1)] transition-all duration-500 rounded-3xl flex flex-col">
          <div className="relative aspect-[4/3] overflow-hidden">
            {imageUrl ? (
              <img
                src={imageUrl}
                alt={table.number}
                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700 ease-out"
                onError={(e) => {
                  e.target.onerror = null;
                  e.target.src = 'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80';
                }}
              />
            ) : (
              <div className="w-full h-full bg-gradient-to-br from-orange-100 to-amber-100 flex items-center justify-center">
                <UtensilsCrossed className="w-16 h-16 text-orange-400" />
              </div>
            )}
            
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

            <div className="absolute top-4 left-4 flex flex-col gap-2">
              <Badge className="bg-orange-500 hover:bg-orange-600 text-white border-0 px-3 py-1 font-bold shadow-lg">
                <Users className="w-3 h-3 mr-1" /> {table.capacity} Personas
              </Badge>
              {table.rating >= 4.8 && (
                <Badge className="bg-amber-500 hover:bg-amber-600 text-white border-0 px-3 py-1 font-bold shadow-lg">
                  <Star className="w-3 h-3 mr-1 fill-white" /> Popular
                </Badge>
              )}
            </div>
          </div>

          <CardContent className="p-6 flex-1 flex flex-col">
            <div className="flex justify-between items-start mb-4">
              <div>
                <h3 className="text-xl font-black text-slate-900 group-hover:text-orange-600 transition-colors uppercase tracking-tight">
                  {table.number}
                </h3>
                <div className="flex items-center gap-2 mt-1">
                  <div className="flex items-center">
                    <Star className="w-4 h-4 text-amber-400 fill-current" />
                    <span className="text-sm font-medium text-slate-600 ml-1">
                      {table.rating.toFixed(1)}
                    </span>
                  </div>
                  <span className="text-slate-300">•</span>
                  <span className="text-sm text-slate-500">
                    {table.reviews} reseñas
                  </span>
                </div>
              </div>
            </div>

            <p className="text-slate-500 text-sm mb-4 line-clamp-2 leading-relaxed">
              {table.description}
            </p>

            <div className="grid grid-cols-2 gap-y-3 gap-x-4 mb-6 text-sm">
              <div className="flex items-center gap-2 text-slate-500 font-medium">
                <div className="w-8 h-8 rounded-lg bg-orange-50 flex items-center justify-center">
                  <Users className="w-4 h-4 text-orange-500" />
                </div>
                <span>{table.capacity} Personas</span>
              </div>
              <div className="flex items-center gap-2 text-slate-500 font-medium">
                <div className="w-8 h-8 rounded-lg bg-orange-50 flex items-center justify-center">
                  <Calendar className="w-4 h-4 text-orange-500" />
                </div>
                <span>Reserva Rápida</span>
              </div>
            </div>

            <div className="mb-6">
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Servicios Incluidos</p>
              <div className="flex flex-wrap gap-x-4 gap-y-2">
                {table.features.slice(0, 3).map((feature, idx) => (
                  <span key={idx} className="inline-flex items-center text-[10px] font-bold text-slate-600 uppercase tracking-tighter">
                    <CheckCircle className="w-2.5 h-2.5 mr-1 text-emerald-500 shadow-sm" /> {feature}
                  </span>
                ))}
              </div>
            </div>

            <div className="mt-auto pt-6 border-t border-slate-100 flex items-center justify-between">
              <div>
                <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Desde</p>
                <div className="flex items-baseline gap-2">
                  <span className="text-2xl font-black text-slate-900">${table.pricePerPerson}</span>
                  <span className="text-xs text-slate-500 font-medium">por persona</span>
                </div>
              </div>
              <Button
                className="rounded-2xl bg-orange-600 hover:bg-orange-700 text-white px-6 py-6 font-bold uppercase tracking-widest text-xs transition-all hover:shadow-[0_10px_20px_rgba(251,146,60,0.3)] group/btn"
                onClick={() => handleReserveTable(table)}
              >
                Reservar
                <Calendar className="w-4 h-4 ml-2 group-hover/btn:translate-x-1 transition-transform" />
              </Button>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    );
  };

  if (loading) {
    return (
      <section className="py-32 bg-gradient-to-br from-orange-50 to-amber-50 relative overflow-hidden">
        <div className="container mx-auto px-6 lg:px-12">
          <div className="flex flex-col items-center justify-center py-32">
            <div className="relative w-20 h-20">
              <div className="absolute inset-0 border-4 border-orange-100 rounded-full" />
              <div className="absolute inset-0 border-4 border-orange-600 border-t-transparent rounded-full animate-spin" />
            </div>
            <p className="mt-8 text-slate-400 font-bold uppercase tracking-widest text-sm animate-pulse">
              Cargando mesas disponibles...
            </p>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section id="mesas" className="py-32 bg-gradient-to-br from-orange-50 to-amber-50 relative overflow-hidden">
      {/* Background Decorative Elements */}
      <div className="absolute top-0 right-0 w-1/3 h-1/3 bg-orange-100 rounded-full blur-[120px] -translate-y-1/2 translate-x-1/2 opacity-50" />
      <div className="absolute bottom-0 left-0 w-1/4 h-1/4 bg-amber-100 rounded-full blur-[100px] translate-y-1/2 -translate-x-1/2 opacity-50" />

      <div className="container mx-auto px-6 lg:px-12 relative z-10">
        {/* Header */}
        <div className="max-w-4xl mx-auto text-center mb-24">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <Badge className="mb-6 bg-orange-500/10 text-orange-600 border-orange-200 px-4 py-1.5 rounded-full font-bold uppercase tracking-widest text-xs">
              Reservas de Restaurante
            </Badge>
            <h2 className="text-5xl md:text-7xl font-black text-slate-950 mb-8 tracking-tight leading-[1.1]">
              Espacios <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-600 to-amber-600">Exclusivos</span> para Disfrutar
            </h2>
            <p className="text-xl text-slate-500 font-medium leading-relaxed max-w-2xl mx-auto">
              Reserva tu mesa perfecta y disfruta de una experiencia culinaria inolvidable en nuestro restaurante.
            </p>
          </motion.div>
        </div>

        {/* Tables Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10 lg:gap-14 px-2">
          {tables.map((table, index) => (
            <TableCard key={table.id} table={table} index={index} />
          ))}
        </div>

        {tables.length === 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-32 bg-white/40 rounded-[3rem] border-2 border-dashed border-slate-200"
          >
            <div className="w-20 h-20 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <UtensilsCrossed className="w-8 h-8 text-orange-300" />
            </div>
            <h3 className="text-2xl font-black text-slate-900 mb-2">Próximamente</h3>
            <p className="text-slate-500 font-medium mb-10 max-w-sm mx-auto">
              Estamos preparando nuestras mesas exclusivas para ti.
            </p>
          </motion.div>
        )}
      </div>
    </section>
  );
};

export default TablesSection;
