from django.db import migrations

from portfolio.seed import PROJECTS


def seed(apps, schema_editor):
    Project = apps.get_model("portfolio", "Project")
    if Project.objects.exists():
        return
    for i, (title, desc, tags, links) in enumerate(PROJECTS, start=1):
        Project.objects.create(order=i, title=title, description=desc, tags=tags,
                               links=[{"label": l, "url": u} for l, u in links])


class Migration(migrations.Migration):
    dependencies = [("portfolio", "0001_initial")]
    operations = [migrations.RunPython(seed, migrations.RunPython.noop)]
