from rest_framework import serializers

from laboratory.models import Location, SampleType, Sample, ProcessType, Process, SampleMovement


class SampleTypeSerializer(serializers.ModelSerializer):
    class Meta:
        model = SampleType
        fields = [
            "id",
            "name",
            "description",
            "default_process_chain",
            "created_at",
            "updated_at",
        ]


class SampleTypeCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = SampleType
        fields = ["name", "description", "default_process_chain",]


class SampleTypeUpdateSerializer(serializers.ModelSerializer):
    class Meta:
        model = SampleType
        fields = ["name", "description", "default_process_chain"]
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


class SampleSerializer(serializers.ModelSerializer):
    class Meta:
        model = Sample
        fields = [
            "id",
            "sample_code",
            "sample_type",
            "parent_sample",
            "current_location",
            "current_status",
            "metadata",
            "received_at",
            "received_by",
            "created_at",
            "updated_at",
            "source_process",
        ]


class SampleCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Sample
        fields = [
            "sample_code", "sample_type", "parent_sample", "current_location",
            "current_status", "metadata", "received_at", "received_by",
            "process_chain",
        ]
        extra_kwargs = {"process_chain": {"required": False}}


class SampleUpdateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Sample
        fields = [
            "sample_code",
            "sample_type",
            "parent_sample",
            "current_location",
            "current_status",
            "metadata",
            "received_at",
            "received_by",
            "source_process",
        ]
        extra_kwargs = {field: {"required": False} for field in fields}


class ProcessTypeSerializer(serializers.ModelSerializer):
    class Meta:
        model = ProcessType
        fields = ["id", "name", "description", "is_active", "created_at", "updated_at"]


class ProcessTypeCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = ProcessType
        fields = ["name", "description", "is_active"]


class ProcessTypeUpdateSerializer(serializers.ModelSerializer):
    class Meta:
        model = ProcessType
        fields = ["name", "description", "is_active"]
        extra_kwargs = {field: {"required": False} for field in fields}


class ProcessChildSampleSerializer(serializers.ModelSerializer):
    class Meta:
        model = Sample
        fields = [
            "sample_code",
            "sample_type",
            "current_location",
            "current_status",
            "metadata",
            "received_at",
            "received_by",
        ]


class ProcessCreateSerializer(serializers.ModelSerializer):
    child_samples = ProcessChildSampleSerializer(many=True, required=False)

    class Meta:
        model = Process
        fields = [
            "sample",
            "process_type",
            "performed_by",
            "approved_by",
            "status",
            "started_at",
            "completed_at",
            "notes",
            "metadata",
            "is_splitting",
            "child_samples",
        ]

    def validate(self, attrs):
        is_splitting = attrs.get("is_splitting", False)
        child_samples = attrs.get("child_samples", [])

        if is_splitting and not child_samples:
            raise serializers.ValidationError(
                {"child_samples": "Required when is_splitting is True."}
            )
        if not is_splitting and child_samples:
            raise serializers.ValidationError(
                {"child_samples": "Only allowed when is_splitting is True."}
            )

        if child_samples:
            self._validate_unique_sample_codes(child_samples)

        return attrs

    def _validate_unique_sample_codes(self, child_samples):
        codes = [child["sample_code"] for child in child_samples]

        # duplicates within the submitted list itself
        seen = set()
        duplicates_in_payload = set()
        for code in codes:
            if code in seen:
                duplicates_in_payload.add(code)
            seen.add(code)

        if duplicates_in_payload:
            raise serializers.ValidationError(
                {
                    "child_samples": (
                        f"Duplicate sample_code(s) in request: "
                        f"{', '.join(sorted(duplicates_in_payload))}"
                    )
                }
            )

        # codes that already exist in the database
        existing_codes = set(
            Sample.objects.filter(sample_code__in=codes).values_list(
                "sample_code", flat=True
            )
        )

        if existing_codes:
            raise serializers.ValidationError(
                {
                    "child_samples": (
                        f"sample_code(s) already exist: "
                        f"{', '.join(sorted(existing_codes))}"
                    )
                }
            )


class ProcessUpdateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Process
        fields = [
            "sample",
            "process_type",
            "performed_by",
            "approved_by",
            "status",
            "started_at",
            "completed_at",
            "notes",
            "metadata",
            "is_splitting",
        ]
        extra_kwargs = {field: {"required": False} for field in fields}


class ProcessSerializer(serializers.ModelSerializer):
    created_samples = serializers.SerializerMethodField()

    class Meta:
        model = Process
        fields = [
            "id", "sample", "process_type", "performed_by", "approved_by",
            "status", "started_at", "completed_at", "notes", "metadata",
            "is_splitting", "created_samples", "created_at", "updated_at",
        ]

    def get_created_samples(self, obj):
        return SampleSerializer(obj.created_samples.all(), many=True).data


class SampleMovementSerializer(serializers.ModelSerializer):
    class Meta:
        model = SampleMovement
        fields = [
            "id",
            "sample",
            "from_location",
            "to_location",
            "moved_by",
            "reason",
            "moved_at",
            "created_at",
        ]


class SampleMovementCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = SampleMovement
        fields = [
            "sample",
            "from_location",
            "to_location",
            "moved_by",
            "reason",
            "moved_at",
        ]

    def validate(self, attrs):
        sample = attrs["sample"]
        from_location = attrs.get("from_location")

        if from_location and from_location != sample.current_location:
            raise serializers.ValidationError(
                {
                    "from_location": (
                        f"Does not match the sample's current location "
                        f"({sample.current_location})."
                    )
                }
            )
        return attrs