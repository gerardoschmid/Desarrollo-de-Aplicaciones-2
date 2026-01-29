import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  BedDouble,
  Plus,
  Edit,
  Trash2,
  Eye,
  Search,
  Filter,
  ChevronDown,
  MapPin,
  Users,
  DollarSign,
  CheckCircle,
  XCircle,
  AlertCircle,
  Wrench
} from 'lucide-react';

import api from '../../api/axios';

const RoomManagement = () => {
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterFloor, setFilterFloor] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterCategory, setFilterCategory] = useState('all');
  const [showFilters, setShowFilters] = useState(false);
  const [selectedRoom, setSelectedRoom] = useState(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);

  // Form data para nueva/editar habitación
  const [formData, setFormData] = useState({
    numero_habitacion: '',
    piso: 1,
    tipo_ocupacion: 'doble',
    tamaño_cama: 'queen',
    categoria: 'estandar',
    caracteristicas: '',
    descripcion: '',
    precio_base: 150.00,
    estado: 'disponible',
    metros_cuadrados: 45,
    imagen: '',
    activa: true
  });

  useEffect(() => {
    fetchRooms();
  }, []);

  const fetchRooms = async () => {
    try {
      setLoading(true);
      const response = await api.get('/api/habitaciones/habitaciones/');
      const data = response.data;

      if (Array.isArray(data)) {
        setRooms(data);
      } else if (data.results) {
        setRooms(data.results);
      } else {
        setRooms([]);
      }
    } catch (error) {
      console.error('Error cargando habitaciones:', error);
      setRooms([]);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const url = showEditModal
        ? `/api/habitaciones/habitaciones/${selectedRoom.id}/`
        : '/api/habitaciones/habitaciones/';

      const formDataToSend = new FormData();
      Object.keys(formData).forEach(key => {
        // Solo agregar si hay valor
        if (formData[key] !== null) {
          // Si es imagen, solo agregar si es un archivo (objeto File)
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
        await fetchRooms();
        setShowAddModal(false);
        setShowEditModal(false);
        resetForm();
        alert(showEditModal ? 'Habitación actualizada exitosamente' : 'Habitación creada exitosamente');
      } else {
        alert('Error al guardar la habitación');
      }
    } catch (error) {
      console.error('Error:', error);
      const msg = error.response?.data ? JSON.stringify(error.response.data) : 'Error de conexión';
      alert(`Error: ${msg}`);
    }
  };

  const handleDelete = async (roomId) => {
    if (!confirm('¿Está seguro de eliminar esta habitación?')) return;

    try {
      const response = await api.delete(`/api/habitaciones/habitaciones/${roomId}/`);

      if (response.status === 204 || response.status === 200) {
        await fetchRooms();
        alert('Habitación eliminada exitosamente');
      } else {
        alert('Error al eliminar la habitación');
      }
    } catch (error) {
      console.error('Error:', error);
      const errorMessage = error.response?.data?.error || 'Error de conexión o del servidor';
      alert(errorMessage);
    }
  };

  const handleEdit = (room) => {
    setSelectedRoom(room);
    setFormData({
      numero_habitacion: room.numero_habitacion,
      piso: room.piso,
      tipo_ocupacion: room.tipo_ocupacion,
      tamaño_cama: room.tamaño_cama,
      categoria: room.categoria,
      caracteristicas: room.caracteristicas || '',
      descripcion: room.descripcion || '',
      precio_base: room.precio_base,
      estado: room.estado,
      metros_cuadrados: room.metros_cuadrados,
      imagen: room.imagen || '',
      activa: room.activa
    });
    setShowEditModal(true);
  };

  const resetForm = () => {
    setFormData({
      numero_habitacion: '',
      piso: 1,
      tipo_ocupacion: 'doble',
      tamaño_cama: 'queen',
      categoria: 'estandar',
      caracteristicas: '',
      descripcion: '',
      precio_base: 150.00,
      estado: 'disponible',
      metros_cuadrados: 45,
      imagen: '',
      activa: true
    });
    setSelectedRoom(null);
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'disponible':
        return <CheckCircle className="w-4 h-4 text-green-500" />;
      case 'ocupada':
        return <XCircle className="w-4 h-4 text-red-500" />;
      case 'limpieza':
        return <AlertCircle className="w-4 h-4 text-orange-500" />;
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
      case 'ocupada':
        return 'bg-red-100 text-red-800';
      case 'limpieza':
        return 'bg-orange-100 text-orange-800';
      case 'mantenimiento':
        return 'bg-gray-100 text-gray-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  // Filtrar habitaciones
  const filteredRooms = rooms.filter(room => {
    const matchesSearch = room.numero_habitacion.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (room.caracteristicas && room.caracteristicas.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesFloor = filterFloor === 'all' || room.piso === parseInt(filterFloor);
    const matchesStatus = filterStatus === 'all' || room.estado === filterStatus;
    const matchesCategory = filterCategory === 'all' || room.categoria === filterCategory;

    return matchesSearch && matchesFloor && matchesStatus && matchesCategory;
  });

  // Estadísticas
  const stats = {
    total: rooms.length,
    disponibles: rooms.filter(r => r.estado === 'disponible').length,
    ocupadas: rooms.filter(r => r.estado === 'ocupada').length,
    mantenimiento: rooms.filter(r => r.estado === 'mantenimiento').length,
    limpieza: rooms.filter(r => r.estado === 'limpieza').length
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Gestión de Habitaciones</h1>
          <p className="text-slate-500 mt-1">Administra todas las habitaciones del hotel</p>
        </div>
        <button
          onClick={() => {
            resetForm();
            setShowAddModal(true);
          }}
          className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
        >
          <Plus className="w-4 h-4" />
          Nueva Habitación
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
            <BedDouble className="w-8 h-8 text-blue-500" />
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
              <p className="text-sm text-slate-500">Ocupadas</p>
              <p className="text-2xl font-bold text-red-600">{stats.ocupadas}</p>
            </div>
            <XCircle className="w-8 h-8 text-red-500" />
          </div>
        </div>

        <div className="bg-white p-4 rounded-lg border border-slate-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-500">Limpieza</p>
              <p className="text-2xl font-bold text-orange-600">{stats.limpieza}</p>
            </div>
            <AlertCircle className="w-8 h-8 text-orange-500" />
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
                placeholder="Buscar habitación..."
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
              value={filterFloor}
              onChange={(e) => setFilterFloor(e.target.value)}
              className="px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">Todos los pisos</option>
              {[1, 2, 3, 4, 5, 6, 7, 8].map(floor => (
                <option key={floor} value={floor}>Piso {floor}</option>
              ))}
            </select>

            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">Todos los estados</option>
              <option value="disponible">Disponible</option>
              <option value="ocupada">Ocupada</option>
              <option value="limpieza">En Limpieza</option>
              <option value="mantenimiento">En Mantenimiento</option>
            </select>

            <select
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
              className="px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">Todas las categorías</option>
              <option value="estandar">Estándar</option>
              <option value="deluxe">Deluxe</option>
              <option value="suite">Suite</option>
              <option value="suite_presidencial">Suite Presidencial</option>
              <option value="estudio">Estudio</option>
            </select>
          </div>
        )}
      </div>

      {/* Lista de Habitaciones */}
      <div className="bg-white rounded-lg border border-slate-200 overflow-hidden">
        {loading ? (
          <div className="p-8 text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
            <p className="mt-2 text-slate-500">Cargando habitaciones...</p>
          </div>
        ) : filteredRooms.length === 0 ? (
          <div className="p-8 text-center text-slate-500">
            <BedDouble className="w-12 h-12 mx-auto mb-4 text-slate-300" />
            <p>No se encontraron habitaciones</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-slate-50 border-b border-slate-200">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Habitación</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Ubicación</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Tipo</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Estado</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Precio</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Acciones</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-slate-200">
                {filteredRooms.map((room) => (
                  <motion.tr
                    key={room.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="hover:bg-slate-50"
                  >
                    <td className="px-4 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="flex-shrink-0 h-10 w-10 bg-blue-100 rounded-full flex items-center justify-center">
                          <BedDouble className="h-5 w-5 text-blue-600" />
                        </div>
                        <div className="ml-4">
                          <div className="text-sm font-medium text-slate-900">{room.numero_habitacion}</div>
                          <div className="text-sm text-slate-500 capitalize">{room.categoria?.replace('_', ' ')}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap">
                      <div className="flex items-center text-sm text-slate-500">
                        <MapPin className="w-4 h-4 mr-1" />
                        Piso {room.piso}
                      </div>
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap">
                      <div className="text-sm text-slate-900">
                        <div className="capitalize">{room.tipo_ocupacion}</div>
                        <div className="text-slate-500 capitalize">{room.tamaño_cama}</div>
                      </div>
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap">
                      <span className={`inline-flex items-center gap-1 px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(room.estado)}`}>
                        {getStatusIcon(room.estado)}
                        {room.estado === 'disponible' ? 'Disponible' :
                          room.estado === 'ocupada' ? 'Ocupada' :
                            room.estado === 'limpieza' ? 'En Limpieza' : 'En Mantenimiento'}
                      </span>
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-slate-900">
                        ${parseFloat(room.precio_base || 0).toFixed(2)}
                      </div>
                      <div className="text-slate-500 text-xs">por noche</div>
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap text-sm font-medium">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => setSelectedRoom(room)}
                          className="p-1 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-full transition-colors"
                          title="Ver Detalles"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleEdit(room)}
                          className="p-1 text-slate-400 hover:text-amber-600 hover:bg-amber-50 rounded-full transition-colors"
                          title="Editar"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(room.id)}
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

      {/* Modal Agregar/Editar Habitación */}
      {(showAddModal || showEditModal) && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-lg p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto"
          >
            <h2 className="text-xl font-bold text-slate-900 mb-4">
              {showEditModal ? 'Editar Habitación' : 'Nueva Habitación'}
            </h2>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Número de Habitación *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.numero_habitacion}
                    onChange={(e) => setFormData({ ...formData, numero_habitacion: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Ej: 101"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Piso *
                  </label>
                  <select
                    required
                    value={formData.piso}
                    onChange={(e) => setFormData({ ...formData, piso: parseInt(e.target.value) })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    {[1, 2, 3, 4, 5, 6, 7, 8].map(floor => (
                      <option key={floor} value={floor}>Piso {floor}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Tipo de Ocupación *
                  </label>
                  <select
                    required
                    value={formData.tipo_ocupacion}
                    onChange={(e) => setFormData({ ...formData, tipo_ocupacion: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="doble">Doble (2 personas)</option>
                    <option value="triple">Triple (3 personas)</option>
                    <option value="cuadruple">Cuádruple (4 personas)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Tamaño de Cama *
                  </label>
                  <select
                    required
                    value={formData.tamaño_cama}
                    onChange={(e) => setFormData({ ...formData, tamaño_cama: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="queen">Queen</option>
                    <option value="king">King</option>
                    <option value="twin">Twin</option>
                  </select>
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
                    <option value="estandar">Estándar</option>
                    <option value="deluxe">Deluxe</option>
                    <option value="suite">Suite</option>
                    <option value="suite_presidencial">Suite Presidencial</option>
                    <option value="estudio">Estudio</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Precio Base ($) *
                  </label>
                  <input
                    type="number"
                    required
                    step="0.01"
                    min="0"
                    value={formData.precio_base}
                    onChange={(e) => setFormData({ ...formData, precio_base: parseFloat(e.target.value) })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="150.00"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Metros Cuadrados
                  </label>
                  <input
                    type="number"
                    required
                    min="1"
                    value={formData.metros_cuadrados}
                    onChange={(e) => setFormData({ ...formData, metros_cuadrados: parseInt(e.target.value) })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="45"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Estado Actual *
                  </label>
                  <select
                    required
                    value={formData.estado}
                    onChange={(e) => setFormData({ ...formData, estado: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="disponible">Disponible</option>
                    <option value="ocupada">Ocupada</option>
                    <option value="limpieza">En Limpieza</option>
                    <option value="mantenimiento">En Mantenimiento</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Imagen Principal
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
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Características
                </label>
                <textarea
                  value={formData.caracteristicas}
                  onChange={(e) => setFormData({ ...formData, caracteristicas: e.target.value })}
                  rows={3}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Ej: Vista al mar, balcón, aire acondicionado..."
                />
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
                  placeholder="Descripción detallada de la habitación..."
                />
              </div>

              <div className="flex items-center">
                <input
                  type="checkbox"
                  id="activa"
                  checked={formData.activa}
                  onChange={(e) => setFormData({ ...formData, activa: e.target.checked })}
                  className="mr-2"
                />
                <label htmlFor="activa" className="text-sm text-slate-700">
                  Habitación activa
                </label>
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
                  {showEditModal ? 'Actualizar' : 'Crear'} Habitación
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}

      {/* Modal Ver Detalles */}
      {selectedRoom && !showEditModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-lg p-6 w-full max-w-lg"
          >
            <div className="flex justify-between items-start mb-4">
              <h2 className="text-xl font-bold text-slate-900">Detalles de Habitación</h2>
              <button
                onClick={() => setSelectedRoom(null)}
                className="text-slate-400 hover:text-slate-600"
              >
                <XCircle className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4">
              <div className="flex items-center gap-4">
                <div className="h-16 w-16 bg-blue-100 rounded-full flex items-center justify-center">
                  <BedDouble className="h-8 w-8 text-blue-600" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-slate-900">{selectedRoom.numero_habitacion}</h3>
                  <span className={`inline-flex items-center gap-1 px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(selectedRoom.estado)}`}>
                    {getStatusIcon(selectedRoom.estado)}
                    {selectedRoom.estado === 'disponible' ? 'Disponible' :
                      selectedRoom.estado === 'ocupada' ? 'Ocupada' :
                        selectedRoom.estado === 'limpieza' ? 'En Limpieza' : 'En Mantenimiento'}
                  </span>
                </div>
              </div>

              {selectedRoom.imagen && (
                <div className="w-full h-48 rounded-xl overflow-hidden mb-4 border border-slate-100 shadow-inner">
                  <img
                    src={selectedRoom.imagen}
                    alt={`Habitación ${selectedRoom.numero_habitacion}`}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      e.target.onerror = null;
                      e.target.src = 'https://images.unsplash.com/photo-1611892440504-42a792e24d32?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80';
                    }}
                  />
                </div>
              )}

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-slate-500">Ubicación</p>
                  <p className="font-medium">Piso {selectedRoom.piso}</p>
                </div>
                <div>
                  <p className="text-sm text-slate-500">Categoría</p>
                  <p className="font-medium capitalize">{selectedRoom.categoria?.replace(/_/g, ' ')}</p>
                </div>
                <div>
                  <p className="text-sm text-slate-500">Tipo</p>
                  <p className="font-medium capitalize">{selectedRoom.tipo_ocupacion} - {selectedRoom.tamaño_cama}</p>
                </div>
                <div>
                  <p className="text-sm text-slate-500">Superficie</p>
                  <p className="font-medium">{selectedRoom.metros_cuadrados} m²</p>
                </div>
                <div>
                  <p className="text-sm text-slate-500">Precio</p>
                  <p className="font-medium text-blue-600">${parseFloat(selectedRoom.precio_base || 0).toFixed(2)}/noche</p>
                </div>
              </div>

              {selectedRoom.caracteristicas && (
                <div>
                  <p className="text-sm text-slate-500 mb-1">Características</p>
                  <p className="text-slate-700">{selectedRoom.caracteristicas}</p>
                </div>
              )}

              {selectedRoom.descripcion && (
                <div>
                  <p className="text-sm text-slate-500 mb-1">Descripción</p>
                  <p className="text-slate-700">{selectedRoom.descripcion}</p>
                </div>
              )}

              <div className="flex items-center justify-between pt-4 border-t">
                <span className="text-sm text-slate-500">Estado</span>
                <span className={`px-2 py-1 text-xs font-medium rounded-full ${selectedRoom.activa ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                  {selectedRoom.activa ? 'Activa' : 'Inactiva'}
                </span>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
};

export default RoomManagement;
