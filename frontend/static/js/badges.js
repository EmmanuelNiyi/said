/*
  badges.js
  Pure formatting helpers for the status/schedule badges reused across
  every table, timeline, and detail panel — Sample.current_status and
  Process.status each get their own badge class (see .badge-* in
  tables.css), and chain-progress "schedule" state gets its own 3-value
  badge (on_track / approaching / behind) from SampleProgressAPIView's
  is_behind_schedule / days_late fields.
*/

const Badges = (() => {
  function statusBadgeClass(status) {
    return "badge badge-" + String(status || "").toLowerCase();
  }

  // `progress` is the payload shape from SampleProgressAPIView / the
  // per-sample entries of SampleBehindScheduleAPIView (progress.is_behind_schedule,
  // progress.days_late, progress.expected_elapsed_days, progress.actual_elapsed_days).
  function schedule(progress) {
    if (!progress || progress.process_chain == null) return null;

    if (progress.is_behind_schedule) {
      return {
        status: "behind",
        cls: "sched-badge sched-behind",
        label: `${progress.days_late}d behind`,
      };
    }

    const remaining = progress.expected_elapsed_days - progress.actual_elapsed_days;
    if (remaining <= 0) {
      return { status: "approaching", cls: "sched-badge sched-approaching", label: "Due today" };
    }

    return { status: "on_track", cls: "sched-badge sched-on_track", label: "On track" };
  }

  return { statusBadgeClass, schedule };
})();
