from django.db import models

class Document(models.Model):
    title = models.CharField(max_length=255, default="Untitled Document")
    author = models.CharField(max_length=255, blank=True, null=True)
    pdf_file = models.FileField(upload_to='documents/')
    upload_date = models.DateTimeField(auto_now_add=True)
    summary = models.TextField(blank=True)
    key_points = models.TextField(blank=True, default="[]", help_text="JSON list of key points")
    overview = models.TextField(blank=True)

    def __str__(self):
        return self.title
