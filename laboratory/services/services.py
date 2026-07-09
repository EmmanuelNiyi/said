from django.db import transaction
from django.shortcuts import get_object_or_404
from rest_framework.exceptions import ValidationError

from laboratory.models import SampleType, Location, Sample, ProcessType, Process, SampleMovement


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


class SampleService:

    @staticmethod
    def get_all_samples():
        return Sample.objects.select_related(
            "sample_type", "parent_sample", "current_location", "received_by"
        ).all()

    @staticmethod
    def get_sample_by_id(sample_id):
        return get_object_or_404(
            Sample.objects.select_related(
                "sample_type", "parent_sample", "current_location", "received_by"
            ),
            pk=sample_id,
        )

    @staticmethod
    def create_sample(validated_data):
        if "process_chain" not in validated_data or validated_data.get("process_chain") is None:
            sample_type = validated_data["sample_type"]
            validated_data["process_chain"] = sample_type.default_process_chain

        return Sample.objects.create(**validated_data)

    @staticmethod
    def update_sample(sample, validated_data):
        new_parent = validated_data.get("parent_sample", sample.parent_sample)

        if new_parent:
            SampleService._validate_no_circular_reference(
                sample=sample, new_parent=new_parent
            )

        for field, value in validated_data.items():
            setattr(sample, field, value)
        sample.save()
        return sample

    @staticmethod
    def delete_sample(sample):
        sample.delete()

    @staticmethod
    def _validate_no_circular_reference(sample, new_parent):
        node = new_parent
        while node is not None:
            if node.pk == sample.pk:
                raise ValidationError(
                    "A sample cannot be its own ancestor."
                )
            node = node.parent_sample


class ProcessTypeService:

    @staticmethod
    def get_all_process_types():
        return ProcessType.objects.all()

    @staticmethod
    def get_process_type_by_id(process_type_id):
        return get_object_or_404(ProcessType, pk=process_type_id)

    @staticmethod
    def create_process_type(validated_data):
        return ProcessType.objects.create(**validated_data)

    @staticmethod
    def update_process_type(process_type, validated_data):
        for field, value in validated_data.items():
            setattr(process_type, field, value)
        process_type.save()
        return process_type

    @staticmethod
    def delete_process_type(process_type):
        process_type.delete()


class ProcessService:

    @staticmethod
    def get_all_processes():
        return Process.objects.select_related(
            "sample", "process_type", "performed_by", "approved_by"
        ).all()

    @staticmethod
    def get_process_by_id(process_id):
        return get_object_or_404(
            Process.objects.select_related(
                "sample", "process_type", "performed_by", "approved_by"
            ),
            pk=process_id,
        )

    @staticmethod
    @transaction.atomic
    def create_process(validated_data):
        child_samples_data = validated_data.pop("child_samples", [])
        parent_sample = validated_data["sample"]

        process = Process.objects.create(**validated_data)

        for child_data in child_samples_data:
            Sample.objects.create(
                parent_sample=parent_sample,
                source_process=process,
                **child_data,
            )

        return process

    @staticmethod
    def update_process(process, validated_data):
        for field, value in validated_data.items():
            setattr(process, field, value)
        process.save()
        return process

    @staticmethod
    def delete_process(process):
        process.delete()


class SampleMovementService:

    @staticmethod
    def get_all_movements():
        return SampleMovement.objects.select_related(
            "sample", "from_location", "to_location", "moved_by"
        ).all()

    @staticmethod
    def get_movement_by_id(movement_id):
        return get_object_or_404(
            SampleMovement.objects.select_related(
                "sample", "from_location", "to_location", "moved_by"
            ),
            pk=movement_id,
        )

    @staticmethod
    @transaction.atomic
    def create_movement(validated_data):
        sample = validated_data["sample"]
        to_location = validated_data["to_location"]

        movement = SampleMovement.objects.create(**validated_data)

        sample.current_location = to_location
        sample.save(update_fields=["current_location", "updated_at"])

        return movement