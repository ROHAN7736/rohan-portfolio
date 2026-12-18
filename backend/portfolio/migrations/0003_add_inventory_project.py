from django.db import migrations

TITLE = "Multi-Tenant Inventory Management System"


def add(apps, schema_editor):
    from portfolio.seed import PROJECTS
    Project = apps.get_model("portfolio", "Project")
    if Project.objects.filter(title=TITLE).exists():
        return
    for i, (title, desc, tags, links) in enumerate(PROJECTS, start=1):
        if title == TITLE:
            Project.objects.create(order=i, title=title, description=desc, tags=tags,
                                   links=[{"label": l, "url": u} for l, u in links])


class Migration(migrations.Migration):
    dependencies = [("portfolio", "0002_seed_projects")]
    operations = [migrations.RunPython(add, migrations.RunPython.noop)]
