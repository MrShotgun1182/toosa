from django.test import SimpleTestCase
from django.urls import reverse


class HomeTests(SimpleTestCase):
    def test_home(self):
        response = self.client.get(reverse("home"))
        self.assertTemplateUsed(response, "home/index.html")
        self.assertContains(response, 'dir="rtl"')
        self.assertContains(response, '/static/css/output.css')
        self.assertContains(response, 'توسا')
