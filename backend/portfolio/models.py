from django.db import models


class Project(models.Model):
    order = models.PositiveSmallIntegerField(default=0)
    title = models.CharField(max_length=120)
    description = models.TextField()
    tags = models.JSONField(default=list, blank=True, help_text='e.g. ["React", "FastAPI"]')
    links = models.JSONField(default=list, blank=True, help_text='e.g. [{"label": "GitHub", "url": "https://..."}]')

    class Meta:
        ordering = ["order", "id"]

    def __str__(self):
        return self.title

    def as_dict(self):
        return {"id": self.pk, "num": f"{self.order:02d}", "title": self.title,
                "description": self.description, "tags": self.tags, "links": self.links}


class Message(models.Model):
    name = models.CharField(max_length=100)
    email = models.EmailField()
    body = models.TextField(max_length=3000)
    ip = models.GenericIPAddressField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        return f"{self.name} <{self.email}>"
