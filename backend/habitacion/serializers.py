# habitacion/serializers.py
from rest_framework import serializers
from .models import Habitacion, ImagenHabitacion


class ImagenHabitacionSerializer(serializers.ModelSerializer):
    """
    Serializer para el modelo ImagenHabitacion.
    """
    
    class Meta:
        model = ImagenHabitacion
        fields = ['id', 'imagen', 'url_imagen', 'orden', 'activa']


class HabitacionSerializer(serializers.ModelSerializer):
    """
    Serializer para el modelo Habitacion.
    
    Proporciona serialización y deserialización para todas las operaciones
    CRUD de las habitaciones a través de la API REST.
    """
    
    imagenes = serializers.SerializerMethodField()
    
    class Meta:
        model = Habitacion
        fields = '__all__'
    
    def get_imagenes(self, obj):
        """Retorna la lista de URLs de imágenes de la habitación"""
        return obj.get_imagenes_urls()