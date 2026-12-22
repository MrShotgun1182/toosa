from django.contrib import messages
from django.shortcuts import redirect, render
from django.urls import reverse

from .forms import OrderForm


def index(request):
    form = OrderForm(request.POST if request.method == "POST" else None)
    if form.is_valid():
        form.save()
        messages.success(request, "سفارشت ثبت شد. برای هماهنگی با شماره‌ای که وارد کردی تماس می‌گیریم.")
        return redirect(reverse("home", fragment="order"))
    return render(request, "home/index.html", {"order_form": form})
