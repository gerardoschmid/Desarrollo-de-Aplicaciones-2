from rest_framework import serializers
from .models import Plato, Alergeno


class AlergenoSerializer(serializers.ModelSerializer):
    """
    Serializer para el modelo Alergeno.
    """
    
    class Meta:
        model = Alergeno
        fields = ['id', 'nombre', 'descripcion', 'icono']


class PlatoSerializer(serializers.ModelSerializer):
    """
    Serializer para el modelo Plato.
    
    Proporciona serialización y deserialización para todas las operaciones
    CRUD de los platos a través de la API REST.
    """
    
    url_imagen_completa = serializers.SerializerMethodField()
    lista_ingredientes = serializers.SerializerMethodField()
    alergenos_detalle = AlergenoSerializer(many=True, read_only=True)
    categoria_display = serializers.CharField(source='get_categoria_display', read_only=True)
    
    class Meta:
        model = Plato
        fields = '__all__'
    
    def get_url_imagen_completa(self, obj):
        """Retorna la URL completa de la imagen"""
        return obj.get_url_imagen()
    
    def get_lista_ingredientes(self, obj):
        """Retorna la lista de ingredientes como un array"""
        return obj.get_lista_ingredientes()


class PlatoListSerializer(serializers.ModelSerializer):
    """
    Serializer simplificado para listas de platos.
    """
    
    url_imagen_completa = serializers.SerializerMethodField()
    categoria_display = serializers.CharField(source='get_categoria_display', read_only=True)
    
    class Meta:
        model = Plato
        fields = [
            'id', 'nombre', 'precio', 'categoria', 'categoria_display',
            'disponible', 'activo', 'orden', 'url_imagen_completa'
        ]
    
    def get_url_imagen_completa(self, obj):
        """Retorna la URL completa de la imagen"""
        return obj.get_url_imagen()