from django.shortcuts import render

# Every view below is a plain shell — no domain data is fetched
# server-side. samples_detail passes its pk through as template context
# purely so the page can build links (Log Process/Movement, Split Sample)
# without waiting on a fetch; all actual sample data still comes from the
# DRF API client-side (see static/js/*.js), the same pattern already used
# by login/register/home.


def login(request):
    return render(request, "pages/auth/login.html")


def register(request):
    return render(request, "pages/auth/register.html")


def dashboard(request):
    return render(request, "pages/dashboard.html")


def samples_list(request):
    return render(request, "pages/samples/list.html")


def samples_detail(request, pk):
    return render(request, "pages/samples/detail.html", {"sample_id": pk})


def samples_register(request):
    return render(request, "pages/samples/register.html")


def processes_list(request):
    return render(request, "pages/processes/list.html")


def movements_list(request):
    return render(request, "pages/movements/list.html")


def locations_list(request):
    return render(request, "pages/locations/list.html")


def admin_sample_types(request):
    return render(request, "pages/admin/sample_types.html")


def admin_process_types(request):
    return render(request, "pages/admin/process_types.html")


def admin_chains(request):
    return render(request, "pages/admin/chains.html")


def admin_locations(request):
    return render(request, "pages/admin/locations.html")
