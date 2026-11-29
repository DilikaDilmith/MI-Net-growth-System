
from django.db import models


class MINetGrowth(models.Model):

    # Primary Key
    ID = models.AutoField(primary_key=True)

    # Basic Information
    REGION = models.CharField(max_length=100)
    PROVINCE = models.CharField(max_length=100)
    RTO = models.CharField(max_length=50)
    PRODUCT = models.CharField(max_length=100)

    # Growth and Sales Information
    SALES = models.DecimalField(max_digits=10, decimal_places=2)
    ACTUAL_CHURN = models.DecimalField(max_digits=10, decimal_places=2)
    NG_ACH = models.DecimalField(max_digits=10, decimal_places=2)
    NG_TARGET = models.DecimalField(max_digits=10, decimal_places=2)
    NG_ACH_RATE = models.DecimalField(max_digits=10, decimal_places=2)

    # Month Information
    MONTH = models.CharField(
        max_length=30,
        null=True,
        blank=True
    )

    # System Date Information
    SYSTEM_LOAD_DATE = models.DateTimeField(
        null=True,
        blank=True
    )

    SYSTEM_EXPIRTION_DATE = models.DateTimeField(
        null=True,
        blank=True
    )

    class Meta:
        db_table = 'SIA_MI_NET_GROWTH'

    def __str__(self):
        return f"{self.REGION} - {self.PRODUCT} - {self.MONTH}"
