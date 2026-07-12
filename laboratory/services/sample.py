from django.db.models import Sum
from django.utils import timezone

from laboratory.models import Process, ProcessChainStep, Sample


class SampleProgressSelector:

    @staticmethod
    def get_current_step(sample):
        """
        Highest sequence_order ProcessChainStep among this sample's
        COMPLETED processes with a non-null chain_step belonging to
        the sample's own process_chain.
        """
        if sample.process_chain_id is None:
            return None

        process = (
            Process.objects.filter(
                sample=sample,
                status=Process.Status.COMPLETED,
                chain_step__isnull=False,
                chain_step__chain=sample.process_chain,
            )
            .select_related("chain_step", "chain_step__process_type")
            .order_by("-chain_step__sequence_order")
            .first()
        )
        return process.chain_step if process else None

    @staticmethod
    def get_expected_elapsed_days(sample, current_step):
        """Sum of expected_days for all steps up to and including current_step."""
        if current_step is None:
            return 0

        total = ProcessChainStep.objects.filter(
            chain=sample.process_chain,
            sequence_order__lte=current_step.sequence_order,
        ).aggregate(total=Sum("expected_days"))["total"]

        return total or 0

    @staticmethod
    def get_actual_elapsed_days(sample):
        if not sample.received_at:
            return 0
        return (timezone.now() - sample.received_at).days

    @staticmethod
    def get_steps_from_reporting(sample, current_step, reporting_type_name="Reporting"):
        """
        Remaining steps between current position and the step tagged
        with process_type name == reporting_type_name in the sample's chain.
        Returns None if the chain has no such step, or sample has no chain.
        """
        if sample.process_chain_id is None:
            return None

        reporting_step = ProcessChainStep.objects.filter(
            chain=sample.process_chain,
            process_type__name=reporting_type_name,
        ).first()

        if reporting_step is None:
            return None

        current_order = current_step.sequence_order if current_step else 0
        return reporting_step.sequence_order - current_order

    @staticmethod
    def get_progress(sample):
        if sample.process_chain_id is None:
            return {
                "sample_id": sample.id,
                "process_chain": None,
                "current_step": None,
                "current_step_process_type": None,
                "expected_elapsed_days": None,
                "actual_elapsed_days": None,
                "days_late": None,
                "is_behind_schedule": None,
                "steps_from_reporting": None,
            }

        current_step = SampleProgressSelector.get_current_step(sample)
        expected = SampleProgressSelector.get_expected_elapsed_days(sample, current_step)
        actual = SampleProgressSelector.get_actual_elapsed_days(sample)
        days_late = actual - expected

        return {
            "sample_id": sample.id,
            "process_chain": sample.process_chain_id,
            "current_step": current_step.id if current_step else None,
            "current_step_process_type": (
                current_step.process_type.name if current_step else None
            ),
            "expected_elapsed_days": expected,
            "actual_elapsed_days": actual,
            "days_late": days_late,
            "is_behind_schedule": days_late > 0,
            "steps_from_reporting": SampleProgressSelector.get_steps_from_reporting(
                sample, current_step
            ),
        }

    @staticmethod
    def get_samples_behind_schedule():
        """
        Returns [(sample, progress_dict), ...] for every non-disposed sample
        on a chain where actual elapsed time exceeds expected.
        """
        samples = Sample.objects.filter(
            process_chain__isnull=False
        ).exclude(current_status=Sample.Status.DISPOSED)

        results = []
        for sample in samples:
            progress = SampleProgressSelector.get_progress(sample)
            if progress["is_behind_schedule"]:
                results.append((sample, progress))
        return results
