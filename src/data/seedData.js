export const INITIAL_PODS = [
  { id: "pod-1", name: "Pod Alpha", lead: "Rohan Sharma" },
  { id: "pod-2", name: "Pod Beta", lead: "Ananya Verma" },
  { id: "pod-3", name: "Pod Gamma", lead: "Vikram Nair" },
];

export const INITIAL_BRANDS = [
  { id: "b-1", name: "UrbanSip", podId: "pod-1", calendarType: "365_DAYS", processes: [{ name: "CS", minStaff: 1 }, { name: "NDR", minStaff: 1 }] },
  { id: "b-2", name: "KoraThreads", podId: "pod-1", calendarType: "EX_PUBLIC_HOLIDAYS", processes: [{ name: "CS", minStaff: 1 }, { name: "ACC", minStaff: 1 }] },
  { id: "b-3", name: "PureGlow", podId: "pod-1", calendarType: "EX_SUN_AND_HOLIDAYS", processes: [{ name: "CS", minStaff: 1 }] },
  { id: "b-4", name: "FitPulse", podId: "pod-2", calendarType: "365_DAYS", processes: [{ name: "CS", minStaff: 1 }, { name: "Retention", minStaff: 1 }] },
  { id: "b-5", name: "HomeNest", podId: "pod-2", calendarType: "EX_PUBLIC_HOLIDAYS", processes: [{ name: "CS", minStaff: 1 }, { name: "NDR", minStaff: 1 }] },
  { id: "b-6", name: "BrewCraft", podId: "pod-2", calendarType: "EX_SUN_AND_HOLIDAYS", processes: [{ name: "ACC", minStaff: 1 }] },
  { id: "b-7", name: "StepUp", podId: "pod-3", calendarType: "365_DAYS", processes: [{ name: "CS", minStaff: 1 }, { name: "NDR", minStaff: 1 }] },
  { id: "b-8", name: "LeafyCare", podId: "pod-3", calendarType: "EX_PUBLIC_HOLIDAYS", processes: [{ name: "CS", minStaff: 1 }] },
  { id: "b-9", name: "TechDock", podId: "pod-3", calendarType: "EX_SUN_AND_HOLIDAYS", processes: [{ name: "CS", minStaff: 1 }, { name: "ACC", minStaff: 1 }] },
  { id: "b-10", name: "VelvetCart", podId: "pod-1", calendarType: "EX_SUN_AND_HOLIDAYS", processes: [{ name: "CS", minStaff: 1 }, { name: "NDR", minStaff: 1 }] },
  { id: "b-11", name: "AuraLiving", podId: "pod-2", calendarType: "EX_SUN_AND_HOLIDAYS", processes: [{ name: "CS", minStaff: 1 }, { name: "ACC", minStaff: 1 }, { name: "Retention", minStaff: 1 }] },
  { id: "b-12", name: "NovaWear", podId: "pod-3", calendarType: "EX_SUN_AND_HOLIDAYS", processes: [{ name: "CS", minStaff: 1 }, { name: "NDR", minStaff: 1 }] },
];

const firstNames = [
  "Aarav", "Diya", "Kabir", "Meera", "Arjun", "Riya", "Dev", "Priya",
  "Karan", "Sneha", "Siddharth", "Pooja", "Nikhil", "Tanvi", "Harsh", "Neha",
  "Yash", "Aditi", "Manav", "Kavya", "Pranav", "Shruti", "Raghav", "Anjali",
  "Varun", "Ishita", "Tushar", "Nandini", "Kunal", "Divya", "Samar", "Kritika"
];

export const INITIAL_EMPLOYEES = firstNames.map((name, idx) => {
  const podId = idx < 11 ? "pod-1" : idx < 22 ? "pod-2" : "pod-3";
  let assignments = [];
  const workingDaysOff = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  let weeklyOffDay = workingDaysOff[idx % workingDaysOff.length];

  if (idx < 9) {
    const brand = INITIAL_BRANDS[idx];
    assignments = brand.processes.map((p) => ({
      brandId: brand.id,
      processName: p.name,
    }));
    if (brand.calendarType === "365_DAYS") {
      weeklyOffDay = "Wednesday";
    }
  } else if (idx === 9 || idx === 10) {
    assignments = [{ brandId: "b-10", processName: idx === 9 ? "CS" : "NDR" }];
  } else if (idx >= 11 && idx <= 13) {
    const procs = ["CS", "ACC", "Retention"];
    assignments = [{ brandId: "b-11", processName: procs[idx - 11] }];
  } else if (idx === 14 || idx === 15) {
    assignments = [{ brandId: "b-12", processName: idx === 14 ? "CS" : "NDR" }];
  } else {
    const targetBrand = INITIAL_BRANDS[idx % INITIAL_BRANDS.length];
    assignments = [{ brandId: targetBrand.id, processName: targetBrand.processes[0].name }];
  }

  return {
    id: `emp-${idx + 1}`,
    name: `${name} Gupta`,
    podId,
    weeklyOffDay,
    assignments,
  };
});

export const INITIAL_HOLIDAYS = [
  { id: "hol-1", date: "2026-12-25", label: "Christmas" },
];

export const INITIAL_LEAVES = [];