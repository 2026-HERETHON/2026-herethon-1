from django.db import migrations


def seed_categories(apps, schema_editor):
    Category = apps.get_model('community', 'Category')
    names = ['신체변화', '정신변화', '극복방법']
    for name in names:
        Category.objects.get_or_create(category_name=name)


def remove_categories(apps, schema_editor):
    Category = apps.get_model('community', 'Category')
    Category.objects.filter(
        category_name__in=['신체변화', '정신변화', '극복방법']
    ).delete()


class Migration(migrations.Migration):

    dependencies = [
        ('community', '0001_initial'),
    ]

    operations = [
        migrations.RunPython(seed_categories, remove_categories),
    ]