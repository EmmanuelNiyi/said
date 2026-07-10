from rest_framework import status
from rest_framework.response import Response
from rest_framework.views import APIView
from laboratory.serializers.serializers import LocationSerializer, LocationCreateSerializer, LocationUpdateSerializer, \
    SampleTypeSerializer, SampleTypeCreateSerializer, SampleTypeUpdateSerializer, SampleCreateSerializer, \
    SampleSerializer, SampleUpdateSerializer, ProcessTypeCreateSerializer, ProcessTypeSerializer, \
    ProcessTypeUpdateSerializer, ProcessSerializer, ProcessCreateSerializer, ProcessUpdateSerializer, \
    SampleMovementSerializer, SampleMovementCreateSerializer
from laboratory.serializers.process import ProcessChainSerializer, ProcessChainCreateSerializer, \
    ProcessChainUpdateSerializer, ProcessChainStepSerializer
from laboratory.services.sample import SampleProgressSelector
from laboratory.services.services import LocationService, SampleTypeService, SampleService, ProcessTypeService, \
    ProcessService, \
    SampleMovementService
from laboratory.services.process import ProcessChainService, ProcessChainStepService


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


class SampleListCreateAPIView(APIView):
    # permission_classes = [IsAdminUser]

    def get(self, request):
        samples = SampleService.get_all_samples()
        serializer = SampleSerializer(samples, many=True)
        return Response(serializer.data)

    def post(self, request):
        serializer = SampleCreateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        sample = SampleService.create_sample(
            validated_data=serializer.validated_data
        )

        return Response(
            SampleSerializer(sample).data,
            status=status.HTTP_201_CREATED,
        )


class SampleRetrieveUpdateDestroyAPIView(APIView):
    # permission_classes = [IsAdminUser]

    def get(self, request, pk):
        sample = SampleService.get_sample_by_id(sample_id=pk)
        serializer = SampleSerializer(sample)
        return Response(serializer.data)

    def patch(self, request, pk):
        sample = SampleService.get_sample_by_id(sample_id=pk)

        serializer = SampleUpdateSerializer(
            sample,
            data=request.data,
            partial=True,
        )
        serializer.is_valid(raise_exception=True)

        sample = SampleService.update_sample(
            sample=sample,
            validated_data=serializer.validated_data,
        )

        return Response(SampleSerializer(sample).data)

    def delete(self, request, pk):
        sample = SampleService.get_sample_by_id(sample_id=pk)

        SampleService.delete_sample(sample=sample)

        return Response(status=status.HTTP_204_NO_CONTENT)


class ProcessTypeListCreateAPIView(APIView):
    # permission_classes = [IsAdminUser]

    def get(self, request):
        process_types = ProcessTypeService.get_all_process_types()
        serializer = ProcessTypeSerializer(process_types, many=True)
        return Response(serializer.data)

    def post(self, request):
        serializer = ProcessTypeCreateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        process_type = ProcessTypeService.create_process_type(
            validated_data=serializer.validated_data
        )

        return Response(
            ProcessTypeSerializer(process_type).data,
            status=status.HTTP_201_CREATED,
        )


class ProcessTypeRetrieveUpdateDestroyAPIView(APIView):
    # permission_classes = [IsAdminUser]

    def get(self, request, pk):
        process_type = ProcessTypeService.get_process_type_by_id(process_type_id=pk)
        serializer = ProcessTypeSerializer(process_type)
        return Response(serializer.data)

    def patch(self, request, pk):
        process_type = ProcessTypeService.get_process_type_by_id(process_type_id=pk)

        serializer = ProcessTypeUpdateSerializer(
            process_type,
            data=request.data,
            partial=True,
        )
        serializer.is_valid(raise_exception=True)

        process_type = ProcessTypeService.update_process_type(
            process_type=process_type,
            validated_data=serializer.validated_data,
        )

        return Response(ProcessTypeSerializer(process_type).data)

    def delete(self, request, pk):
        process_type = ProcessTypeService.get_process_type_by_id(process_type_id=pk)

        ProcessTypeService.delete_process_type(process_type=process_type)

        return Response(status=status.HTTP_204_NO_CONTENT)


class ProcessListCreateAPIView(APIView):
    # permission_classes = [IsAdminUser]

    def get(self, request):
        processes = ProcessService.get_all_processes()
        serializer = ProcessSerializer(processes, many=True)
        return Response(serializer.data)

    def post(self, request):
        serializer = ProcessCreateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        process = ProcessService.create_process(
            validated_data=serializer.validated_data
        )

        return Response(
            ProcessSerializer(process).data,
            status=status.HTTP_201_CREATED,
        )


