from .views import get_random_fact
import calendar
from django.utils import timezone
from django.conf import settings

def footer_info_processor(request):
    now_utc = timezone.now()
    now_local = timezone.localtime()
    text_cal = calendar.TextCalendar(calendar.MONDAY).formatmonth(now_local.year, now_local.month)

    return {
        'footer_user_tz': str(now_local.tzinfo),
        'footer_current_date': now_local.strftime("%d/%m/%Y"),
        'footer_text_calendar': text_cal,
        'random_fact': get_random_fact(),
        'user_tz_name': settings.TIME_ZONE,
    }


def footer_info_processor(request):
    now_local = timezone.localtime()
    text_cal = calendar.TextCalendar(calendar.MONDAY).formatmonth(now_local.year, now_local.month)

    return {
        'footer_user_tz': str(now_local.tzinfo),
        'footer_current_date': now_local.strftime("%d/%m/%Y"),
        'footer_current_date_iso': now_local.strftime("%Y-%m-%d"),
        'footer_text_calendar': text_cal,
        'random_fact': get_random_fact(),
        'user_tz_name': settings.TIME_ZONE,
    }