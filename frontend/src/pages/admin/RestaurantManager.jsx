import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  UtensilsCrossed,
  Plus,
  Edit,
  Trash2,
  Eye,
  Search,
  Filter,
  ChevronDown,
  DollarSign,
  CheckCircle,
  XCircle,
  AlertCircle,
  Clock,
  Tag
} from 'lucide-react';

import api from '../../api/axios';

const RestaurantManager = () => {
  const [dishes, setDishes] = useState([]);
  const [allergens, setAllergens] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCategory, setFilterCategory] = useState('all');
  const [filterAvailable, setFilterAvailable] = useState('all');
  const [filterPrice, setFilterPrice] = useState('all');
  const [showFilters, setShowFilters] = useState(false);
  const [selectedDish, setSelectedDish] = useState(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);

  // Form data para nuevo/editar plato
  const [formData, setFormData] = useState({
    nombre: '',
    descripcion: '',
    categoria: 'principal',
    precio: 0.00,
    ingredientes: '',
    imagen: '',
    url_imagen: '',
    disponible: true,
    activo: true
  });

  // Categorías disponibles
  const categories = [
    { value: 'entrada', label: 'Entrada' },
    { value: 'principal', label: 'Plato Principal' },
    { value: 'postre', label: 'Postre' },
    { value: 'bebida', label: 'Bebida' },
    { value: 'aperitivo', label: 'Aperitivo' },
    { value: 'ensalada', label: 'Ensalada' },
    { value: 'sopa', label: 'Sopa' },
    { value: 'guarnicion', label: 'Guarnición' }
  ];

  useEffect(() => {
    fetchDishes();
    fetchAllergens();
  }, []);

  const fetchDishes = async () => {
    try {
      setLoading(true);
      const response = await api.get('/api/platos/platos/');
      const data = response.data;

      if (Array.isArray(data)) {
        setDishes(data);
      } else if (data.results) {
        setDishes(data.results);
      } else {
        setDishes([]);
      }
    } catch (error) {
      console.error('Error cargando platos:', error);
      setDishes([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchAllergens = async () => {
    try {
      const response = await api.get('/api/platos/alergenos/');
      setAllergens(response.data.results || response.data || []);
    } catch (error) {
      console.error('Error cargando alérgenos:', error);
      setAllergens([]);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const url = showEditModal
        ? `/api/platos/platos/${selectedDish.id}/`
        : '/api/platos/platos/';

      const formDataToSend = new FormData();
      Object.keys(formData).forEach(key => {
        if (formData[key] !== null) {
          if (key === 'imagen') {
            if (formData[key] instanceof File) {
              formDataToSend.append('imagen', formData[key]);
            }
          } else {
            formDataToSend.append(key, formData[key]);
          }
        }
      });

      const config = {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      };

      const response = showEditModal
        ? await api.patch(url, formDataToSend, config)
        : await api.post(url, formDataToSend, config);

      if (response.status === 200 || response.status === 201) {
        await fetchDishes();
        setShowAddModal(false);
        setShowEditModal(false);
        resetForm();
        alert(showEditModal ? 'Plato actualizado exitosamente' : 'Plato creado exitosamente');
      } else {
        alert('Error al guardar el plato');
      }
    } catch (error) {
      console.error('Error:', error);
      const msg = error.response?.data ? JSON.stringify(error.response.data) : 'Error de conexión';
      alert(`Error: ${msg}`);
    }
  };

  const handleDelete = async (dishId) => {
    if (!confirm('¿Está seguro de eliminar este plato?')) return;

    try {
      const response = await api.delete(`/api/platos/platos/${dishId}/`);

      if (response.status === 204 || response.status === 200) {
        await fetchDishes();
        alert('Plato eliminado exitosamente');
      } else {
        alert('Error al eliminar el plato');
      }
    } catch (error) {
      console.error('Error:', error);
      const errorMessage = error.response?.data?.error || 'Error de conexión o del servidor';
      alert(errorMessage);
    }
  };

  const handleEdit = (dish) => {
    setSelectedDish(dish);
    setFormData({
      nombre: dish.nombre,
      descripcion: dish.descripcion || '',
      categoria: dish.categoria,
      precio: dish.precio,
      ingredientes: dish.ingredientes || '',
      imagen: dish.imagen || '',
      url_imagen: dish.url_imagen || '',
      disponible: dish.disponible,
      activo: dish.activo
    });
    setShowEditModal(true);
  };

  const resetForm = () => {
    setFormData({
      nombre: '',
      descripcion: '',
      categoria: 'principal',
      precio: 0.00,
      ingredientes: '',
      imagen: '',
      url_imagen: '',
      disponible: true,
      activo: true
    });
    setSelectedDish(null);
  };

  const getAvailabilityIcon = (available) => {
    return available ? 
      <CheckCircle className="w-4 h-4 text-green-500" /> : 
      <XCircle className="w-4 h-4 text-red-500" />;
  };

  const getAvailabilityColor = (available) => {
    return available ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800';
  };

  // Filtrar platos
  const filteredDishes = dishes.filter(dish => {
    const matchesSearch = dish.nombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (dish.descripcion && dish.descripcion.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (dish.ingredientes && dish.ingredientes.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesCategory = filterCategory === 'all' || dish.categoria === filterCategory;
    const matchesAvailable = filterAvailable === 'all' || 
      (filterAvailable === 'available' && dish.disponible) ||
      (filterAvailable === 'unavailable' && !dish.disponible);
    const matchesPrice = filterPrice === 'all' ||
      (filterPrice === 'low' && dish.precio < 10) ||
      (filterPrice === 'medium' && dish.precio >= 10 && dish.precio < 25) ||
      (filterPrice === 'high' && dish.precio >= 25);

    return matchesSearch && matchesCategory && matchesAvailable && matchesPrice;
  });

  // Estadísticas
  const stats = {
    total: dishes.length,
    disponibles: dishes.filter(d => d.disponible).length,
    no_disponibles: dishes.filter(d => !d.disponible).length,
    entradas: dishes.filter(d => d.categoria === 'entrada').length,
    principales: dishes.filter(d => d.categoria === 'principal').length
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Gestión de Restaurante</h1>
          <p className="text-slate-500 mt-1">Administra todos los platos del menú</p>
        </div>
        <button
          onClick={() => {
            resetForm();
            setShowAddModal(true);
          }}
          className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
        >
          <Plus className="w-4 h-4" />
          Nuevo Plato
        </button>
      </div>

      {/* Estadísticas */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        <div className="bg-white p-4 rounded-lg border border-slate-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-500">Total</p>
              <p className="text-2xl font-bold text-slate-900">{stats.total}</p>
            </div>
            <UtensilsCrossed className="w-8 h-8 text-blue-500" />
          </div>
        </div>

        <div className="bg-white p-4 rounded-lg border border-slate-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-500">Disponibles</p>
              <p className="text-2xl font-bold text-green-600">{stats.disponibles}</p>
            </div>
            <CheckCircle className="w-8 h-8 text-green-500" />
          </div>
        </div>

        <div className="bg-white p-4 rounded-lg border border-slate-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-500">No Disponibles</p>
              <p className="text-2xl font-bold text-red-600">{stats.no_disponibles}</p>
            </div>
            <XCircle className="w-8 h-8 text-red-500" />
          </div>
        </div>

        <div className="bg-white p-4 rounded-lg border border-slate-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-500">Entradas</p>
              <p className="text-2xl font-bold text-orange-600">{stats.entradas}</p>
            </div>
            <Tag className="w-8 h-8 text-orange-500" />
          </div>
        </div>

        <div className="bg-white p-4 rounded-lg border border-slate-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-500">Principales</p>
              <p className="text-2xl font-bold text-purple-600">{stats.principales}</p>
            </div>
            <DollarSign className="w-8 h-8 text-purple-500" />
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
                placeholder="Buscar plato..."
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
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
            <select
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
              className="px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">Todas las categorías</option>
              {categories.map(cat => (
                <option key={cat.value} value={cat.value}>{cat.label}</option>
              ))}
            </select>

            <select
              value={filterAvailable}
              onChange={(e) => setFilterAvailable(e.target.value)}
              className="px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">Todos los estados</option>
              <option value="available">Disponibles</option>
              <option value="unavailable">No disponibles</option>
            </select>

            <select
              value={filterPrice}
              onChange={(e) => setFilterPrice(e.target.value)}
              className="px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">Todos los precios</option>
              <option value="low">Menos de $10</option>
              <option value="medium">$10 - $25</option>
              <option value="high">$25 o más</option>
            </select>
          </div>
        )}
      </div>

      {/* Lista de Platos */}
      <div className="bg-white rounded-lg border border-slate-200 overflow-hidden">
        {loading ? (
          <div className="p-8 text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
            <p className="mt-2 text-slate-500">Cargando platos...</p>
          </div>
        ) : filteredDishes.length === 0 ? (
          <div className="p-8 text-center text-slate-500">
            <UtensilsCrossed className="w-12 h-12 mx-auto mb-4 text-slate-300" />
            <p>No se encontraron platos</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-slate-50 border-b border-slate-200">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Plato</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Categoría</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Precio</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Estado</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Acciones</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-slate-200">
                {filteredDishes.map((dish) => (
                  <motion.tr
                    key={dish.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="hover:bg-slate-50"
                  >
                    <td className="px-4 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="flex-shrink-0 h-10 w-10 bg-orange-100 rounded-full flex items-center justify-center">
                          <UtensilsCrossed className="h-5 w-5 text-orange-600" />
                        </div>
                        <div className="ml-4">
                          <div className="text-sm font-medium text-slate-900">{dish.nombre}</div>
                          <div className="text-sm text-slate-500 truncate max-w-xs">{dish.descripcion}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                        {categories.find(cat => cat.value === dish.categoria)?.label || dish.categoria}
                      </span>
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-slate-900">
                        ${parseFloat(dish.precio || 0).toFixed(2)}
                      </div>
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap">
                      <span className={`inline-flex items-center gap-1 px-2 py-1 text-xs font-medium rounded-full ${getAvailabilityColor(dish.disponible)}`}>
                        {getAvailabilityIcon(dish.disponible)}
                        {dish.disponible ? 'Disponible' : 'No Disponible'}
                      </span>
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap text-sm font-medium">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => setSelectedDish(dish)}
                          className="p-1 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-full transition-colors"
                          title="Ver Detalles"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleEdit(dish)}
                          className="p-1 text-slate-400 hover:text-amber-600 hover:bg-amber-50 rounded-full transition-colors"
                          title="Editar"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(dish.id)}
                          className="p-1 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-full transition-colors"
                          title="Eliminar"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modal Agregar/Editar Plato - Continuará en la siguiente parte */}
      {(showAddModal || showEditModal) && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-lg p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto"
          >
            <h2 className="text-xl font-bold text-slate-900 mb-4">
              {showEditModal ? 'Editar Plato' : 'Nuevo Plato'}
            </h2>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Nombre del Plato *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.nombre}
                    onChange={(e) => setFormData({ ...formData, nombre: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Ej: Ensalada César"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Categoría *
                  </label>
                  <select
                    required
                    value={formData.categoria}
                    onChange={(e) => setFormData({ ...formData, categoria: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    {categories.map(cat => (
                      <option key={cat.value} value={cat.value}>{cat.label}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Precio ($) *
                  </label>
                  <input
                    type="number"
                    required
                    step="0.01"
                    min="0"
                    value={formData.precio}
                    onChange={(e) => setFormData({ ...formData, precio: parseFloat(e.target.value) })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="15.00"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Descripción
                </label>
                <textarea
                  value={formData.descripcion}
                  onChange={(e) => setFormData({ ...formData, descripcion: e.target.value })}
                  rows={3}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Descripción detallada del plato..."
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Ingredientes
                </label>
                <textarea
                  value={formData.ingredientes}
                  onChange={(e) => setFormData({ ...formData, ingredientes: e.target.value })}
                  rows={2}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Ingredientes separados por comas..."
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Imagen del Plato
                </label>
                <div className="space-y-2">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => {
                      const file = e.target.files[0];
                      if (file) {
                        setFormData({ ...formData, imagen: file });
                      }
                    }}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                  />
                  
                  {/* Previsualización */}
                  {(formData.imagen instanceof File) && (
                    <div className="relative w-full h-32 rounded-lg overflow-hidden border border-slate-200">
                      <img
                        src={URL.createObjectURL(formData.imagen)}
                        alt="Previsualización"
                        className="w-full h-full object-cover"
                      />
                    </div>
                  )}
                  
                  {(typeof formData.imagen === 'string' && formData.imagen !== '') && (
                    <div className="relative w-full h-32 rounded-lg overflow-hidden border border-slate-200">
                      <img
                        src={formData.imagen}
                        alt="Actual"
                        className="w-full h-full object-cover"
                      />
                    </div>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-4">
                <div className="flex items-center">
                  <input
                    type="checkbox"
                    id="disponible"
                    checked={formData.disponible}
                    onChange={(e) => setFormData({ ...formData, disponible: e.target.checked })}
                    className="mr-2"
                  />
                  <label htmlFor="disponible" className="text-sm text-slate-700">
                    Disponible
                  </label>
                </div>

                <div className="flex items-center">
                  <input
                    type="checkbox"
                    id="activo"
                    checked={formData.activo}
                    onChange={(e) => setFormData({ ...formData, activo: e.target.checked })}
                    className="mr-2"
                  />
                  <label htmlFor="activo" className="text-sm text-slate-700">
                    Activo
                  </label>
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => {
                    setShowAddModal(false);
                    setShowEditModal(false);
                    resetForm();
                  }}
                  className="px-4 py-2 border border-slate-200 rounded-lg hover:bg-slate-50"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                >
                  {showEditModal ? 'Actualizar' : 'Crear'} Plato
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}

      {/* Modal Ver Detalles */}
      {selectedDish && !showEditModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-lg p-6 w-full max-w-lg"
          >
            <div className="flex justify-between items-start mb-4">
              <h2 className="text-xl font-bold text-slate-900">Detalles del Plato</h2>
              <button
                onClick={() => setSelectedDish(null)}
                className="text-slate-400 hover:text-slate-600"
              >
                <XCircle className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4">
              <div className="flex items-center gap-4">
                <div className="h-16 w-16 bg-orange-100 rounded-full flex items-center justify-center">
                  <UtensilsCrossed className="h-8 w-8 text-orange-600" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-slate-900">{selectedDish.nombre}</h3>
                  <span className={`inline-flex items-center gap-1 px-2 py-1 text-xs font-medium rounded-full ${getAvailabilityColor(selectedDish.disponible)}`}>
                    {getAvailabilityIcon(selectedDish.disponible)}
                    {selectedDish.disponible ? 'Disponible' : 'No Disponible'}
                  </span>
                </div>
              </div>

              {selectedDish.url_imagen_completa && (
                <div className="w-full h-48 rounded-xl overflow-hidden mb-4 border border-slate-100 shadow-inner">
                  <img
                    src={selectedDish.url_imagen_completa}
                    alt={`Plato ${selectedDish.nombre}`}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      e.target.onerror = null;
                      e.target.src = 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80';
                    }}
                  />
                </div>
              )}

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-slate-500">Categoría</p>
                  <p className="font-medium">{categories.find(cat => cat.value === selectedDish.categoria)?.label || selectedDish.categoria}</p>
                </div>
                <div>
                  <p className="text-sm text-slate-500">Precio</p>
                  <p className="font-medium">${parseFloat(selectedDish.precio || 0).toFixed(2)}</p>
                </div>
              </div>

              {selectedDish.descripcion && (
                <div>
                  <p className="text-sm text-slate-500 mb-1">Descripción</p>
                  <p className="text-slate-700">{selectedDish.descripcion}</p>
                </div>
              )}

              {selectedDish.lista_ingredientes && selectedDish.lista_ingredientes.length > 0 && (
                <div>
                  <p className="text-sm text-slate-500 mb-1">Ingredientes</p>
                  <div className="flex flex-wrap gap-1">
                    {selectedDish.lista_ingredientes.map((ingrediente, index) => (
                      <span key={index} className="inline-block px-2 py-1 text-xs bg-gray-100 text-gray-700 rounded">
                        {ingrediente}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {selectedDish.alergenos_detalle && selectedDish.alergenos_detalle.length > 0 && (
                <div>
                  <p className="text-sm text-slate-500 mb-1">Alérgenos</p>
                  <div className="flex flex-wrap gap-1">
                    {selectedDish.alergenos_detalle.map((alergeno, index) => (
                      <span key={index} className="inline-block px-2 py-1 text-xs bg-red-100 text-red-700 rounded">
                        {alergeno.nombre}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex justify-end pt-4">
                <button
                  onClick={() => setSelectedDish(null)}
                  className="px-4 py-2 bg-slate-100 text-slate-700 rounded-lg hover:bg-slate-200"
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

export default RestaurantManager;
