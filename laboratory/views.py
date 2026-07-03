from rest_framework import status
from rest_framework.response import Response
from rest_framework.views import APIView
from laboratory.serializers import LocationSerializer, LocationCreateSerializer, LocationUpdateSerializer, \
    SampleTypeSerializer, SampleTypeCreateSerializer, SampleTypeUpdateSerializer
from laboratory.services import LocationService, SampleTypeService


class SampleTypeListCreateAPIView(APIView):
    # permission_classes = [IsAdminUser]

    def get(self, request):
        sample_types = SampleTypeService.get_all_sample_types()
        serializer = SampleTypeSerializer(sample_types, many=True)
        return Response(serializer.data)

    def post(self, request):
        serializer = SampleTypeCreateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        sample_type = SampleTypeService.create_sample_type(
            validated_data=serializer.validated_data
        )

        return Response(
            SampleTypeSerializer(sample_type).data,
            status=status.HTTP_201_CREATED,
        )


class SampleTypeRetrieveUpdateDestroyAPIView(APIView):
    # permission_classes = [IsAdminUser]

    def get(self, request, pk):
        sample_type = SampleTypeService.get_sample_type_by_id(sample_type_id=pk)
        serializer = SampleTypeSerializer(sample_type)
        return Response(serializer.data)

    def patch(self, request, pk):
        sample_type = SampleTypeService.get_sample_type_by_id(sample_type_id=pk)

        serializer = SampleTypeUpdateSerializer(
            sample_type,
            data=request.data,
            partial=True,
        )
        serializer.is_valid(raise_exception=True)

        sample_type = SampleTypeService.update_sample_type(
            sample_type=sample_type,
            validated_data=serializer.validated_data,
        )

        return Response(SampleTypeSerializer(sample_type).data)

    def delete(self, request, pk):
        sample_type = SampleTypeService.get_sample_type_by_id(sample_type_id=pk)

        SampleTypeService.delete_sample_type(sample_type=sample_type)

        return Response(status=status.HTTP_204_NO_CONTENT)


class LocationListCreateAPIView(APIView):
    # permission_classes = [IsAdminUser]

    def get(self, request):
        locations = LocationService.get_all_locations()
        serializer = LocationSerializer(locations, many=True)
        return Response(serializer.data)

    def post(self, request):
        serializer = LocationCreateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        location = LocationService.create_location(
            validated_data=serializer.validated_data
        )

        return Response(
            LocationSerializer(location).data,
            status=status.HTTP_201_CREATED,
        )


class LocationRetrieveUpdateDestroyAPIView(APIView):
    # permission_classes = [IsAdminUser]

    def get(self, request, pk):
        location = LocationService.get_location_by_id(location_id=pk)
        serializer = LocationSerializer(location)
        return Response(serializer.data)

    def patch(self, request, pk):
        location = LocationService.get_location_by_id(location_id=pk)

        serializer = LocationUpdateSerializer(
            location,
            data=request.data,
            partial=True,
        )
        serializer.is_valid(raise_exception=True)

        location = LocationService.update_location(
            location=location,
            validated_data=serializer.validated_data,
        )

        return Response(LocationSerializer(location).data)

    def delete(self, request, pk):
        location = LocationService.get_location_by_id(location_id=pk)

        LocationService.delete_location(location=location)

        return Response(status=status.HTTP_204_NO_CONTENT)