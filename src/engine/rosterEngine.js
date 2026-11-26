const DAY_NAMES = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];

function pad2(n) {
  return String(n).padStart(2, "0");
}

export function formatDateISO(year, monthIndex, day) {
  return `${year}-${pad2(monthIndex + 1)}-${pad2(day)}`;
}

export function getMonthDays(year, monthIndex) {
  const count = new Date(year, monthIndex + 1, 0).getDate();
  const days = [];
  for (let d = 1; d <= count; d++) {
    const dateObj = new Date(year, monthIndex, d);
    days.push({
      day: d,
      dayNumber: d,
      dateStr: formatDateISO(year, monthIndex, d),
      dayName: DAY_NAMES[dateObj.getDay()],
      isSunday: dateObj.getDay() === 0,
    });
  }
  return days;
}

export function isBrandOperatingOnDate(brand, dayInfo, holidays) {
  const isHoliday = holidays.some((h) => h.date === dayInfo.dateStr);
  const type = brand.calendarType || "365_DAYS";

  if (type === "365_DAYS") {
    return { operating: true, reason: "365-day operations", isHoliday };
  }
  if (type === "EX_PUBLIC_HOLIDAYS") {
    return {
      operating: !isHoliday,
      reason: isHoliday ? "Public holiday off" : "Daily operations",
      isHoliday,
    };
  }
  if (type === "EX_SUN_AND_HOLIDAYS") {
    if (isHoliday) return { operating: false, reason: "Public holiday off", isHoliday };
    if (dayInfo.isSunday) return { operating: false, reason: "Sunday off", isHoliday };
    return { operating: true, reason: "Weekday operations", isHoliday };
  }
  return { operating: true, reason: "Standard operations", isHoliday };
}

export function generateMonthlyRoster({
  year,
  monthIndex,
  employees,
  brands,
  holidays,
  leaves,
}) {
  const days = getMonthDays(year, monthIndex);
  const entries = [];
  const conflicts = [];

  for (const dayInfo of days) {
    const employeeDayStatus = new Map();

    for (const emp of employees) {
      const holidayMatch = holidays.find((h) => h.date === dayInfo.dateStr);
      const leaveMatch = leaves.find(
        (l) => l.employeeId === emp.id && l.date === dayInfo.dateStr
      );
      const isWeeklyOff = emp.weeklyOffDay === dayInfo.dayName;

      let status = "WORKING";
      let note = "Scheduled working day";

      if (leaveMatch) {
        status = "LEAVE";
        note = leaveMatch.reason || "Approved leave";
      } else if (holidayMatch) {
        status = "HOLIDAY";
        note = holidayMatch.label || "Public holiday";
      } else if (isWeeklyOff) {
        status = "WEEKLY_OFF";
        note = `Weekly off (${emp.weeklyOffDay})`;
      }

      employeeDayStatus.set(emp.id, { status, note });
    }

    for (const emp of employees) {
      const empDay = employeeDayStatus.get(emp.id);

      if (!emp.assignments || emp.assignments.length === 0) {
        entries.push({
          dateStr: dayInfo.dateStr,
          dayNumber: dayInfo.dayNumber,
          dayName: dayInfo.dayName,
          employeeId: emp.id,
          employeeName: emp.name,
          podId: emp.podId,
          brandId: null,
          brandName: "Unassigned / Buffer",
          processName: "-",
          status: empDay.status,
          note: empDay.note,
        });
        continue;
      }

      for (const assign of emp.assignments) {
        const brand = brands.find((b) => b.id === assign.brandId);
        if (!brand) continue;

        const opCheck = isBrandOperatingOnDate(brand, dayInfo, holidays);
        let finalStatus = empDay.status;
        let finalNote = empDay.note;

        if (!opCheck.operating && finalStatus === "WORKING") {
          finalStatus = "BRAND_OFF";
          finalNote = opCheck.reason;
        }

        entries.push({
          dateStr: dayInfo.dateStr,
          dayNumber: dayInfo.dayNumber,
          dayName: dayInfo.dayName,
          employeeId: emp.id,
          employeeName: emp.name,
          podId: emp.podId,
          brandId: brand.id,
          brandName: brand.name,
          processName: assign.processName,
          status: finalStatus,
          note: finalNote,
          brandOperating: opCheck.operating,
        });
      }
    }

    for (const brand of brands) {
      const opCheck = isBrandOperatingOnDate(brand, dayInfo, holidays);
      if (!opCheck.operating) continue;

      const assignedToBrand = employees.filter((e) =>
        (e.assignments || []).some((a) => a.brandId === brand.id)
      );
      const isSingleResourceBrand = assignedToBrand.length <= 1;

      for (const proc of brand.processes || []) {
        const workingCount = entries.filter(
          (en) =>
            en.dateStr === dayInfo.dateStr &&
            en.brandId === brand.id &&
            en.processName === proc.name &&
            en.status === "WORKING"
        ).length;

        const required = proc.minStaff || 1;
        if (workingCount < required) {
          conflicts.push({
            id: `${dayInfo.dateStr}-${brand.id}-${proc.name}`,
            dateStr: dayInfo.dateStr,
            dayName: dayInfo.dayName,
            brandId: brand.id,
            brandName: brand.name,
            podId: brand.podId,
            processName: proc.name,
            requiredStaff: required,
            actualWorking: workingCount,
            isSingleResourceBrand,
            severity: workingCount === 0 ? "CRITICAL" : "WARNING",
            message:
              workingCount === 0
                ? `${brand.name} (${proc.name}) has 0 staff working on ${dayInfo.dateStr} (${dayInfo.dayName}) — ${
                    isSingleResourceBrand ? "single-resource brand uncovered" : "all assigned staff off/on leave"
                  }.`
                : `${brand.name} (${proc.name}) has ${workingCount}/${required} staff working on ${dayInfo.dateStr}.`,
          });
        }
      }
    }
  }

  return { days, entries, conflicts };
}