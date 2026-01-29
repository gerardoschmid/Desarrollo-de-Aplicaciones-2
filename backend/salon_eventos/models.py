from django.db import models


class SalonEvento(models.Model):
    id = models.AutoField(primary_key=True)
    nombre = models.TextField(null=True)
    descripcion = models.TextField(null=True)
    imagen = models.ImageField(upload_to='salones/', null=True, blank=True, verbose_name='Imagen del salón')

    class Meta:
        db_table = 'salon_eventos'
        managed = True

    def __str__(self):
        return self.nombre or str(self.id)
