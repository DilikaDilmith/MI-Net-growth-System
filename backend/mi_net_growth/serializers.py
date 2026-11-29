
from rest_framework import serializers
from .models import MINetGrowth


class MINetGrowthSerializer(serializers.ModelSerializer):

    class Meta:
        model = MINetGrowth
        fields = '__all__'

