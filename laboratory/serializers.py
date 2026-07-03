from rest_framework import serializers

from laboratory.models import Location, SampleType


class SampleTypeSerializer(serializers.ModelSerializer):
    class Meta:
        model = SampleType
        fields = [
            "id",
            "name",
            "description",
            "created_at",
            "updated_at",
        ]


class SampleTypeCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = SampleType
        fields = ["name", "description",]


class SampleTypeUpdateSerializer(serializers.ModelSerializer):
    class Meta:
        model = SampleType
        fields = ["name", "description"]
        extra_kwargs = {field: {"required": False} for field in fields}


class LocationSerializer(serializers.ModelSerializer):
    class Meta:
        model = Location
        fields = [
            "id",
            "name",
            "parent",
            "location_type",
            "description",
            "created_at",
            "updated_at",
        ]


class LocationCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Location
        fields = ["name", "parent", "location_type", "description"]


class LocationUpdateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Location
        fields = ["name", "parent", "location_type", "description"]
        extra_kwargs = {field: {"required": False} for field in fields}
