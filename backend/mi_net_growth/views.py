
from rest_framework import viewsets
from rest_framework.permissions import AllowAny

from .models import MINetGrowth
from .serializers import MINetGrowthSerializer


class MINetGrowthViewSet(viewsets.ModelViewSet):

    queryset = MINetGrowth.objects.all().order_by('-ID')

    serializer_class = MINetGrowthSerializer

    permission_classes = [AllowAny]

    filterset_fields = [
        'REGION',
        'PROVINCE',
        'RTO',
        'PRODUCT',
        'MONTH',
    ]

    search_fields = [
        'REGION',
        'PROVINCE',
        'RTO',
        'PRODUCT',
        'MONTH',
    ]

    ordering_fields = [
        'ID',
        'REGION',
        'PROVINCE',
        'PRODUCT',
        'SALES',
        'ACTUAL_CHURN',
        'NG_ACH',
        'NG_TARGET',
        'NG_ACH_RATE',
        'MONTH',
        'SYSTEM_LOAD_DATE',
    ]
