from django.shortcuts import get_object_or_404
from rest_framework.exceptions import ValidationError

from laboratory.models import SampleType, Location


class SampleTypeService:

    @staticmethod
    def get_all_sample_types():
        return SampleType.objects.all()

    @staticmethod
    def get_sample_type_by_id(sample_type_id):
        return get_object_or_404(SampleType, pk=sample_type_id)

    @staticmethod
    def create_sample_type(validated_data):
        return SampleType.objects.create(**validated_data)

    @staticmethod
    def update_sample_type(sample_type, validated_data):
        for field, value in validated_data.items():
            setattr(sample_type, field, value)
        sample_type.save()
        return sample_type

    @staticmethod
    def delete_sample_type(sample_type):
        sample_type.delete()


class LocationService:

    @staticmethod
    def get_all_locations():
        return Location.objects.all()

    @staticmethod
    def get_location_by_id(location_id):
        return get_object_or_404(Location, pk=location_id)

    @staticmethod
    def create_location(validated_data):
        return Location.objects.create(**validated_data)

    @staticmethod
    def update_location(location, validated_data):
        new_parent = validated_data.get("parent", location.parent)

        if new_parent:
            LocationService._validate_no_circular_reference(
                location=location, new_parent=new_parent
            )

        for field, value in validated_data.items():
            setattr(location, field, value)
        location.save()
        return location

    @staticmethod
    def delete_location(location):
        location.delete()

    @staticmethod
    def _validate_no_circular_reference(location, new_parent):
        node = new_parent
        while node is not None:
            if node.pk == location.pk:
                raise ValidationError(
                    "A location cannot be its own ancestor."
                )
            node = node.parent