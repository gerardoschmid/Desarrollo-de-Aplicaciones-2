from rest_framework import serializers
from django.contrib.auth.models import User
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer

# --- NUEVO: Serializador para Login de Admin/Cliente ---
class MyTokenObtainPairSerializer(TokenObtainPairSerializer):
    @classmethod
    def get_token(cls, user):
        token = super().get_token(user)
        token['username'] = user.username
        token['is_staff'] = user.is_staff
        return token

    def validate(self, attrs):
        # Permitir login con email
        username = attrs.get('username', '')
        if '@' in username:
            try:
                user = User.objects.get(email=username)
                attrs['username'] = user.username
            except User.DoesNotExist:
                # Si no encuentra el email, dejar que falle normalmente o manejarlo
                pass

        data = super().validate(attrs)
        data['user'] = {
            'id': self.user.id,
            'username': self.user.username,
            'email': self.user.email,
            'first_name': self.user.first_name,
            'last_name': self.user.last_name,
            'rol': 'admin' if self.user.is_staff else 'cliente'
        }
        return data

# --- RESTAURADOS: Serializadores que el sistema ya usaba ---
class UsuarioAdminSerializer(serializers.ModelSerializer):
    total_reservas = serializers.IntegerField(read_only=True)
    
    class Meta:
        model = User
        fields = ['id', 'username', 'email', 'first_name', 'last_name', 'is_staff', 'date_joined', 'total_reservas']

class RegistroUsuarioSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True)
    class Meta:
        model = User
        fields = ['username', 'email', 'password', 'first_name', 'last_name']
    
    def create(self, validated_data):
        return User.objects.create_user(**validated_data)

class PerfilSerializer(serializers.Serializer):
    # Serializador básico para el perfil
    username = serializers.CharField()
    email = serializers.EmailField()