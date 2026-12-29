from django.contrib.auth import get_user_model
from django.test import SimpleTestCase, TestCase
from django.urls import reverse

from .models import AnimationOrder


class HomeTests(SimpleTestCase):
    def test_home(self):
        response = self.client.get(reverse("home"))
        self.assertTemplateUsed(response, "home/index.html")
        self.assertContains(response, 'dir="rtl"')
        self.assertContains(response, '/static/css/landing.css')
        self.assertContains(response, 'توصا')

    def test_about(self):
        url = reverse("about")
        self.assertContains(self.client.get(reverse("home")), f'href="{url}"')
        page = self.client.get(url)
        self.assertTemplateUsed(page, "home/about.html")
        for number in ("09354252454", "02177458086"):
            self.assertContains(page, f'href="tel:{number}"')
        for i in range(1, 5):
            self.assertContains(page, f"about-us-img{i}.jpeg")
        self.assertNotContains(page, "/static/landing.js")
        self.assertEqual(self.client.post(url).status_code, 405)

    def test_order_page(self):
        home = self.client.get(reverse("home"))
        self.assertNotContains(home, "<form")
        self.assertContains(home, f'href="{reverse("order")}"')
        page = self.client.get(reverse("order"))
        self.assertContains(page, "id_phone")
        self.assertContains(page, "/static/css/order.css")
        self.assertContains(page, "/static/images/about-us-img2.jpeg")
        self.assertContains(page, 'type="button" class="brief-link" data-start')
        self.assertContains(page, "/static/brief.js")
        self.assertNotContains(page, "cinema.js")

    def test_landing_sections(self):
        response = self.client.get(reverse("home"))
        for section in ("services", "process", "gallery", "lab", "faq"):
            self.assertContains(response, f'id="{section}"')
            self.assertContains(response, f'href="#{section}"')
        for image in ("studio", "logo", "cast", "wordmark"):
            self.assertContains(response, f"/static/images/{image}.")
        self.assertNotContains(response, "cinema.js")
        self.assertContains(response, "/static/landing.js")
        self.assertContains(response, 'class="faqToggle"', count=4)


class OrderTests(TestCase):
    data = {"name": "آزمایشی", "phone": "۰۹۱۲ ۱۲۳ ۴۵۶۷", "description": "معرفی محصول"}

    def test_submission(self):
        response = self.client.post(reverse("order"), {**self.data, "reviewed": "on"}, follow=True)
        self.assertContains(response, "سفارشت ثبت شد")
        order = AnimationOrder.objects.get()
        self.assertEqual(order.phone, "09121234567")
        self.assertFalse(order.reviewed)

    def test_invalid_phone(self):
        response = self.client.post(reverse("order"), {**self.data, "phone": "abc"})
        self.assertContains(response, "۸ تا ۱۵ رقم")
        self.assertFalse(AnimationOrder.objects.exists())

    def test_inbox_permissions(self):
        order = AnimationOrder.objects.create(**self.data)
        inbox = reverse("admin:home_animationorder_changelist")
        self.assertEqual(self.client.get(inbox).status_code, 302)
        staff = get_user_model().objects.create_user("staff", is_staff=True)
        self.client.force_login(staff)
        self.assertEqual(self.client.get(inbox).status_code, 403)
        staff.is_superuser = True
        staff.save()
        self.assertContains(self.client.get(inbox), order.name)
        detail = reverse("admin:home_animationorder_change", args=[order.pk])
        self.assertContains(self.client.get(detail), order.description)
