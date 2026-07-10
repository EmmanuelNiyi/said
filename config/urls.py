"""
URL configuration for config project.

The `urlpatterns` list routes URLs to views. For more information please see:
    https://docs.djangoproject.com/en/5.2/topics/http/urls/
Examples:
Function views
    1. Add an import:  from my_app import views
    2. Add a URL to urlpatterns:  path('', views.home, name='home')
Class-based views
    1. Add an import:  from other_app.views import Home
    2. Add a URL to urlpatterns:  path('', Home.as_view(), name='home')
Including another URLconf
    1. Import the include() function: from django.urls import include, path
    2. Add a URL to urlpatterns:  path('blog/', include('blog.urls'))
"""
from django.contrib import admin
from django.urls import include, path

from laboratory.views import SampleTypeListCreateAPIView, SampleTypeRetrieveUpdateDestroyAPIView, \
    LocationListCreateAPIView, LocationRetrieveUpdateDestroyAPIView, SampleListCreateAPIView, \
    SampleRetrieveUpdateDestroyAPIView, ProcessTypeListCreateAPIView, ProcessTypeRetrieveUpdateDestroyAPIView, \
    ProcessListCreateAPIView, ProcessRetrieveUpdateDestroyAPIView, SampleMovementListCreateAPIView, \
    SampleMovementRetrieveAPIView, ProcessChainListCreateAPIView, ProcessChainRetrieveUpdateDestroyAPIView, \
    ProcessChainStepListCreateAPIView, ProcessChainStepRetrieveUpdateDestroyAPIView, SampleBehindScheduleAPIView, \
    SampleProgressAPIView
from users.views import UserListCreateAPIView, UserRetrieveUpdateDestroyAPIView, LoginAPIView, LogoutAPIView

urlpatterns = [
    path('admin/', admin.site.urls),

    path("users/", UserListCreateAPIView.as_view(), name="user-list-create"),
    path("users/<int:pk>/",  UserRetrieveUpdateDestroyAPIView.as_view(), name="user-detail",),

    path("auth/login/", LoginAPIView.as_view(), name="login",),
    path("auth/logout/", LogoutAPIView.as_view(), name="logout",),

    path("sample-types/", SampleTypeListCreateAPIView.as_view(), name="sample-type-list-create"),
    path("sample-types/<int:pk>/", SampleTypeRetrieveUpdateDestroyAPIView.as_view(), name="sample-type-detail"),

    path("locations/", LocationListCreateAPIView.as_view(), name="location-list-create"),
    path("locations/<int:pk>/", LocationRetrieveUpdateDestroyAPIView.as_view(), name="location-detail"),

    path("samples/", SampleListCreateAPIView.as_view(), name="sample-list-create"),
    path("samples/<int:pk>/", SampleRetrieveUpdateDestroyAPIView.as_view(), name="sample-detail"),


    path("process-types/", ProcessTypeListCreateAPIView.as_view(), name="process-type-list-create"),
    path("process-types/<int:pk>/", ProcessTypeRetrieveUpdateDestroyAPIView.as_view(), name="process-type-detail"),

    path("processes/", ProcessListCreateAPIView.as_view(), name="process-list-create"),
    path("processes/<int:pk>/", ProcessRetrieveUpdateDestroyAPIView.as_view(), name="process-detail"),

    path("sample-movements/", SampleMovementListCreateAPIView.as_view(), name="sample-movement-list-create"),
    path("sample-movements/<int:pk>/", SampleMovementRetrieveAPIView.as_view(), name="sample-movement-detail"),


    path("process-chains/", ProcessChainListCreateAPIView.as_view(), name="process-chain-list-create"),
    path("process-chains/<int:pk>/", ProcessChainRetrieveUpdateDestroyAPIView.as_view(), name="process-chain-detail"),

    path("process-chain-steps/", ProcessChainStepListCreateAPIView.as_view(), name="process-chain-step-list-create"),
    path("process-chain-steps/<int:pk>/", ProcessChainStepRetrieveUpdateDestroyAPIView.as_view(), name="process-chain-step-detail"),
    
    path("samples/behind-schedule/", SampleBehindScheduleAPIView.as_view(), name="sample-behind-schedule"),
    path("samples/<int:pk>/progress/", SampleProgressAPIView.as_view(), name="sample-progress"),

    path("", include("frontend.urls")),
]
