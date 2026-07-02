from django.shortcuts import render


def login(request):
    return render(request, "pages/auth/login.html")


def register(request):
    return render(request, "pages/auth/register.html")


def home(request):
    return render(request, "pages/home.html")
