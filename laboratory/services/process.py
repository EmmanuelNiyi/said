from django.db import transaction
from django.shortcuts import get_object_or_404

from laboratory.models import ProcessChain, ProcessChainStep


class ProcessChainService:

    @staticmethod
    def get_all_chains():
        return ProcessChain.objects.prefetch_related("steps").all()

    @staticmethod
    def get_chain_by_id(chain_id):
        return get_object_or_404(
            ProcessChain.objects.prefetch_related("steps"), pk=chain_id
        )

    @staticmethod
    @transaction.atomic
    def create_chain(validated_data):
        steps_data = validated_data.pop("steps", [])

        chain = ProcessChain.objects.create(**validated_data)

        for step_data in steps_data:
            ProcessChainStep.objects.create(chain=chain, **step_data)

        return chain

    @staticmethod
    def update_chain(chain, validated_data):
        for field, value in validated_data.items():
            setattr(chain, field, value)
        chain.save()
        return chain

    @staticmethod
    def delete_chain(chain):
        chain.delete()


class ProcessChainStepService:

    @staticmethod
    def get_all_steps():
        return ProcessChainStep.objects.select_related("chain", "process_type").all()

    @staticmethod
    def get_step_by_id(step_id):
        return get_object_or_404(
            ProcessChainStep.objects.select_related("chain", "process_type"), pk=step_id
        )

    @staticmethod
    def create_step(validated_data):
        return ProcessChainStep.objects.create(**validated_data)

    @staticmethod
    def update_step(step, validated_data):
        for field, value in validated_data.items():
            setattr(step, field, value)
        step.save()
        return step

    @staticmethod
    def delete_step(step):
        step.delete()
