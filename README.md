# Datastraw Smart Roster Manager

A browser-based roster planning, scheduling, and conflict-detection tool built for multi-brand D2C operations (32 employees, 12 brands, and 3 operational pods).

## Setup
```bash
npm install
npm run dev

How did you model employees, brands, processes, pods, and their relationships?
Pods group employees and brands under a pod lead. Brands store an operating calendar rule and required processes with minimum daily staff. Employees store their weekly off day and a list of { brandId, processName } assignments so one person can cover a single-resource brand or share multi-resource brand processes.

How does your system generate a roster and determine whether it satisfies the required constraints?
For each day of the chosen month, it checks employee availability (LEAVE, HOLIDAY, WEEKLY_OFF, or WORKING) and brand operating status (BRAND_OFF if closed), then counts working staff per brand process and flags a conflict whenever working count is below the required minimum on an active day.

How did you handle the difference between single-resource brands and brands with multiple employees?
Single-resource brands rely on one dedicated employee across their processes, making that person's weekly off or leave a direct coverage risk. Multi-resource brands split or share processes across multiple employees so coverage can be distributed or absorbed.

What happens when an employee manages all processes for a brand but is unavailable on a required working day?
Their status on that day becomes LEAVE or WEEKLY_OFF, dropping working coverage for that brand's processes to zero on an active operating day and triggering CRITICAL conflict alerts.

How does your system handle conflicting requirements or insufficient staffing?
Operating calendars and minimum process staffing are checked on active operating days, and any shortfall raises visible conflict alerts showing the brand, process, date, and reason rather than silently producing an incomplete schedule.

Which parts of the process did you automate, and which did you leave under human control? Why?
Date-by-date status calculation, conflict detection, view filtering, and CSV export are automated for speed and accuracy. Adding staff/brands, marking leaves, and deciding how to resolve gaps stay under human control because client priorities and team trade-offs require judgment.

If the company doubled its team and brand count, what would you change about your solution?
I would move from browser storage (localStorage) to a shared database (such as PostgreSQL/Supabase) and add faster filtering/pagination on the monthly grid.

If you had one additional week to work on this, what would you improve first?
I would add backup employee suggestions for flagged conflicts, per-process schedule overrides, and a simple approval status for published rosters.