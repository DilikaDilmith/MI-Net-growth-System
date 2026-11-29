
from rest_framework import serializers
from .models import MINetGrowth


class MINetGrowthSerializer(serializers.ModelSerializer):

    class Meta:
        model = MINetGrowth
        fields = '__all__'

    def validate_REGION(self, value):
        value = value.strip()

        if not value:
            raise serializers.ValidationError(
                "Region is required."
            )

        return value

    def validate_PROVINCE(self, value):
        value = value.strip()

        if not value:
            raise serializers.ValidationError(
                "Province is required."
            )

        return value

    def validate_RTO(self, value):
        value = value.strip()

        if not value:
            raise serializers.ValidationError(
                "RTO is required."
            )

        return value

    def validate_PRODUCT(self, value):
        value = value.strip()

        if not value:
            raise serializers.ValidationError(
                "Product is required."
            )

        return value

    def validate_MONTH(self, value):
        if value is None:
            return value

        return value.strip() or None
