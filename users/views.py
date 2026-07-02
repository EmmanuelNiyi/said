from rest_framework import status
from rest_framework.permissions import IsAdminUser
from rest_framework.response import Response
from rest_framework.views import APIView

from .serializers import UserCreateSerializer, UserSerializer, UserUpdateSerializer, LoginSerializer, \
    LoginResponseSerializer, LogoutSerializer
from .services import UserService, AuthService


class UserListCreateAPIView(APIView):
    # permission_classes = [IsAdminUser]

    def get(self, request):
        users = UserService.get_all_users()
        serializer = UserSerializer(users, many=True)
        return Response(serializer.data)

    def post(self, request):
        serializer = UserCreateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        user = UserService.create_or_reactivate_user(
            validated_data=serializer.validated_data
        )

        return Response(
            UserSerializer(user).data,
            status=status.HTTP_201_CREATED,
        )


class UserRetrieveUpdateDestroyAPIView(APIView):
    permission_classes = [IsAdminUser]

    def get(self, request, pk):
        user = UserService.get_user_by_id(user_id=pk)
        serializer = UserSerializer(user)
        return Response(serializer.data)

    def patch(self, request, pk):
        user = UserService.get_user_by_id(user_id=pk)

        serializer = UserUpdateSerializer(
            user,
            data=request.data,
            partial=True,
        )
        serializer.is_valid(raise_exception=True)

        user = UserService.update_user(
            user=user,
            validated_data=serializer.validated_data,
        )

        return Response(UserSerializer(user).data)

    def delete(self, request, pk):
        user = UserService.get_user_by_id(user_id=pk)

        UserService.delete_user(user=user)

        return Response(status=status.HTTP_204_NO_CONTENT)


class LoginAPIView(APIView):

    permission_classes = []

    authentication_classes = []

    def post(self, request):

        serializer = LoginSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        login_data = AuthService.login(
            username=serializer.validated_data["username"],
            password=serializer.validated_data["password"],
        )

        response = LoginResponseSerializer(login_data)

        return Response(response.data)


class LogoutAPIView(APIView):

    def post(self, request):
        serializer = LogoutSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        AuthService.logout(
            refresh_token=serializer.validated_data["refresh"]
        )

        return Response(
            {"message": "Successfully logged out."},
            status=status.HTTP_200_OK,
        )
