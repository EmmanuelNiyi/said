from rest_framework import serializers

from laboratory.models import ProcessChainStep, ProcessChain


class ProcessChainStepSerializer(serializers.ModelSerializer):
    class Meta:
        model = ProcessChainStep
        fields = [
            "id",
            "chain",
            "process_type",
            "sequence_order",
            "expected_days",
            "is_required",
            "created_at",
            "updated_at",
        ]


class ProcessChainStepWriteSerializer(serializers.ModelSerializer):
    # used nested inside ProcessChainCreateSerializer — no `chain` field,
    # since it's set by the parent when creating steps
    class Meta:
        model = ProcessChainStep
        fields = ["process_type", "sequence_order", "expected_days", "is_required"]


class ProcessChainSerializer(serializers.ModelSerializer):
    steps = ProcessChainStepSerializer(many=True, read_only=True)

    class Meta:
        model = ProcessChain
        fields = [
            "id",
            "name",
            "description",
            "is_active",
            "expected_total_days",
            "steps",
            "created_at",
            "updated_at",
        ]


class ProcessChainCreateSerializer(serializers.ModelSerializer):
    steps = ProcessChainStepWriteSerializer(many=True, required=False)

    class Meta:
        model = ProcessChain
        fields = ["name", "description", "is_active", "expected_total_days", "steps"]

    def validate_steps(self, steps):
        orders = [s["sequence_order"] for s in steps]
        if len(orders) != len(set(orders)):
            raise serializers.ValidationError("Duplicate sequence_order values in steps.")

        process_types = [s["process_type"] for s in steps]
        if len(process_types) != len(set(pt.id for pt in process_types)):
            raise serializers.ValidationError("Duplicate process_type values in steps.")

        return steps


class ProcessChainUpdateSerializer(serializers.ModelSerializer):
    class Meta:
        model = ProcessChain
        fields = ["name", "description", "is_active", "expected_total_days"]
        extra_kwargs = {field: {"required": False} for field in fields}
