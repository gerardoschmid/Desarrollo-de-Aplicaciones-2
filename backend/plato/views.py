from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from django.db.models import Q
from .models import Plato, Alergeno
from .serializers import PlatoSerializer, PlatoListSerializer, AlergenoSerializer


class PlatoViewSet(viewsets.ModelViewSet):
    """
    ViewSet para gestionar platos del restaurante
    """
    queryset = Plato.objects.all()
    serializer_class = PlatoSerializer
    
    def get_serializer_class(self):
        """Retorna el serializer apropiado según la acción"""
        if self.action == 'list':
            return PlatoListSerializer
        return PlatoSerializer
    
    def get_queryset(self):
        """
        Filtros simples por parámetros URL
        """
        queryset = Plato.objects.all()
        
        # Filtro por categoría
        categoria = self.request.query_params.get('categoria')
        if categoria:
            queryset = queryset.filter(categoria=categoria)
        
        # Filtro por disponibilidad
        disponible = self.request.query_params.get('disponible')
        if disponible:
            queryset = queryset.filter(disponible=disponible.lower() == 'true')
        
        # Filtro por estado activo
        activo = self.request.query_params.get('activo')
        if activo:
            queryset = queryset.filter(activo=activo.lower() == 'true')
        
        # Filtro por precio máximo
        precio_max = self.request.query_params.get('precio_max')
        if precio_max:
            queryset = queryset.filter(precio__lte=precio_max)
        
        # Filtro por precio mínimo
        precio_min = self.request.query_params.get('precio_min')
        if precio_min:
            queryset = queryset.filter(precio__gte=precio_min)
        
        # Filtro por nombre
        search = self.request.query_params.get('search')
        if search:
            queryset = queryset.filter(
                Q(nombre__icontains=search) |
                Q(descripcion__icontains=search) |
                Q(ingredientes__icontains=search)
            )
        
        # Filtro por alérgenos
        alergenos = self.request.query_params.get('alergenos')
        if alergenos:
            alergenos_list = alergenos.split(',')
            queryset = queryset.filter(alergenos__nombre__in=alergenos_list).distinct()
        
        # Por defecto, solo mostrar platos activos y disponibles
        if not self.request.query_params.get('mostrar_inactivos'):
            queryset = queryset.filter(activo=True)
        
        if not self.request.query_params.get('mostrar_no_disponibles'):
            queryset = queryset.filter(disponible=True)
        
        return queryset.order_by('categoria', 'orden', 'nombre')
    
    @action(detail=False, methods=['get'])
    def por_categoria(self, request):
        """
        Endpoint para obtener platos agrupados por categoría
        """
        queryset = self.get_queryset()
        platos_por_categoria = {}
        
        for plato in queryset:
            categoria = plato.get_categoria_display()
            if categoria not in platos_por_categoria:
                platos_por_categoria[categoria] = []
            serializer = PlatoListSerializer(plato)
            platos_por_categoria[categoria].append(serializer.data)
        
        return Response({
            'categorias': platos_por_categoria,
            'total_platos': queryset.count()
        })
    
    @action(detail=False, methods=['get'])
    def disponibles(self, request):
        """
        Endpoint simple para platos disponibles
        """
        platos = Plato.objects.filter(
            disponible=True,
            activo=True
        )
        
        # Aplicar filtros adicionales si existen
        categoria = request.query_params.get('categoria')
        if categoria:
            platos = platos.filter(categoria=categoria)
        
        precio_max = request.query_params.get('precio_max')
        if precio_max:
            platos = platos.filter(precio__lte=precio_max)
        
        serializer = self.get_serializer(platos, many=True)
        return Response({
            'total': platos.count(),
            'platos': serializer.data
        })
    
    @action(detail=True, methods=['post'])
    def cambiar_disponibilidad(self, request, pk=None):
        """
        Cambiar disponibilidad de un plato
        """
        plato = self.get_object()
        disponible = request.data.get('disponible')
        
        if disponible is None:
            return Response(
                {'error': 'Debe especificar el valor de disponibilidad (true/false)'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        plato.disponible = disponible
        plato.save()
        
        serializer = self.get_serializer(plato)
        return Response(serializer.data)
    
    @action(detail=False, methods=['post'])
    def actualizar_orden(self, request):
        """
        Actualizar el orden de múltiples platos
        """
        orden_data = request.data.get('orden', [])
        
        if not orden_data:
            return Response(
                {'error': 'Debe proporcionar los datos de orden'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        for item in orden_data:
            try:
                plato_id = item.get('id')
                nuevo_orden = item.get('orden')
                
                if plato_id and nuevo_orden is not None:
                    plato = Plato.objects.get(id=plato_id)
                    plato.orden = nuevo_orden
                    plato.save()
            except Plato.DoesNotExist:
                continue
        
        return Response({'message': 'Orden actualizado correctamente'})


class AlergenoViewSet(viewsets.ReadOnlyModelViewSet):
    """
    ViewSet para consultar alérgenos (solo lectura)
    """
    queryset = Alergeno.objects.all()
    serializer_class = AlergenoSerializer
    ordering = ['nombre']