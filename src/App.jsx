import { useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  Calendar,
  CheckCircle2,
  Download,
  Plus,
  RotateCcw,
  Users,
} from "lucide-react";
import {
  INITIAL_BRANDS,
  INITIAL_EMPLOYEES,
  INITIAL_HOLIDAYS,
  INITIAL_LEAVES,
  INITIAL_PODS,
} from "./data/seedData";
import { generateMonthlyRoster } from "./engine/rosterEngine";

const STORAGE_KEY = "datastraw_roster_state_v1";

export default function App() {
  const [pods] = useState(INITIAL_PODS);
  const [brands, setBrands] = useState(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved).brands || INITIAL_BRANDS : INITIAL_BRANDS;
  });
  const [employees, setEmployees] = useState(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved).employees || INITIAL_EMPLOYEES : INITIAL_EMPLOYEES;
  });
  const [holidays, setHolidays] = useState(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved).holidays || INITIAL_HOLIDAYS : INITIAL_HOLIDAYS;
  });
  const [leaves, setLeaves] = useState(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved).leaves || INITIAL_LEAVES : INITIAL_LEAVES;
  });

  const [monthValue, setMonthValue] = useState("2026-12");
  const [viewMode, setViewMode] = useState("COMPANY");
  const [selectedFilter, setSelectedFilter] = useState("ALL");

  // Leave form state
  const [leaveEmpId, setLeaveEmpId] = useState("emp-1");
  const [leaveDate, setLeaveDate] = useState("2026-12-06");
  const [leaveReason, setLeaveReason] = useState("Sick / Urgent Leave");

  // Add Employee form state
  const [newEmpName, setNewEmpName] = useState("");
  const [newEmpPod, setNewEmpPod] = useState("pod-1");
  const [newEmpOff, setNewEmpOff] = useState("Sunday");
  const [newEmpBrand, setNewEmpBrand] = useState("b-1");
  const [newEmpProcess, setNewEmpProcess] = useState("CS");

  // Add Brand form state
  const [newBrandName, setNewBrandName] = useState("");
  const [newBrandPod, setNewBrandPod] = useState("pod-1");
  const [newBrandCal, setNewBrandCal] = useState("365_DAYS");
  const [newBrandProc, setNewBrandProc] = useState("CS");

  useEffect(() => {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ brands, employees, holidays, leaves })
    );
  }, [brands, employees, holidays, leaves]);

  const [yearStr, monthStr] = monthValue.split("-");
  const year = Number(yearStr);
  const monthIndex = Number(monthStr) - 1;

  const roster = useMemo(
    () =>
      generateMonthlyRoster({
        year,
        monthIndex,
        employees,
        brands,
        holidays,
        leaves,
      }),
    [year, monthIndex, employees, brands, holidays, leaves]
  );

  function addLeave(e) {
    e.preventDefault();
    if (!leaveEmpId || !leaveDate) return;
    if (leaves.some((l) => l.employeeId === leaveEmpId && l.date === leaveDate)) return;
    setLeaves((prev) => [
      ...prev,
      {
        id: `lv-${Date.now()}`,
        employeeId: leaveEmpId,
        date: leaveDate,
        reason: leaveReason || "Leave",
      },
    ]);
  }

  function removeLeave(id) {
    setLeaves((prev) => prev.filter((l) => l.id !== id));
  }

  function handleAddEmployee(e) {
    e.preventDefault();
    if (!newEmpName.trim()) return;
    const emp = {
      id: `emp-${Date.now()}`,
      name: newEmpName.trim(),
      podId: newEmpPod,
      weeklyOffDay: newEmpOff,
      assignments: [{ brandId: newEmpBrand, processName: newEmpProcess }],
    };
    setEmployees((prev) => [...prev, emp]);
    setNewEmpName("");
  }

  function handleAddBrand(e) {
    e.preventDefault();
    if (!newBrandName.trim()) return;
    const brand = {
      id: `b-${Date.now()}`,
      name: newBrandName.trim(),
      podId: newBrandPod,
      calendarType: newBrandCal,
      processes: [{ name: newBrandProc || "CS", minStaff: 1 }],
    };
    setBrands((prev) => [...prev, brand]);
    setNewBrandName("");
  }

  function exportCSV() {
    const headers = ["Employee", ...roster.days.map((d) => `${d.dateStr} (${d.dayName.slice(0, 3)})`)];
    const rows = filteredEmployees.map((emp) => {
      const cells = roster.days.map((d) => {
        const badge = getCellBadge(emp.id, d.dateStr);
        return `"${badge.label}"`;
      });
      return [`"${emp.name}"`, ...cells].join(",");
    });
    const csvContent = [headers.join(","), ...rows].join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `datastraw-roster-${monthValue}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  function resetDemoData() {
    localStorage.removeItem(STORAGE_KEY);
    setBrands(INITIAL_BRANDS);
    setEmployees(INITIAL_EMPLOYEES);
    setHolidays(INITIAL_HOLIDAYS);
    setLeaves(INITIAL_LEAVES);
  }

  const filteredEmployees = useMemo(() => {
    if (viewMode === "POD" && selectedFilter !== "ALL") {
      return employees.filter((e) => e.podId === selectedFilter);
    }
    if (viewMode === "BRAND" && selectedFilter !== "ALL") {
      return employees.filter((e) =>
        (e.assignments || []).some((a) => a.brandId === selectedFilter)
      );
    }
    if (viewMode === "PROCESS" && selectedFilter !== "ALL") {
      return employees.filter((e) =>
        (e.assignments || []).some((a) => a.processName === selectedFilter)
      );
    }
    if (viewMode === "EMPLOYEE" && selectedFilter !== "ALL") {
      return employees.filter((e) => e.id === selectedFilter);
    }
    return employees;
  }, [employees, viewMode, selectedFilter]);

  function getCellBadge(empId, dateStr) {
    const empEntries = roster.entries.filter(
      (en) => en.employeeId === empId && en.dateStr === dateStr
    );
    if (empEntries.length === 0) return { label: "-", cls: "bg-gray-100 text-gray-500" };
    const first = empEntries[0];
    if (first.status === "LEAVE") return { label: "L", cls: "bg-red-100 text-red-700 font-bold" };
    if (first.status === "HOLIDAY") return { label: "H", cls: "bg-purple-100 text-purple-700 font-semibold" };
    if (first.status === "WEEKLY_OFF") return { label: "WO", cls: "bg-amber-100 text-amber-800" };
    if (first.status === "BRAND_OFF") return { label: "OFF", cls: "bg-slate-100 text-slate-500" };

    const tags = empEntries
      .map((en) => `${en.brandName.slice(0, 3).toUpperCase()}:${en.processName}`)
      .join(", ");
    return { label: tags || "W", cls: "bg-emerald-50 text-emerald-800 border border-emerald-200" };
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 p-6 font-sans">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">
              Datastraw Smart Roster Manager
            </h1>
            <p className="text-sm text-slate-600">
              {employees.length} Employees • {brands.length} D2C Brands • {pods.length} Pods
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <input
              type="month"
              value={monthValue}
              onChange={(e) => setMonthValue(e.target.value)}
              className="border border-slate-300 rounded-lg px-3 py-2 text-sm"
            />
            <button
              onClick={exportCSV}
              className="inline-flex items-center gap-1.5 border border-slate-300 bg-white hover:bg-slate-100 px-3 py-2 rounded-lg text-sm font-medium"
            >
              <Download className="w-4 h-4" /> Export CSV
            </button>
            <button
              onClick={resetDemoData}
              className="inline-flex items-center gap-1.5 border border-slate-300 bg-white hover:bg-slate-100 px-3 py-2 rounded-lg text-sm font-medium"
            >
              <RotateCcw className="w-4 h-4" /> Reset Sample Data
            </button>
          </div>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-white p-4 rounded-xl border border-slate-200 flex items-center gap-3">
            <Users className="w-6 h-6 text-blue-600" />
            <div>
              <div className="text-xs text-slate-500">Active Staff</div>
              <div className="text-xl font-bold">{employees.length}</div>
            </div>
          </div>
          <div className="bg-white p-4 rounded-xl border border-slate-200 flex items-center gap-3">
            <Calendar className="w-6 h-6 text-emerald-600" />
            <div>
              <div className="text-xs text-slate-500">Roster Days Generated</div>
              <div className="text-xl font-bold">{roster.days.length} days</div>
            </div>
          </div>
          <div className="bg-white p-4 rounded-xl border border-slate-200 flex items-center gap-3">
            {roster.conflicts.length > 0 ? (
              <AlertTriangle className="w-6 h-6 text-red-600" />
            ) : (
              <CheckCircle2 className="w-6 h-6 text-emerald-600" />
            )}
            <div>
              <div className="text-xs text-slate-500">Coverage Conflicts Detected</div>
              <div className="text-xl font-bold text-red-600">
                {roster.conflicts.length}
              </div>
            </div>
          </div>
        </div>

        {/* Add Employee & Add Brand */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <form
            onSubmit={handleAddEmployee}
            className="bg-white p-5 rounded-xl border border-slate-200 space-y-3"
          >
            <h2 className="font-semibold text-base">Add Employee & Assignment</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="text"
                value={newEmpName}
                onChange={(e) => setNewEmpName(e.target.value)}
                placeholder="Employee full name"
                className="border border-slate-300 rounded-lg px-3 py-2 text-sm"
              />
              <select
                value={newEmpPod}
                onChange={(e) => setNewEmpPod(e.target.value)}
                className="border border-slate-300 rounded-lg px-3 py-2 text-sm"
              >
                {pods.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
              <select
                value={newEmpOff}
                onChange={(e) => setNewEmpOff(e.target.value)}
                className="border border-slate-300 rounded-lg px-3 py-2 text-sm"
              >
                {["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"].map(
                  (d) => (
                    <option key={d} value={d}>
                      Weekly Off: {d}
                    </option>
                  )
                )}
              </select>
              <div className="flex gap-2">
                <select
                  value={newEmpBrand}
                  onChange={(e) => setNewEmpBrand(e.target.value)}
                  className="border border-slate-300 rounded-lg px-2 py-2 text-sm flex-1"
                >
                  {brands.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.name}
                    </option>
                  ))}
                </select>
                <select
                  value={newEmpProcess}
                  onChange={(e) => setNewEmpProcess(e.target.value)}
                  className="border border-slate-300 rounded-lg px-2 py-2 text-sm"
                >
                  <option value="CS">CS</option>
                  <option value="ACC">ACC</option>
                  <option value="NDR">NDR</option>
                  <option value="Retention">Retention</option>
                </select>
              </div>
            </div>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 bg-slate-900 hover:bg-slate-800 text-white px-4 py-2 rounded-lg text-sm font-medium"
            >
              <Plus className="w-4 h-4" /> Add Employee
            </button>
          </form>

          <form
            onSubmit={handleAddBrand}
            className="bg-white p-5 rounded-xl border border-slate-200 space-y-3"
          >
            <h2 className="font-semibold text-base">Add D2C Brand & Working Rule</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="text"
                value={newBrandName}
                onChange={(e) => setNewBrandName(e.target.value)}
                placeholder="Brand name (e.g., GlowUp)"
                className="border border-slate-300 rounded-lg px-3 py-2 text-sm"
              />
              <select
                value={newBrandPod}
                onChange={(e) => setNewBrandPod(e.target.value)}
                className="border border-slate-300 rounded-lg px-3 py-2 text-sm"
              >
                {pods.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
              <select
                value={newBrandCal}
                onChange={(e) => setNewBrandCal(e.target.value)}
                className="border border-slate-300 rounded-lg px-3 py-2 text-sm"
              >
                <option value="365_DAYS">365-day operations</option>
                <option value="EX_PUBLIC_HOLIDAYS">Public holidays off</option>
                <option value="EX_SUN_AND_HOLIDAYS">Sundays & public holidays off</option>
              </select>
              <select
                value={newBrandProc}
                onChange={(e) => setNewBrandProc(e.target.value)}
                className="border border-slate-300 rounded-lg px-3 py-2 text-sm"
              >
                <option value="CS">Process: CS</option>
                <option value="ACC">Process: ACC</option>
                <option value="NDR">Process: NDR</option>
                <option value="Retention">Process: Retention</option>
              </select>
            </div>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 bg-slate-900 hover:bg-slate-800 text-white px-4 py-2 rounded-lg text-sm font-medium"
            >
              <Plus className="w-4 h-4" /> Add Brand
            </button>
          </form>
        </div>

        {/* Add Leave / Change Simulator */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 space-y-3">
          <h2 className="font-semibold text-base">
            Simulate Leave / Availability Change (Live Conflict Check)
          </h2>
          <form onSubmit={addLeave} className="flex flex-wrap gap-3">
            <select
              value={leaveEmpId}
              onChange={(e) => setLeaveEmpId(e.target.value)}
              className="border border-slate-300 rounded-lg px-3 py-2 text-sm"
            >
              {employees.map((emp) => (
                <option key={emp.id} value={emp.id}>
                  {emp.name} ({emp.weeklyOffDay} off)
                </option>
              ))}
            </select>
            <input
              type="date"
              value={leaveDate}
              onChange={(e) => setLeaveDate(e.target.value)}
              className="border border-slate-300 rounded-lg px-3 py-2 text-sm"
            />
            <input
              type="text"
              value={leaveReason}
              onChange={(e) => setLeaveReason(e.target.value)}
              placeholder="Reason (e.g., Sick Leave)"
              className="border border-slate-300 rounded-lg px-3 py-2 text-sm"
            />
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-medium"
            >
              <Plus className="w-4 h-4" /> Mark Leave
            </button>
          </form>

          {leaves.length > 0 && (
            <div className="flex flex-wrap gap-2 pt-2">
              {leaves.map((lv) => {
                const emp = employees.find((e) => e.id === lv.employeeId);
                return (
                  <span
                    key={lv.id}
                    className="inline-flex items-center gap-2 bg-red-50 border border-red-200 text-red-800 text-xs px-3 py-1 rounded-full"
                  >
                    {emp?.name || lv.employeeId} • {lv.date} ({lv.reason})
                    <button
                      onClick={() => removeLeave(lv.id)}
                      className="font-bold hover:text-red-950"
                      title="Remove leave"
                    >
                      ×
                    </button>
                  </span>
                );
              })}
            </div>
          )}
        </div>

        {/* Conflict Alerts */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 space-y-3">
          <h2 className="font-semibold text-base text-red-700">
            Scheduling Conflicts & Coverage Gaps ({roster.conflicts.length})
          </h2>
          {roster.conflicts.length === 0 ? (
            <p className="text-sm text-emerald-700">
              All brand and process coverage requirements are satisfied for this month.
            </p>
          ) : (
            <div className="max-h-56 overflow-y-auto space-y-2 pr-1">
              {roster.conflicts.slice(0, 40).map((c) => (
                <div
                  key={c.id}
                  className="p-3 rounded-lg bg-red-50 border border-red-200 text-sm text-red-900 flex justify-between items-center"
                >
                  <span>{c.message}</span>
                  <span className="text-xs font-semibold uppercase px-2 py-0.5 bg-red-200 rounded">
                    {c.severity}
                  </span>
                </div>
              ))}
              {roster.conflicts.length > 40 && (
                <p className="text-xs text-slate-500">
                  Showing first 40 of {roster.conflicts.length} conflicts.
                </p>
              )}
            </div>
          )}
        </div>

        {/* View Switcher & Monthly Roster Matrix */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-semibold text-base">Monthly Roster Grid</h2>
            <div className="flex flex-wrap gap-2">
              <select
                value={viewMode}
                onChange={(e) => {
                  setViewMode(e.target.value);
                  setSelectedFilter("ALL");
                }}
                className="border border-slate-300 rounded-lg px-3 py-1.5 text-sm"
              >
                <option value="COMPANY">Company-wide View</option>
                <option value="POD">Pod-wise View</option>
                <option value="BRAND">Brand-wise View</option>
                <option value="PROCESS">Process-wise View</option>
                <option value="EMPLOYEE">Employee-wise View</option>
              </select>

              {viewMode === "POD" && (
                <select
                  value={selectedFilter}
                  onChange={(e) => setSelectedFilter(e.target.value)}
                  className="border border-slate-300 rounded-lg px-3 py-1.5 text-sm"
                >
                  <option value="ALL">All Pods</option>
                  {pods.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} (Lead: {p.lead})
                    </option>
                  ))}
                </select>
              )}

              {viewMode === "BRAND" && (
                <select
                  value={selectedFilter}
                  onChange={(e) => setSelectedFilter(e.target.value)}
                  className="border border-slate-300 rounded-lg px-3 py-1.5 text-sm"
                >
                  <option value="ALL">All Brands</option>
                  {brands.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.name}
                    </option>
                  ))}
                </select>
              )}

              {viewMode === "PROCESS" && (
                <select
                  value={selectedFilter}
                  onChange={(e) => setSelectedFilter(e.target.value)}
                  className="border border-slate-300 rounded-lg px-3 py-1.5 text-sm"
                >
                  <option value="ALL">All Processes</option>
                  <option value="CS">CS</option>
                  <option value="ACC">ACC</option>
                  <option value="NDR">NDR</option>
                  <option value="Retention">Retention</option>
                </select>
              )}

              {viewMode === "EMPLOYEE" && (
                <select
                  value={selectedFilter}
                  onChange={(e) => setSelectedFilter(e.target.value)}
                  className="border border-slate-300 rounded-lg px-3 py-1.5 text-sm"
                >
                  <option value="ALL">All Employees</option>
                  {employees.map((emp) => (
                    <option key={emp.id} value={emp.id}>
                      {emp.name}
                    </option>
                  ))}
                </select>
              )}
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="min-w-full border-collapse text-xs">
              <thead>
                <tr className="bg-slate-100 text-slate-700">
                  <th className="border border-slate-200 px-3 py-2 text-left sticky left-0 bg-slate-100 z-10">
                    Employee
                  </th>
                  {roster.days.map((d) => (
                    <th
                      key={d.dateStr}
                      className="border border-slate-200 px-2 py-2 text-center min-w-[68px]"
                    >
                      <div>{d.dayNumber}</div>
                      <div className="text-[10px] font-normal text-slate-500">
                        {d.dayName.slice(0, 3)}
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filteredEmployees.map((emp) => (
                  <tr key={emp.id} className="hover:bg-slate-50">
                    <td className="border border-slate-200 px-3 py-2 font-medium sticky left-0 bg-white z-10 whitespace-nowrap">
                      {emp.name}
                    </td>
                    {roster.days.map((d) => {
                      const badge = getCellBadge(emp.id, d.dateStr);
                      return (
                        <td
                          key={d.dateStr}
                          className="border border-slate-200 p-1 text-center"
                        >
                          <span
                            className={`inline-block px-1.5 py-0.5 rounded text-[10px] ${badge.cls}`}
                          >
                            {badge.label}
                          </span>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}