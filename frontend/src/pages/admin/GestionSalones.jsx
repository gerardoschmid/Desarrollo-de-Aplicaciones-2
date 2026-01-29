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
  Crown,
  Users,
  CheckCircle,
  XCircle,
  AlertCircle,
  Wrench,
  Eye,
  Image,
  Upload,
  X,
  FileText
} from 'lucide-react';
import api from '../../api/axios';

const GestionSalones = () => {
  const [salones, setSalones] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCapacity, setFilterCapacity] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');
  const [showFilters, setShowFilters] = useState(false);
  const [selectedSalon, setSelectedSalon] = useState(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedImage, setSelectedImage] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  
  // Form data para nueva/editar salón
  const [formData, setFormData] = useState({
    nombre: '',
    descripcion: '',
    capacidad: 50,
    estado: 'disponible',
    imagen: null
  });

  useEffect(() => {
    fetchSalones();
  }, []);

  const fetchSalones = async () => {
    try {
      setLoading(true);
      const response = await api.get('/api/salones-eventos/salones/');
      setSalones(response.data.results || response.data || []);
    } catch (error) {
      console.error('Error cargando salones:', error);
      setSalones([]);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const url = showEditModal
        ? `/api/salones-eventos/salones/${selectedSalon.id}/`
        : '/api/salones-eventos/salones/';

      const formDataToSend = new FormData();
      formDataToSend.append('nombre', formData.nombre);
      formDataToSend.append('descripcion', formData.descripcion);
      formDataToSend.append('capacidad', formData.capacidad);
      formDataToSend.append('estado', formData.estado);
      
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
        await fetchSalones();
        setShowAddModal(false);
        setShowEditModal(false);
        resetForm();
        alert(showEditModal ? 'Salón actualizado exitosamente' : 'Salón creado exitosamente');
      } else {
        alert('Error al guardar el salón');
      }
    } catch (error) {
      console.error('Error:', error);
      const msg = error.response?.data ? JSON.stringify(error.response.data) : 'Error de conexión';
      alert(`Error: ${msg}`);
    }
  };

  const handleEdit = (salon) => {
    setSelectedSalon(salon);
    setFormData({
      nombre: salon.nombre,
      descripcion: salon.descripcion || '',
      capacidad: salon.capacidad || 50,
      estado: salon.estado || 'disponible',
      imagen: null
    });
    setImagePreview(salon.imagen_url || null);
    setShowEditModal(true);
  };

  const resetForm = () => {
    setFormData({
      nombre: '',
      descripcion: '',
      capacidad: 50,
      estado: 'disponible',
      imagen: null
    });
    setSelectedSalon(null);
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

  const handleDelete = async (salonId) => {
    if (!confirm('¿Está seguro de eliminar este salón?')) return;

    try {
      const response = await api.delete(`/api/salones-eventos/salones/${salonId}/`);

      if (response.status === 204 || response.status === 200) {
        await fetchSalones();
        alert('Salón eliminado exitosamente');
      } else {
        alert('Error al eliminar el salón');
      }
    } catch (error) {
      console.error('Error:', error);
      const errorMessage = error.response?.data?.error || 'Error de conexión o del servidor';
      alert(errorMessage);
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'disponible':
        return <CheckCircle className="w-4 h-4 text-green-500" />;
      case 'ocupado':
        return <XCircle className="w-4 h-4 text-red-500" />;
      case 'mantenimiento':
        return <Wrench className="w-4 h-4 text-gray-500" />;
      default:
        return <AlertCircle className="w-4 h-4 text-gray-500" />;
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'disponible':
        return 'bg-green-100 text-green-800';
      case 'ocupado':
        return 'bg-red-100 text-red-800';
      case 'mantenimiento':
        return 'bg-gray-100 text-gray-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  // Filtrar salones
  const filteredSalones = salones.filter(salon => {
    const matchesSearch = salon.nombre?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         salon.descripcion?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCapacity = filterCapacity === 'all' || salon.capacidad === parseInt(filterCapacity);
    const matchesStatus = filterStatus === 'all' || salon.estado === filterStatus;

    return matchesSearch && matchesCapacity && matchesStatus;
  });

  // Estadísticas
  const stats = {
    total: salones.length,
    disponibles: salones.filter(s => s.estado === 'disponible').length,
    ocupados: salones.filter(s => s.estado === 'ocupado').length,
    mantenimiento: salones.filter(s => s.estado === 'mantenimiento').length
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Gestión de Salones</h1>
          <p className="text-slate-500 mt-1">Administra los salones de eventos</p>
        </div>
        <button
          onClick={() => {
            resetForm();
            setShowAddModal(true);
          }}
          className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
        >
          <Plus className="w-4 h-4" />
          Nuevo Salón
        </button>
      </div>

      {/* Estadísticas */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-lg border border-slate-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-500">Total</p>
              <p className="text-2xl font-bold text-slate-900">{stats.total}</p>
            </div>
            <Crown className="w-8 h-8 text-blue-500" />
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
              <p className="text-sm text-slate-500">Ocupados</p>
              <p className="text-2xl font-bold text-red-600">{stats.ocupados}</p>
            </div>
            <XCircle className="w-8 h-8 text-red-500" />
          </div>
        </div>

        <div className="bg-white p-4 rounded-lg border border-slate-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-500">Mantenimiento</p>
              <p className="text-2xl font-bold text-gray-600">{stats.mantenimiento}</p>
            </div>
            <Wrench className="w-8 h-8 text-gray-500" />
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
                placeholder="Buscar salón..."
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
              value={filterCapacity}
              onChange={(e) => setFilterCapacity(e.target.value)}
              className="px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">Todas las capacidades</option>
              {[20, 30, 50, 75, 100, 150, 200, 300, 500].map(cap => (
                <option key={cap} value={cap}>{cap} personas</option>
              ))}
            </select>

            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">Todos los estados</option>
              <option value="disponible">Disponible</option>
              <option value="ocupado">Ocupado</option>
              <option value="mantenimiento">En Mantenimiento</option>
            </select>
          </div>
        )}
      </div>

      {/* Lista de Salones */}
      <div className="bg-white rounded-lg border border-slate-200 overflow-hidden">
        {loading ? (
          <div className="p-8 text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
            <p className="mt-2 text-slate-500">Cargando salones...</p>
          </div>
        ) : filteredSalones.length === 0 ? (
          <div className="p-8 text-center text-slate-500">
            <Crown className="w-12 h-12 mx-auto mb-4 text-slate-300" />
            <p>No se encontraron salones</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-slate-50 border-b border-slate-200">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Salón</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Capacidad</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Estado</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Descripción</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Imagen</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Acciones</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-slate-200">
                {filteredSalones.map((salon) => (
                  <motion.tr
                    key={salon.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="hover:bg-slate-50"
                  >
                    <td className="px-4 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="flex-shrink-0 h-10 w-10 bg-purple-100 rounded-full flex items-center justify-center">
                          <Crown className="h-5 w-5 text-purple-600" />
                        </div>
                        <div className="ml-4">
                          <div className="text-sm font-medium text-slate-900">{salon.nombre}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap">
                      <div className="flex items-center text-sm text-slate-500">
                        <Users className="w-4 h-4 mr-1" />
                        {salon.capacidad || 50} personas
                      </div>
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap">
                      <span className={`inline-flex items-center gap-1 px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(salon.estado)}`}>
                        {getStatusIcon(salon.estado)}
                        {salon.estado === 'disponible' ? 'Disponible' :
                          salon.estado === 'ocupado' ? 'Ocupado' : 'En Mantenimiento'}
                      </span>
                    </td>
                    <td className="px-4 py-4">
                      <div className="text-sm text-slate-500 max-w-xs truncate">
                        {salon.descripcion || 'Sin descripción'}
                      </div>
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap">
                      {salon.imagen_url ? (
                        <img 
                          src={salon.imagen_url} 
                          alt={salon.nombre}
                          className="h-10 w-10 rounded object-cover"
                        />
                      ) : (
                        <div className="h-10 w-10 bg-slate-100 rounded flex items-center justify-center">
                          <Crown className="w-5 h-5 text-slate-400" />
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap text-sm font-medium">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => setSelectedSalon(salon)}
                          className="p-1 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-full transition-colors"
                          title="Ver Detalles"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleEdit(salon)}
                          className="p-1 text-slate-400 hover:text-amber-600 hover:bg-amber-50 rounded-full transition-colors"
                          title="Editar"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(salon.id)}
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

      {/* Modal Agregar/Editar Salón */}
      {(showAddModal || showEditModal) && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-lg p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto"
          >
            <h2 className="text-xl font-bold text-slate-900 mb-4">
              {showEditModal ? 'Editar Salón' : 'Nuevo Salón'}
            </h2>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Nombre del Salón *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.nombre}
                    onChange={(e) => setFormData({ ...formData, nombre: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Ej: Salón Real"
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
                    {[20, 30, 50, 75, 100, 150, 200, 300, 500].map(cap => (
                      <option key={cap} value={cap}>{cap} personas</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Estado *
                  </label>
                  <select
                    required
                    value={formData.estado}
                    onChange={(e) => setFormData({ ...formData, estado: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="disponible">Disponible</option>
                    <option value="ocupado">Ocupado</option>
                    <option value="mantenimiento">En Mantenimiento</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Imagen del Salón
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

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Descripción *
                </label>
                <textarea
                  required
                  rows={4}
                  value={formData.descripcion}
                  onChange={(e) => setFormData({ ...formData, descripcion: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Describe las características del salón..."
                />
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
                  {showEditModal ? 'Actualizar' : 'Crear'} Salón
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}

      {/* Modal Ver Detalles */}
      {selectedSalon && !showEditModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-lg p-6 w-full max-w-lg"
          >
            <div className="flex justify-between items-start mb-4">
              <h2 className="text-xl font-bold text-slate-900">Detalles de Salón</h2>
              <button
                onClick={() => setSelectedSalon(null)}
                className="text-slate-400 hover:text-slate-600"
              >
                <XCircle className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4">
              <div className="flex items-center gap-4">
                <div className="h-16 w-16 bg-purple-100 rounded-full flex items-center justify-center">
                  <Crown className="h-8 w-8 text-purple-600" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-slate-900">{selectedSalon.nombre}</h3>
                  <span className={`inline-flex items-center gap-1 px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(selectedSalon.estado)}`}>
                    {getStatusIcon(selectedSalon.estado)}
                    {selectedSalon.estado === 'disponible' ? 'Disponible' :
                      selectedSalon.estado === 'ocupado' ? 'Ocupado' : 'En Mantenimiento'}
                  </span>
                </div>
              </div>

              {selectedSalon.imagen_url && (
                <div className="w-full h-48 rounded-xl overflow-hidden mb-4 border border-slate-100 shadow-inner">
                  <img
                    src={selectedSalon.imagen_url}
                    alt={`Salón ${selectedSalon.nombre}`}
                    className="w-full h-full object-cover"
                  />
                </div>
              )}

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-slate-500">Capacidad</p>
                  <p className="font-medium">{selectedSalon.capacidad || 50} personas</p>
                </div>
                <div>
                  <p className="text-sm text-slate-500">Estado</p>
                  <p className="font-medium capitalize">{selectedSalon.estado}</p>
                </div>
              </div>

              {selectedSalon.descripcion && (
                <div>
                  <p className="text-sm text-slate-500 mb-2">Descripción</p>
                  <div className="flex items-start gap-2 text-sm text-slate-600">
                    <FileText className="w-4 h-4 mt-0.5 flex-shrink-0" />
                    <p className="line-clamp-3">{selectedSalon.descripcion}</p>
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
};

export default GestionSalones;
