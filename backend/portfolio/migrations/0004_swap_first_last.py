from django.db import migrations

# Idempotent: sets the order explicitly, so it is safe on fresh and existing databases.
ORDER = {"Multi-Tenant Inventory Management System": 1, "AI Code Intelligence Platform": 8}


def reorder(apps, schema_editor):
    Project = apps.get_model("portfolio", "Project")
    for title, order in ORDER.items():
        Project.objects.filter(title=title).update(order=order)


class Migration(migrations.Migration):
    dependencies = [("portfolio", "0003_add_inventory_project")]
    operations = [migrations.RunPython(reorder, migrations.RunPython.noop)]
