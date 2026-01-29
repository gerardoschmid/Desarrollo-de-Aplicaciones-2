import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  Plus,
  Edit,
  Trash2,
  Search,
  Filter,
  ChevronDown,
  RefreshCw,
  UtensilsCrossed,
  Users,
  CheckCircle,
  XCircle,
  AlertCircle,
  Wrench,
  Eye,
  Image,
  Upload,
  X
} from 'lucide-react';
import api from '../../api/axios';

const GestionMesas = () => {
  const [mesas, setMesas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCapacity, setFilterCapacity] = useState('all');
  const [showFilters, setShowFilters] = useState(false);
  const [selectedMesa, setSelectedMesa] = useState(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedImage, setSelectedImage] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  
  // Form data para nueva/editar mesa
  const [formData, setFormData] = useState({
    numero_mesa: '',
    capacidad: 2,
    imagen: null
  });

  useEffect(() => {
    fetchMesas();
  }, []);

  const fetchMesas = async () => {
    try {
      setLoading(true);
      const response = await api.get('/api/mesas-restaurante/mesas/');
      setMesas(response.data.results || response.data || []);
    } catch (error) {
      console.error('Error cargando mesas:', error);
      setMesas([]);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const url = showEditModal
        ? `/api/mesas-restaurante/mesas/${selectedMesa.id}/`
        : '/api/mesas-restaurante/mesas/';

      const formDataToSend = new FormData();
      formDataToSend.append('numero_mesa', formData.numero_mesa);
      formDataToSend.append('capacidad', formData.capacidad);
      
      // Manejar la imagen correctamente para edición y creación
      if (selectedImage) {
        formDataToSend.append('imagen', selectedImage);
        console.log('Imagen seleccionada:', selectedImage.name, selectedImage.size);
      } else if (showEditModal && !selectedImage) {
        // Editando sin cambiar imagen - no enviar el campo imagen
        console.log('Editando sin cambiar imagen');
      }

      const config = {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      };

      const response = showEditModal
        ? await api.put(url, formDataToSend, config)
        : await api.post(url, formDataToSend, config);

      if (response.status === 200 || response.status === 201) {
        await fetchMesas();
        setShowAddModal(false);
        setShowEditModal(false);
        resetForm();
        alert(showEditModal ? 'Mesa actualizada exitosamente' : 'Mesa creada exitosamente');
      } else {
        alert('Error al guardar la mesa');
      }
    } catch (error) {
      console.error('Error:', error);
      const msg = error.response?.data ? JSON.stringify(error.response.data) : 'Error de conexión';
      alert(`Error: ${msg}`);
    }
  };

  const handleEdit = (mesa) => {
    setSelectedMesa(mesa);
    setFormData({
      numero_mesa: mesa.numero_mesa,
      capacidad: mesa.capacidad,
      imagen: null
    });
    setImagePreview(mesa.imagen_url || null);
    setShowEditModal(true);
  };

  const resetForm = () => {
    setFormData({
      numero_mesa: '',
      capacidad: 2,
      imagen: null
    });
    setSelectedMesa(null);
    setSelectedImage(null);
    setImagePreview(null);
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setSelectedImage(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const clearImage = () => {
    setSelectedImage(null);
    setImagePreview(null);
    setFormData({...formData, imagen: null});
  };

  const handleDelete = async (mesaId) => {
    if (!confirm('¿Está seguro de eliminar esta mesa?')) return;

    try {
      const response = await api.delete(`/api/mesas-restaurante/mesas/${mesaId}/`);

      if (response.status === 204 || response.status === 200) {
        await fetchMesas();
        alert('Mesa eliminada exitosamente');
      } else {
        alert('Error al eliminar la mesa');
      }
    } catch (error) {
      console.error('Error:', error);
      const errorMessage = error.response?.data?.error || 'Error de conexión o del servidor';
      alert(errorMessage);
    }
  };

  // Filtrar mesas
  const filteredMesas = mesas.filter(mesa => {
    const matchesSearch = mesa.numero_mesa?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCapacity = filterCapacity === 'all' || mesa.capacidad === parseInt(filterCapacity);

    return matchesSearch && matchesCapacity;
  });

  // Estadísticas
  const stats = {
    total: mesas.length,
    capacidad_total: mesas.reduce((sum, mesa) => sum + (mesa.capacidad || 0), 0),
    mesas_2_personas: mesas.filter(m => m.capacidad === 2).length,
    mesas_4_personas: mesas.filter(m => m.capacidad === 4).length
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Gestión de Mesas</h1>
          <p className="text-slate-500 mt-1">Administra las mesas del restaurante</p>
        </div>
        <button
          onClick={() => {
            resetForm();
            setShowAddModal(true);
          }}
          className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
        >
          <Plus className="w-4 h-4" />
          Nueva Mesa
        </button>
      </div>

      {/* Estadísticas */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-lg border border-slate-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-500">Total Mesas</p>
              <p className="text-2xl font-bold text-slate-900">{stats.total}</p>
            </div>
            <UtensilsCrossed className="w-8 h-8 text-blue-500" />
          </div>
        </div>

        <div className="bg-white p-4 rounded-lg border border-slate-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-500">Capacidad Total</p>
              <p className="text-2xl font-bold text-purple-600">{stats.capacidad_total}</p>
            </div>
            <Users className="w-8 h-8 text-purple-500" />
          </div>
        </div>

        <div className="bg-white p-4 rounded-lg border border-slate-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-500">Mesas 2 Personas</p>
              <p className="text-2xl font-bold text-green-600">{stats.mesas_2_personas}</p>
            </div>
            <Users className="w-8 h-8 text-green-500" />
          </div>
        </div>

        <div className="bg-white p-4 rounded-lg border border-slate-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-500">Mesas 4+ Personas</p>
              <p className="text-2xl font-bold text-orange-600">{stats.mesas_4_personas}</p>
            </div>
            <Users className="w-8 h-8 text-orange-500" />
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
                placeholder="Buscar mesa..."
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
          <div className="grid grid-cols-1 md:grid-cols-1 gap-4 mt-4">
            <select
              value={filterCapacity}
              onChange={(e) => setFilterCapacity(e.target.value)}
              className="px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">Todas las capacidades</option>
              {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(cap => (
                <option key={cap} value={cap}>{cap} personas</option>
              ))}
            </select>
          </div>
        )}
      </div>

      {/* Lista de Mesas */}
      <div className="bg-white rounded-lg border border-slate-200 overflow-hidden">
        {loading ? (
          <div className="p-8 text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
            <p className="mt-2 text-slate-500">Cargando mesas...</p>
          </div>
        ) : filteredMesas.length === 0 ? (
          <div className="p-8 text-center text-slate-500">
            <UtensilsCrossed className="w-12 h-12 mx-auto mb-4 text-slate-300" />
            <p>No se encontraron mesas</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-slate-50 border-b border-slate-200">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Mesa</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Capacidad</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Imagen</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Acciones</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-slate-200">
                {filteredMesas.map((mesa) => (
                  <motion.tr
                    key={mesa.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="hover:bg-slate-50"
                  >
                    <td className="px-4 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="flex-shrink-0 h-10 w-10 bg-blue-100 rounded-full flex items-center justify-center">
                          <UtensilsCrossed className="h-5 w-5 text-blue-600" />
                        </div>
                        <div className="ml-4">
                          <div className="text-sm font-medium text-slate-900">{mesa.numero_mesa}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap">
                      <div className="flex items-center text-sm text-slate-500">
                        <Users className="w-4 h-4 mr-1" />
                        {mesa.capacidad} personas
                      </div>
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap">
                      {mesa.imagen_url ? (
                        <img 
                          src={mesa.imagen_url} 
                          alt={mesa.numero_mesa}
                          className="h-10 w-10 rounded object-cover"
                        />
                      ) : (
                        <div className="h-10 w-10 bg-slate-100 rounded flex items-center justify-center">
                          <UtensilsCrossed className="w-5 h-5 text-slate-400" />
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap text-sm font-medium">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => setSelectedMesa(mesa)}
                          className="p-1 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-full transition-colors"
                          title="Ver Detalles"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleEdit(mesa)}
                          className="p-1 text-slate-400 hover:text-amber-600 hover:bg-amber-50 rounded-full transition-colors"
                          title="Editar"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(mesa.id)}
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

      {/* Modal Agregar/Editar Mesa */}
      {(showAddModal || showEditModal) && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-lg p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto"
          >
            <h2 className="text-xl font-bold text-slate-900 mb-4">
              {showEditModal ? 'Editar Mesa' : 'Nueva Mesa'}
            </h2>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Número de Mesa *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.numero_mesa}
                    onChange={(e) => setFormData({ ...formData, numero_mesa: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Ej: M1"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Capacidad *
                  </label>
                  <select
                    required
                    value={formData.capacidad}
                    onChange={(e) => setFormData({ ...formData, capacidad: parseInt(e.target.value) })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(cap => (
                      <option key={cap} value={cap}>{cap} personas</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Imagen de la Mesa
                  </label>
                  <div className="space-y-2">
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => {
                        const file = e.target.files[0];
                        if (file) {
                          setSelectedImage(file);
                          const reader = new FileReader();
                          reader.onloadend = () => {
                            setImagePreview(reader.result);
                          };
                          reader.readAsDataURL(file);
                        }
                      }}
                      className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                    />
                    {/* Previsualización */}
                    {imagePreview && (
                      <div className="relative w-full h-32 rounded-lg overflow-hidden border border-slate-200">
                        <img
                          src={imagePreview}
                          alt="Previsualización"
                          className="w-full h-full object-cover"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedImage(null);
                            setImagePreview(null);
                          }}
                          className="absolute top-2 right-2 bg-red-500 text-white p-1 rounded-full hover:bg-red-600"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    )}
                  </div>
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
                  {showEditModal ? 'Actualizar' : 'Crear'} Mesa
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}

      {/* Modal Ver Detalles */}
      {selectedMesa && !showEditModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-lg p-6 w-full max-w-lg"
          >
            <div className="flex justify-between items-start mb-4">
              <h2 className="text-xl font-bold text-slate-900">Detalles de Mesa</h2>
              <button
                onClick={() => setSelectedMesa(null)}
                className="text-slate-400 hover:text-slate-600"
              >
                <XCircle className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4">
              <div className="flex items-center gap-4">
                <div className="h-16 w-16 bg-blue-100 rounded-full flex items-center justify-center">
                  <UtensilsCrossed className="h-8 w-8 text-blue-600" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-slate-900">{selectedMesa.numero_mesa}</h3>
                  <p className="text-sm text-slate-500">Mesa de restaurante</p>
                </div>
              </div>

              {selectedMesa.imagen_url && (
                <div className="w-full h-48 rounded-xl overflow-hidden mb-4 border border-slate-100 shadow-inner">
                  <img
                    src={selectedMesa.imagen_url}
                    alt={`Mesa ${selectedMesa.numero_mesa}`}
                    className="w-full h-full object-cover"
                  />
                </div>
              )}

              <div className="grid grid-cols-1 gap-4">
                <div>
                  <p className="text-sm text-slate-500">Capacidad</p>
                  <p className="font-medium">{selectedMesa.capacidad} personas</p>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
};

export default GestionMesas;