class ProcessRetrieveUpdateDestroyAPIView(APIView):
    # permission_classes = [IsAdminUser]

    def get(self, request, pk):
        process = ProcessService.get_process_by_id(process_id=pk)
        serializer = ProcessSerializer(process)
        return Response(serializer.data)

    def patch(self, request, pk):
        process = ProcessService.get_process_by_id(process_id=pk)

        serializer = ProcessUpdateSerializer(
            process,
            data=request.data,
            partial=True,
        )
        serializer.is_valid(raise_exception=True)

        process = ProcessService.update_process(
            process=process,
            validated_data=serializer.validated_data,
        )

        return Response(ProcessSerializer(process).data)

    def delete(self, request, pk):
        process = ProcessService.get_process_by_id(process_id=pk)

        ProcessService.delete_process(process=process)

        return Response(status=status.HTTP_204_NO_CONTENT)


class SampleMovementListCreateAPIView(APIView):
    # permission_classes = [IsAdminUser]

    def get(self, request):
        movements = SampleMovementService.get_all_movements()
        serializer = SampleMovementSerializer(movements, many=True)
        return Response(serializer.data)

    def post(self, request):
        serializer = SampleMovementCreateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        movement = SampleMovementService.create_movement(
            validated_data=serializer.validated_data
        )

        return Response(
            SampleMovementSerializer(movement).data,
            status=status.HTTP_201_CREATED,
        )


class SampleMovementRetrieveAPIView(APIView):
    # permission_classes = [IsAdminUser]

    def get(self, request, pk):
        movement = SampleMovementService.get_movement_by_id(movement_id=pk)
        serializer = SampleMovementSerializer(movement)
        return Response(serializer.data)


class ProcessChainListCreateAPIView(APIView):
    # permission_classes = [IsAdminUser]

    def get(self, request):
        chains = ProcessChainService.get_all_chains()
        serializer = ProcessChainSerializer(chains, many=True)
        return Response(serializer.data)

    def post(self, request):
        serializer = ProcessChainCreateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        chain = ProcessChainService.create_chain(
            validated_data=serializer.validated_data
        )

        return Response(
            ProcessChainSerializer(chain).data,
            status=status.HTTP_201_CREATED,
        )


class ProcessChainRetrieveUpdateDestroyAPIView(APIView):
    # permission_classes = [IsAdminUser]

    def get(self, request, pk):
        chain = ProcessChainService.get_chain_by_id(chain_id=pk)
        serializer = ProcessChainSerializer(chain)
        return Response(serializer.data)

    def patch(self, request, pk):
        chain = ProcessChainService.get_chain_by_id(chain_id=pk)

        serializer = ProcessChainUpdateSerializer(chain, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)

        chain = ProcessChainService.update_chain(
            chain=chain, validated_data=serializer.validated_data
        )

        return Response(ProcessChainSerializer(chain).data)

    def delete(self, request, pk):
        chain = ProcessChainService.get_chain_by_id(chain_id=pk)
        ProcessChainService.delete_chain(chain=chain)
        return Response(status=status.HTTP_204_NO_CONTENT)


class ProcessChainStepListCreateAPIView(APIView):
    # permission_classes = [IsAdminUser]

    def get(self, request):
        steps = ProcessChainStepService.get_all_steps()
        serializer = ProcessChainStepSerializer(steps, many=True)
        return Response(serializer.data)

    def post(self, request):
        serializer = ProcessChainStepSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        step = ProcessChainStepService.create_step(
            validated_data=serializer.validated_data
        )

        return Response(
            ProcessChainStepSerializer(step).data,
            status=status.HTTP_201_CREATED,
        )


class ProcessChainStepRetrieveUpdateDestroyAPIView(APIView):
    # permission_classes = [IsAdminUser]

    def get(self, request, pk):
        step = ProcessChainStepService.get_step_by_id(step_id=pk)
        serializer = ProcessChainStepSerializer(step)
        return Response(serializer.data)

    def patch(self, request, pk):
        step = ProcessChainStepService.get_step_by_id(step_id=pk)

        serializer = ProcessChainStepSerializer(step, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)

        step = ProcessChainStepService.update_step(
            step=step, validated_data=serializer.validated_data
        )

        return Response(ProcessChainStepSerializer(step).data)

    def delete(self, request, pk):
        step = ProcessChainStepService.get_step_by_id(step_id=pk)
        ProcessChainStepService.delete_step(step=step)
        return Response(status=status.HTTP_204_NO_CONTENT)


class SampleProgressAPIView(APIView):
    # permission_classes = [IsAdminUser]

    def get(self, request, pk):
        sample = SampleService.get_sample_by_id(sample_id=pk)
        progress = SampleProgressSelector.get_progress(sample)
        return Response(progress)


class SampleBehindScheduleAPIView(APIView):
    # permission_classes = [IsAdminUser]

    def get(self, request):
        results = SampleProgressSelector.get_samples_behind_schedule()

        data = [
            {**SampleSerializer(sample).data, "progress": progress}
            for sample, progress in results
        ]
        return Response(data)
