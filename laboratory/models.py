from django.db import models

from config import settings
from core.models import TimeStampedModel


# Create your models here.

class SampleType(TimeStampedModel):
    name = models.CharField(max_length=100, unique=True)
    description = models.TextField(blank=True)

    class Meta:
        ordering = ["name"]

    def __str__(self):
        return self.name


class Location(TimeStampedModel):
    class LocationType(models.TextChoices):
        LAB = "LAB", "Lab"
        ROOM = "ROOM", "Room"
        FREEZER = "FREEZER", "Freezer"
        SHELF = "SHELF", "Shelf"
        BOX = "BOX", "Box"
        OTHER = "OTHER", "Other"

    name = models.CharField(max_length=150)

    parent = models.ForeignKey(
        "self",
        null=True,
        blank=True,
        on_delete=models.PROTECT,
        related_name="children"
    )

    location_type = models.CharField(
        max_length=30,
        choices=LocationType.choices
    )

    description = models.TextField(blank=True)

    class Meta:
        ordering = ["name"]

    def __str__(self):
        return self.name


class Sample(TimeStampedModel):
    class Status(models.TextChoices):
        RECEIVED = "RECEIVED", "Received"
        PROCESSING = "PROCESSING", "Processing"
        STORED = "STORED", "Stored"
        REPORTED = "REPORTED", "Reported"
        DISPOSED = "DISPOSED", "Disposed"

    sample_code = models.CharField(
        max_length=100,
        unique=True,
        db_index=True
    )

    sample_type = models.ForeignKey(
        SampleType,
        on_delete=models.PROTECT,
        related_name="samples"
    )

    parent_sample = models.ForeignKey(
        "self",
        null=True,
        blank=True,
        on_delete=models.PROTECT,
        related_name="derived_samples"
    )
    source_process = models.ForeignKey(
        "Process",
        null=True,
        blank=True,
        on_delete=models.SET_NULL,
        related_name="created_samples",
    )

    current_location = models.ForeignKey(
        Location,
        on_delete=models.PROTECT,
        related_name="samples"
    )

    current_status = models.CharField(
        max_length=30,
        choices=Status.choices,
        default=Status.RECEIVED
    )

    metadata = models.JSONField(default=dict, blank=True)

    received_at = models.DateTimeField()


    received_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.PROTECT,
        related_name="received_samples"
    )

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        return self.sample_code


class ProcessType(TimeStampedModel):
    name = models.CharField(max_length=100, unique=True)
    description = models.TextField(blank=True)

    is_active = models.BooleanField(default=True)

    class Meta:
        ordering = ["name"]

    def __str__(self):
        return self.name


class Process(TimeStampedModel):
    class Status(models.TextChoices):
        PENDING = "PENDING", "Pending"
        IN_PROGRESS = "IN_PROGRESS", "In Progress"
        COMPLETED = "COMPLETED", "Completed"
        CANCELLED = "CANCELLED", "Cancelled"

    sample = models.ForeignKey(
        Sample,
        on_delete=models.CASCADE,
        related_name="processes"
    )

    process_type = models.ForeignKey(
        ProcessType,
        on_delete=models.PROTECT,
        related_name="processes"
    )

    performed_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.PROTECT,
        related_name="performed_processes"
    )

    approved_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        null=True,
        blank=True,
        on_delete=models.PROTECT,
        related_name="approved_processes"
    )

    status = models.CharField(
        max_length=30,
        choices=Status.choices,
        default=Status.PENDING
    )

    started_at = models.DateTimeField()

    completed_at = models.DateTimeField(
        null=True,
        blank=True
    )

    is_splitting = models.BooleanField(default=False)

    notes = models.TextField(blank=True)

    metadata = models.JSONField(default=dict, blank=True)

    class Meta:
        ordering = ["started_at"]


class SampleMovement(models.Model):
    sample = models.ForeignKey(
        Sample,
        on_delete=models.CASCADE,
        related_name="movements"
    )

    from_location = models.ForeignKey(
        Location,
        null=True,
        blank=True,
        on_delete=models.PROTECT,
        related_name="outgoing_movements"
    )

    to_location = models.ForeignKey(
        Location,
        on_delete=models.PROTECT,
        related_name="incoming_movements"
    )

    moved_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.PROTECT
    )

    reason = models.TextField(blank=True)

    moved_at = models.DateTimeField()

    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-moved_at"]
