import re
import unicodedata

from django import forms

from .models import AnimationOrder


class OrderForm(forms.ModelForm):
    class Meta:
        model = AnimationOrder
        fields = ("name", "phone", "description")
        labels = {"description": "توضیح ایده"}
        widgets = {
            "name": forms.TextInput(attrs={"autocomplete": "name", "placeholder": "نامت رو بنویس"}),
            "phone": forms.TextInput(attrs={
                "type": "tel", "autocomplete": "tel", "dir": "ltr",
                "placeholder": "0912 123 4567",
            }),
            "description": forms.Textarea(attrs={
                "rows": 4, "placeholder": "مثلاً یک انیمیشن ۳۰ ثانیه‌ای برای معرفی محصول جدیدم در اینستاگرام",
            }),
        }

    def clean_phone(self):
        phone = re.sub(r"[\s()-]", "", self.cleaned_data["phone"])
        if not re.fullmatch(r"\+?\d{8,15}", phone):
            raise forms.ValidationError("شماره تماس را با ۸ تا ۱۵ رقم وارد کنید.")
        return "".join(str(unicodedata.decimal(c)) if c != "+" else c for c in phone)
