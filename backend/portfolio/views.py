import json

from django.conf import settings
from django.core.cache import cache
from django.core.exceptions import ValidationError
from django.core.validators import validate_email
from django.http import FileResponse, Http404, JsonResponse
from django.views.decorators.csrf import csrf_exempt
from django.views.decorators.http import require_GET, require_POST

from .models import Message, Project


@require_GET
def projects(request):
    return JsonResponse([p.as_dict() for p in Project.objects.all()], safe=False)


def _ip(request):
    fwd = request.META.get("HTTP_X_FORWARDED_FOR", "")
    return (fwd.split(",")[0].strip() or request.META.get("REMOTE_ADDR")) or None


@csrf_exempt  # public JSON endpoint: protected by validation, honeypot and per-IP limit
@require_POST
def contact(request):
    try:
        data = json.loads(request.body or b"{}")
        if not isinstance(data, dict):
            raise ValueError
    except ValueError:
        return JsonResponse({"error": "Invalid request."}, status=400)
    if data.get("website"):  # honeypot field: bots fill it, humans never see it
        return JsonResponse({"ok": True}, status=201)

    name = str(data.get("name", "")).strip()
    email = str(data.get("email", "")).strip()
    body = str(data.get("message", "")).strip()
    errors = {}
    if not 1 <= len(name) <= 100:
        errors["name"] = "Please enter your name."
    try:
        validate_email(email)
    except ValidationError:
        errors["email"] = "Please enter a valid email."
    if not 5 <= len(body) <= 3000:
        errors["message"] = "Message must be 5–3000 characters."
    if errors:
        return JsonResponse({"errors": errors}, status=400)

    ip = _ip(request)
    key = f"contact:{ip}"
    count = cache.get(key, 0)
    if count >= settings.CONTACT_LIMIT_PER_HOUR:
        return JsonResponse({"error": "Too many messages. Please try again later."}, status=429)
    Message.objects.create(name=name, email=email, body=body, ip=ip)
    cache.set(key, count + 1, 3600)
    return JsonResponse({"ok": True}, status=201)


@require_GET
def resume(request, slug):
    filename = settings.RESUMES.get(slug)
    path = settings.RESUMES_DIR / filename if filename else None
    if not path or not path.exists():
        raise Http404
    return FileResponse(open(path, "rb"), as_attachment=True, filename=filename, content_type="application/pdf")
