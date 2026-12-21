from django.test import SimpleTestCase
from django.urls import reverse


class HomeTests(SimpleTestCase):
    def test_home(self):
        response = self.client.get(reverse("home"))
        self.assertTemplateUsed(response, "home/index.html")
        self.assertContains(response, 'dir="rtl"')
        self.assertContains(response, '/static/css/output.css')
        self.assertContains(response, 'توسا')

    def test_landing_sections(self):
        response = self.client.get(reverse("home"))
        for section in ("services", "process", "business", "faq"):
            self.assertContains(response, f'id="{section}"')
            self.assertContains(response, f'href="#{section}"')
        for image in ("hero", "process", "business", "faq"):
            self.assertContains(response, f"/static/images/{image}.jpeg")
        self.assertContains(response, "<summary>", count=4)
