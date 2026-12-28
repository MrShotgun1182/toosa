from django.contrib import messages
from django.shortcuts import redirect, render
from django.views.decorators.http import require_safe

from .forms import OrderForm


@require_safe
def index(request):
    return render(request, "home/index.html")


@require_safe
def about(request):
    return render(request, "home/about.html")


def order(request):
    form = OrderForm(request.POST if request.method == "POST" else None)
    if form.is_valid():
        form.save()
        messages.success(request, "سفارشت ثبت شد. برای هماهنگی با شماره‌ای که وارد کردی تماس می‌گیریم.")
        return redirect("order")
    return render(request, "home/order.html", {"order_form": form})
