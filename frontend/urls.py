from django.urls import path

from . import views

urlpatterns = [
    path("", views.dashboard, name="dashboard"),
    path("login/", views.login, name="login-page"),
    path("register/", views.register, name="register-page"),

    # Every other page lives under "app/" — config/urls.py already mounts
    # the DRF API at the site root (samples/, locations/, processes/, ...),
    # so bare paths here would collide with those API routes and Django
    # would always match the (earlier-registered) API view instead of the
    # page. "app/" keeps this namespace collision-proof against any future
    # API route too.
    path("app/samples/", views.samples_list, name="samples-list"),
    path("app/samples/register/", views.samples_register, name="samples-register"),
    path("app/samples/<int:pk>/", views.samples_detail, name="samples-detail"),

    path("app/processes/", views.processes_list, name="processes-list"),
    path("app/movements/", views.movements_list, name="movements-list"),
    path("app/locations/", views.locations_list, name="locations-list"),

    path("app/configuration/sample-types/", views.admin_sample_types, name="admin-sample-types"),
    path("app/configuration/process-types/", views.admin_process_types, name="admin-process-types"),
    path("app/configuration/chains/", views.admin_chains, name="admin-chains"),
    path("app/configuration/locations/", views.admin_locations, name="admin-locations"),
]
