
from django.urls import path, include
from rest_framework.routers import DefaultRouter

from .views import MINetGrowthViewSet


router = DefaultRouter()

router.register(
    r'mi-net-growth',
    MINetGrowthViewSet,
    basename='mi-net-growth'
)

urlpatterns = [
    path('', include(router.urls)),
]

urlpatterns = [
    path('', include(router.urls)),
]
