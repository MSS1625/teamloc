"""RBAC + scope resolution.

Every permission question in the product goes through this module; views never
check ``is_superuser`` or membership tables directly. That keeps the model in
one place and makes it testable (ADR-0003).

Scope levels
------------
* ``global``        : the owner (``is_superuser``) reads and changes everything.
* ``group:<id>``    : group admins and supervisors work inside their groups.
* ``self``          : a plain member only sees their own data.

A supervisor reads the group but never writes: ``read_group_ids`` contains the
group while ``write_group_ids`` does not. A plain member belongs to a group
(``group_ids``) so they can file reports into it, but reads only their own rows.
"""
from dataclasses import dataclass

from django.db.models import Q


@dataclass(frozen=True)
class Scope:
    user_id: int
    is_global: bool
    group_ids: frozenset[int]  # every group the user belongs to
    read_group_ids: frozenset[int]  # groups whose data the user may read
    write_group_ids: frozenset[int]  # groups the user may change

    def can_read_group(self, group_id: int) -> bool:
        return self.is_global or group_id in self.read_group_ids

    def can_write_group(self, group_id: int) -> bool:
        return self.is_global or group_id in self.write_group_ids

    def belongs_to(self, group_id: int) -> bool:
        return group_id in self.group_ids

    def is_self_only(self) -> bool:
        return not self.is_global and not self.read_group_ids


def get_scope(user) -> Scope:
    if not getattr(user, "is_authenticated", False):
        return Scope(
            user_id=0,
            is_global=False,
            group_ids=frozenset(),
            read_group_ids=frozenset(),
            write_group_ids=frozenset(),
        )
    if user.is_superuser:
        return Scope(
            user_id=user.id,
            is_global=True,
            group_ids=frozenset(),
            read_group_ids=frozenset(),
            write_group_ids=frozenset(),
        )

    rows = list(user.memberships.values_list("group_id", "role"))
    group_ids = {group_id for group_id, _ in rows}
    write_ids = {group_id for group_id, role in rows if role == "group_admin"}
    read_ids = {
        group_id for group_id, role in rows if role in ("group_admin", "supervisor")
    }
    return Scope(
        user_id=user.id,
        is_global=False,
        group_ids=frozenset(group_ids),
        read_group_ids=frozenset(read_ids),
        write_group_ids=frozenset(write_ids),
    )


def visible_groups(user, queryset):
    """Filter a Group queryset down to what the user may read."""
    scope = get_scope(user)
    if scope.is_global:
        return queryset
    return queryset.filter(id__in=scope.read_group_ids)


def visible_reports(user, queryset):
    """Filter a Report queryset down to what the user may read."""
    scope = get_scope(user)
    if scope.is_global:
        return queryset
    if scope.is_self_only():
        return queryset.filter(reporter=user)
    return queryset.filter(Q(group_id__in=scope.read_group_ids) | Q(reporter=user))


def can_change_status(user, report) -> bool:
    """Owner anywhere; group admin in their group. Supervisors are read-only."""
    scope = get_scope(user)
    return scope.can_write_group(report.group_id)


def can_manage_group(user, group=None) -> bool:
    """Only the owner creates, edits or deletes groups."""
    return bool(getattr(user, "is_authenticated", False) and user.is_superuser)


def can_read_audit(user) -> bool:
    return bool(getattr(user, "is_authenticated", False) and user.is_superuser)


def role_label(user) -> str:
    if user.is_superuser:
        return "مدیر کل سامانه"
    membership = user.memberships.select_related("group").order_by("group_id").first()
    if membership:
        return membership.get_role_display()
    return "عضو تیم"
