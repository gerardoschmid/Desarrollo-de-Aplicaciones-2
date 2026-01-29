import random
import os
import requests
from rest_framework import viewsets, permissions, status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from django.db.models import Q 
from django.contrib.sessions.backends.db import SessionStore 
from .models import ReservaHabitacion
from .serializers import ReservaHabitacionSerializer
from usuarios.permissions import IsAdministrador, IsRecepcionista, IsOwnerOrAdmin

# --- 1. SOLICITAR CÓDIGO (Vía EmailJS API) ---
@api_view(['POST'])
@permission_classes([permissions.IsAuthenticated])
def solicitar_codigo_pre_reserva(request):
    user = request.user
    
    # 1. Generar código
    codigo = str(random.randint(100000, 999999))
    
    # 2. Guardar en sesión
    request.session['reserva_otp'] = codigo
    request.session.modified = True
    request.session.save()
    
    # DEBUG Logs
    print(f"\n🚀 [SOLICITUD EMAILJS] Usuario: {user.username}")
    print(f"📧 Enviando a: {user.email}")
    print(f"📢 Código generado: {codigo}")
    
    # 3. Configuración EmailJS
    service_id = os.environ.get("EMAILJS_SERVICE_ID")
    template_id = os.environ.get("EMAILJS_TEMPLATE_ID")
    user_id = os.environ.get("EMAILJS_USER_ID")        # Public Key
    private_key = os.environ.get("EMAILJS_PRIVATE_KEY") # Private Key

    url = "https://api.emailjs.com/api/v1.0/email/send"

    # Payload estricto de EmailJS
    payload = {
        "service_id": service_id,
        "template_id": template_id,
        "user_id": user_id,
        "accessToken": private_key, # ¡Vital para backend!
        "template_params": {
            "to_name": user.first_name,
            "to_email": user.email,  # <--- Asegúrate que tu template tenga {{to_email}}
            "message": codigo,       # <--- Asegúrate que tu template tenga {{message}}
            "reply_to": "no-reply@hotelindigo.com"
        }
    }
    
    headers = {
        "Content-Type": "application/json"
    }

    try:
        # Validación preventiva
        if not all([service_id, template_id, user_id, private_key]):
            raise Exception("Faltan variables de entorno de EmailJS en Railway")

        # Petición HTTPS (Puerto 443 - Sin bloqueos)
        response = requests.post(url, json=payload, headers=headers)
        
        print(f"📡 Estado API EmailJS: {response.status_code}")
        print(f"📡 Respuesta: {response.text}")

        # EmailJS devuelve "OK" como texto si tiene éxito
        if response.status_code == 200:
            return Response({
                'message': 'Código enviado exitosamente vía EmailJS.',
                'session_key_manual': request.session.session_key 
            })
        else:
            print(f"❌ Error Respuesta EmailJS: {response.text}")
            raise Exception(f"API Error: {response.status_code} - {response.text}")
        
    except Exception as e:
        print(f"❌ Error crítico en envío: {str(e)}")
        # MODO DEBUG/UNIVERSIDAD:
        # Si falla, devolvemos el código en el JSON para no detener el frontend
        return Response({
            'message': 'Error de envío, usa este código de prueba.',
            'debug_code': codigo,
            'session_key_manual': request.session.session_key,
            'error_info': str(e)
        }, status=status.HTTP_200_OK)


# --- 2. VIEWSET (Verificar y Crear - Sin cambios) ---
class ReservaHabitacionViewSet(viewsets.ModelViewSet):
    queryset = ReservaHabitacion.objects.all().select_related('usuario', 'habitacion')
    serializer_class = ReservaHabitacionSerializer

    def get_queryset(self):
        user = self.request.user
        base_queryset = self.queryset.all()
        if IsAdministrador().has_permission(self.request, self) or IsRecepcionista().has_permission(self.request, self):
            return base_queryset
        if user.is_authenticated:
            return base_queryset.filter(usuario=user)
        return base_queryset.none()

    def get_permissions(self):
        if self.action in ['list', 'create']:
            self.permission_classes = [permissions.IsAuthenticated]
        else:
            self.permission_classes = [IsOwnerOrAdmin]
        return super().get_permissions()

    def create(self, request, *args, **kwargs):
        codigo_ingresado = request.data.get('codigo_verificacion')
        habitacion_id = request.data.get('habitacion')
        fecha_checkin = request.data.get('fecha_checkin')
        fecha_checkout = request.data.get('fecha_checkout')
        
        codigo_real = request.session.get('reserva_otp')
        manual_key = request.data.get('session_key_manual')

        # Recuperación manual si la cookie falló
        if not codigo_real and manual_key:
            try:
                s = SessionStore(session_key=manual_key)
                codigo_real = s.get('reserva_otp')
            except Exception as e:
                print(f"Error recuperando sesión manual: {e}")

        # Validaciones
        if not codigo_real:
            return Response({"detail": "Código expirado. Solicítalo de nuevo."}, status=status.HTTP_400_BAD_REQUEST)
            
        if str(codigo_ingresado) != str(codigo_real):
            return Response({"detail": "Código incorrecto."}, status=status.HTTP_400_BAD_REQUEST)

        reservas_existentes = ReservaHabitacion.objects.filter(
            habitacion_id=habitacion_id,
            estado__in=['pendiente', 'confirmada', 'checkin'],
            fecha_checkin__lt=fecha_checkout,
            fecha_checkout__gt=fecha_checkin
        )

        if reservas_existentes.exists():
            return Response({"detail": "Habitación ocupada."}, status=status.HTTP_400_BAD_REQUEST)

        # Limpieza
        try:
            del request.session['reserva_otp']
        except KeyError: pass
            
        if manual_key:
             s = SessionStore(session_key=manual_key)
             if s.exists(manual_key):
                 del s['reserva_otp']
                 s.save()

        request.session.modified = True
        return super().create(request, *args, **kwargs)

    def perform_create(self, serializer):
        serializer.save(usuario=self.request.user)

    def perform_destroy(self, instance):
        try:
            instance.delete()
        except Exception:
            instance.estado = 'cancelada'
            instance.save()