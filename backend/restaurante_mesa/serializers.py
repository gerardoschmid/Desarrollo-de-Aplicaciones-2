from rest_framework import serializers
from .models import RestauranteMesa

class RestauranteMesaSerializer(serializers.ModelSerializer):
    imagen_url = serializers.SerializerMethodField()
    
    class Meta:
        model = RestauranteMesa
        fields = '__all__'  # ← COMO HABITACIONES
        
    def get_imagen_url(self, obj):
        if obj.imagen:
            request = self.context.get('request')
            if request:
                return request.build_absolute_uri(obj.imagen.url)
            return obj.imagen.url
        return None