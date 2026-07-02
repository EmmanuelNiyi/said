from django.contrib.auth import authenticate
from django.db import transaction
from django.shortcuts import get_object_or_404
from rest_framework.exceptions import AuthenticationFailed, ValidationError
from rest_framework_simplejwt.tokens import RefreshToken
from django.contrib.auth import get_user_model

User = get_user_model()


class AuthService:

    @staticmethod
    def login(*, username: str, password: str):
        """
        Authenticate a user and return JWT tokens.
        """

        user = authenticate(username=username, password=password)

        if user is None:
            raise AuthenticationFailed("Invalid username or password.")

        if not user.is_active:
            raise AuthenticationFailed("User account is inactive.")

        refresh = RefreshToken.for_user(user)

        return {
            "access": str(refresh.access_token),
            "refresh": str(refresh),
            "user": user,
        }


    @staticmethod
    def logout(*, refresh_token):
        try:
            token = RefreshToken(refresh_token)
            token.blacklist()
        except Exception:
            raise ValidationError("Invalid refresh token.")



class UserService:

    @staticmethod
    @transaction.atomic
    def create_or_reactivate_user(*, validated_data):
        password = validated_data.pop("password")

        email = validated_data.get("email")
        username = validated_data.get("username")

        # Look for an existing user by email or username
        existing_user = (
            User.objects.filter(email__iexact=email).first()
            or User.objects.filter(username__iexact=username).first()
        )

        if existing_user:

            # Active user already exists
            if existing_user.is_active:
                raise ValidationError(
                    "A user with this email or username already exists."
                )

            # Reactivate inactive user
            for field, value in validated_data.items():
                setattr(existing_user, field, value)

            existing_user.is_active = True
            existing_user.set_password(password)
            existing_user.save()

            return existing_user

        # Create a new user
        return User.objects.create_user(
            password=password,
            **validated_data,
        )

    @staticmethod
    def get_user_by_id(*, user_id):
        return get_object_or_404(User, pk=user_id)

    @staticmethod
    def get_all_users():
        return User.objects.all().order_by("first_name", "last_name")

    @staticmethod
    def update_user(*, user, validated_data):
        for field, value in validated_data.items():
            setattr(user, field, value)

        user.save()

        return user

    @staticmethod
    def delete_user(*, user):
        user.is_active = False
        user.save(update_fields=["is_active"])
