from rest_framework import viewsets, generics, status
from rest_framework.response import Response
from rest_framework.permissions import AllowAny, IsAuthenticated
from django.contrib.auth.models import User
from rest_framework_simplejwt.views import TokenObtainPairView
from .serializers import (
    MyTokenObtainPairSerializer, 
    RegistroUsuarioSerializer, 
    UsuarioAdminSerializer,
    PerfilSerializer
)

# --- Vistas de Autenticación ---
class MyTokenObtainPairView(TokenObtainPairView):
    serializer_class = MyTokenObtainPairSerializer

class RegisterUserView(generics.CreateAPIView):
    queryset = User.objects.all()
    serializer_class = RegistroUsuarioSerializer
    permission_classes = [AllowAny]

# --- Vistas Restauradas (ViewSets) ---
class UserViewSet(viewsets.ModelViewSet):
    from django.db.models import Count
    queryset = User.objects.all().annotate(total_reservas=Count('reservas_habitacion'))
    serializer_class = UsuarioAdminSerializer
    permission_classes = [IsAuthenticated]

class PerfilViewSet(viewsets.ViewSet):
    permission_classes = [IsAuthenticated]
    
    def list(self, request):
        serializer = PerfilSerializer(request.user)
        return Response(serializer.data)