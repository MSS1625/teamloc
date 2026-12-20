import pytest

from apps.access.services import get_scope, visible_reports, can_change_status
from apps.reports.models import Report

pytestmark = pytest.mark.django_db


def test_owner_has_global_scope(owner):
    scope = get_scope(owner)
    assert scope.is_global is True
    assert scope.can_write_group(999) is True


def test_group_admin_can_write_their_group(group_admin, sales_group, support_group):
    scope = get_scope(group_admin)
    assert scope.is_global is False
    assert scope.can_read_group(sales_group.id) is True
    assert scope.can_write_group(sales_group.id) is True
    assert scope.can_read_group(support_group.id) is False


def test_supervisor_reads_but_cannot_write(supervisor, sales_group):
    scope = get_scope(supervisor)
    assert scope.can_read_group(sales_group.id) is True
    assert scope.can_write_group(sales_group.id) is False


def test_member_belongs_to_group_but_has_no_write_rights(member, sales_group):
    scope = get_scope(member)
    assert scope.belongs_to(sales_group.id) is True
    assert scope.can_read_group(sales_group.id) is False
    assert scope.can_write_group(sales_group.id) is False
    assert scope.is_self_only() is True


def test_member_sees_only_own_reports(member, sales_group, outsider, support_group):
    own = Report.objects.create(
        code="RPT-1", title="مال من", group=sales_group, reporter=member
    )
    other = Report.objects.create(
        code="RPT-2", title="مال دیگری", group=sales_group, reporter=outsider
    )
    visible = visible_reports(member, Report.objects.all())
    assert own in visible
    assert other not in visible


def test_group_admin_sees_group_reports(group_admin, sales_group, support_group, member, outsider):
    inside = Report.objects.create(
        code="RPT-1", title="داخلی", group=sales_group, reporter=member
    )
    outside = Report.objects.create(
        code="RPT-2", title="بیرونی", group=support_group, reporter=outsider
    )
    visible = list(visible_reports(group_admin, Report.objects.all()))
    assert inside in visible
    assert outside not in visible


def test_status_change_rights(owner, group_admin, supervisor, member, sales_group):
    report = Report.objects.create(code="RPT-1", title="گزارش", group=sales_group, reporter=member)
    assert can_change_status(owner, report) is True
    assert can_change_status(group_admin, report) is True
    assert can_change_status(supervisor, report) is False
    assert can_change_status(member, report) is False
