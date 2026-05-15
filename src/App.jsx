import { useState, useMemo, useCallback } from "react";

// ─── CONSTANTS ────────────────────────────────────────────────────────────────

const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];

const TIME_SLOTS = [
  { id: "t1", label: "7:50–8:50",            teachable: true,  isLast: false },
  { id: "t2", label: "8:50–9:50",             teachable: true,  isLast: false },
  { id: "recess", label: "9:50–10:00 RECESS", teachable: false, isLast: false },
  { id: "t3", label: "10:00–11:00",           teachable: true,  isLast: false },
  { id: "t4", label: "11:00–12:00",           teachable: true,  isLast: false },
  { id: "lunch", label: "12:00–1:00 LUNCH",   teachable: false, isLast: false },
  { id: "t5", label: "1:00–2:00",             teachable: true,  isLast: false },
  { id: "t6", label: "2:00–3:00",             teachable: true,  isLast: false },
  { id: "t7", label: "3:00–4:00",             teachable: true,  isLast: true  },
];

const TEACHABLE  = TIME_SLOTS.filter(s => s.teachable);
const LAST_SLOT  = TIME_SLOTS.find(s => s.isLast);
const NON_LAST   = TEACHABLE.filter(s => !s.isLast);

const SECTIONS = [
  { id: "g7d",  grade: "7",  name: "Diamond",  adviser: "Alivio",   advSubject: "Filipino" },
  { id: "g8g",  grade: "8",  name: "Gold",     adviser: "Bontilao", advSubject: "AP"       },
  { id: "g8p",  grade: "8",  name: "Pearl",    adviser: "Medillo",  advSubject: "Science"  },
  { id: "g9s",  grade: "9",  name: "Sapphire", adviser: "Cabanig",  advSubject: "Values"   },
  { id: "g9a",  grade: "9",  name: "Amethyst", adviser: "Bueno",    advSubject: "TLE"      },
  { id: "g10e", grade: "10", name: "Emerald",  adviser: "Tordios",  advSubject: "Values"   },
];

const TEACHER_SUBJECTS = {
  Alivio:   ["Filipino"],
  Medillo:  ["TLE", "Science"],
  Cabanig:  ["Values", "English"],
  Tagsip:   ["Science", "Values", "TLE"],
  Inocian:  ["Math"],
  Cutab:    ["MAPEH"],
  Bueno:    ["English", "TLE", "AP", "Science"],
  Tordios:  ["English", "Values", "Science"],
  Bontilao: ["AP"],
};

// Exact teacher assignments per the official load list:
// Alivio    Filipino 7, 8, 9, 10
// Medillo   TLE 7, TLE 8, Science 8
// Cabanig   Values 9(Sapphire), English 8(Gold), English 9(Amethyst)
// Tagsip    Science 7, Values 7, Science 9(Amethyst), TLE 10
// Inocian   Math 7, 8, 9, 10
// Cutab     MAPEH 7, 8, 9, 10
// Bueno     English 7, TLE 9(Sapphire), AP 10, Science 10
// Tordios   English 10, Values 8(Gold+Pearl), Science 9(Sapphire)
// Bontilao  AP 7, AP 8(Gold+Pearl), AP 9
const SECTION_SUBJECTS = {
  g7d:  [
    { name: "Filipino", teacher: "Alivio",   sessions: 4 },
    { name: "English",  teacher: "Bueno",    sessions: 4 },
    { name: "Math",     teacher: "Inocian",  sessions: 4 },
    { name: "Science",  teacher: "Tagsip",   sessions: 4 },
    { name: "AP",       teacher: "Bontilao", sessions: 4 },
    { name: "Values",   teacher: "Tagsip",   sessions: 4 },
    { name: "MAPEH",    teacher: "Cutab",    sessions: 4 },
    { name: "TLE",      teacher: "Medillo",  sessions: 4 },
  ],
  g8g:  [
    { name: "Filipino", teacher: "Alivio",   sessions: 4 },
    { name: "English",  teacher: "Cabanig",  sessions: 4 },
    { name: "Math",     teacher: "Inocian",  sessions: 4 },
    { name: "Science",  teacher: "Medillo",  sessions: 4 },
    { name: "AP",       teacher: "Bontilao", sessions: 4 },
    { name: "Values",   teacher: "Tordios",  sessions: 4 },
    { name: "MAPEH",    teacher: "Cutab",    sessions: 4 },
    { name: "TLE",      teacher: "Medillo",  sessions: 4 },
  ],
  g8p:  [
    { name: "Filipino", teacher: "Alivio",   sessions: 4 },
    { name: "English",  teacher: "Tordios",  sessions: 4 },
    { name: "Math",     teacher: "Inocian",  sessions: 4 },
    { name: "Science",  teacher: "Medillo",  sessions: 4 },
    { name: "AP",       teacher: "Bontilao", sessions: 4 },
    { name: "Values",   teacher: "Tordios",  sessions: 4 },
    { name: "MAPEH",    teacher: "Cutab",    sessions: 4 },
    { name: "TLE",      teacher: "Medillo",  sessions: 4 },
  ],
  g9s:  [
    { name: "Filipino", teacher: "Alivio",   sessions: 4 },
    { name: "English",  teacher: "Cabanig",  sessions: 4 },
    { name: "Math",     teacher: "Inocian",  sessions: 4 },
    { name: "Science",  teacher: "Tordios",  sessions: 4 },
    { name: "AP",       teacher: "Bontilao", sessions: 4 },
    { name: "Values",   teacher: "Cabanig",  sessions: 4 },
    { name: "MAPEH",    teacher: "Cutab",    sessions: 4 },
    { name: "TLE",      teacher: "Bueno",    sessions: 4 },
  ],
  g9a:  [
    { name: "Filipino", teacher: "Alivio",   sessions: 4 },
    { name: "English",  teacher: "Cabanig",  sessions: 4 },
    { name: "Math",     teacher: "Inocian",  sessions: 4 },
    { name: "Science",  teacher: "Tagsip",   sessions: 4 },
    { name: "AP",       teacher: "Bontilao", sessions: 4 },
    { name: "Values",   teacher: "Tagsip",   sessions: 4 },
    { name: "MAPEH",    teacher: "Cutab",    sessions: 4 },
    { name: "TLE",      teacher: "Tagsip",   sessions: 4 },
  ],
  g10e: [
    { name: "Filipino", teacher: "Alivio",   sessions: 4 },
    { name: "English",  teacher: "Tordios",  sessions: 4 },
    { name: "Math",     teacher: "Inocian",  sessions: 4 },
    { name: "Science",  teacher: "Bueno",    sessions: 4 },
    { name: "AP",       teacher: "Bueno",    sessions: 4 },
    { name: "Values",   teacher: "Tagsip",   sessions: 4 },
    { name: "MAPEH",    teacher: "Cutab",    sessions: 4 },
    { name: "TLE",      teacher: "Tagsip",   sessions: 4 },
  ],
};

const SUBJECT_COLORS = {
  "Filipino":          "#d97706",
  "English":           "#2563eb",
  "Math":              "#16a34a",
  "Science":           "#7c3aed",
  "AP":                "#b45309",
  "Values":            "#dc2626",
  "MAPEH":             "#db2777",
  "TLE":               "#0891b2",
  "Homeroom Guidance": "#4f46e5",
  "ARAL Program":      "#475569",
};

// ─── SCHEDULER ────────────────────────────────────────────────────────────────

function buildSchedule() {
  const schedule = {};
  SECTIONS.forEach(sec => {
    schedule[sec.id] = {};
    DAYS.forEach(day => { schedule[sec.id][day] = {}; });
  });

  const teacherBusy = {};
  const sectionBusy = {};
  Object.keys(TEACHER_SUBJECTS).forEach(t => {
    teacherBusy[t] = {};
    DAYS.forEach(d => { teacherBusy[t][d] = {}; });
  });
  SECTIONS.forEach(sec => {
    sectionBusy[sec.id] = {};
    DAYS.forEach(d => { sectionBusy[sec.id][d] = {}; });
  });

  const isTeacherFree = (t, day, sid) => !teacherBusy[t]?.[day]?.[sid];
  const isSectionFree = (secId, day, sid) => !sectionBusy[secId]?.[day]?.[sid];

  const assign = (secId, day, slotId, subject, teacher) => {
    schedule[secId][day][slotId] = { subject, teacher };
    if (!teacherBusy[teacher]) { teacherBusy[teacher] = {}; DAYS.forEach(d => { teacherBusy[teacher][d] = {}; }); }
    teacherBusy[teacher][day][slotId] = true;
    sectionBusy[secId][day][slotId]   = true;
  };

  // ── PASS 1: ARAL Program  Thu & Fri last slot, taught by adviser ─────────
  SECTIONS.forEach(sec => {
    ["Thursday", "Friday"].forEach(day => {
      assign(sec.id, day, LAST_SLOT.id, "ARAL Program", sec.adviser);
    });
  });

  // ── PASS 2: Adviser first every day ──────────────────────────────────────
  // Rule: the adviser must be the first subject (t1 = 7:50 :50) every day.
  // The adviser's regular subject fills t1 on exactly N days (its session cap).
  // Homeroom Guidance (1 session) fills t1 on one remaining day.
  const FIRST_SLOT = TIME_SLOTS.find(s => s.id === "t1");

  SECTIONS.forEach(sec => {
    const advSubjEntry = SECTION_SUBJECTS[sec.id].find(s => s.teacher === sec.adviser);
    if (!advSubjEntry) return;
    const advSessions = advSubjEntry.sessions ?? 4;

    let advSubjPlaced = 0;
    let hgPlaced      = false;

    for (const day of DAYS) {
      if (!isSectionFree(sec.id, day, FIRST_SLOT.id)) continue;
      if (!isTeacherFree(sec.adviser, day, FIRST_SLOT.id)) continue;

      if (advSubjPlaced < advSessions) {
        assign(sec.id, day, FIRST_SLOT.id, advSubjEntry.name, sec.adviser);
        advSubjPlaced++;
      } else if (!hgPlaced) {
        assign(sec.id, day, FIRST_SLOT.id, "Homeroom Guidance", sec.adviser);
        hgPlaced = true;
      }
    }

    // Fallback: if HG couldn't land in t1 (adviser conflict on all remaining days),
    // sweep every slot on every day until it's placed.
    if (!hgPlaced) {
      outer:
      for (const day of DAYS) {
        for (const slot of TEACHABLE) {
          if (slot.isLast) continue;
          if (isSectionFree(sec.id, day, slot.id) && isTeacherFree(sec.adviser, day, slot.id)) {
            assign(sec.id, day, slot.id, "Homeroom Guidance", sec.adviser);
            hgPlaced = true;
            break outer;
          }
        }
      }
    }
  });

  // ── PASS 3: Regular subjects 4x/week ──────────────────────────────────────
  // Sort by most-constrained teacher first (highest total session count across
  // all sections = least scheduling flexibility (schedule them first).
  const teacherTotalSessions = {};
  SECTIONS.forEach(sec => {
    SECTION_SUBJECTS[sec.id].forEach(subj => {
      teacherTotalSessions[subj.teacher] = (teacherTotalSessions[subj.teacher] || 0) + (subj.sessions ?? 4);
    });
  });
  // Add adviser overhead (4 subject + 1 HG + 2 ARAL = 7 extra sessions per section advised)
  SECTIONS.forEach(sec => {
    teacherTotalSessions[sec.adviser] = (teacherTotalSessions[sec.adviser] || 0) + 3;
  });

  const allPairs = [];
  SECTIONS.forEach(sec => {
    SECTION_SUBJECTS[sec.id].forEach(subj => {
      allPairs.push({ secId: sec.id, sec, subj });
    });
  });
  // Most-constrained teacher first; break ties by section order
  allPairs.sort((a, b) =>
    (teacherTotalSessions[b.subj.teacher] || 0) - (teacherTotalSessions[a.subj.teacher] || 0)
  );

  // All teachable slots except LAST on Thu/Fri (reserved for ARAL)
  const allAvailableSlots = TEACHABLE.filter(s => !s.isLast)
    .concat([LAST_SLOT]); // last slot usable Mon–Wed only

  allPairs.forEach(({ secId, subj }) => {
    const target = subj.sessions ?? 4;
    // Count sessions already placed by PASS 2 (adviser subject in t1)
    let placed = 0;
    DAYS.forEach(d => {
      Object.values(schedule[secId][d] || {}).forEach(e => {
        if (e && e.subject === subj.name && e.teacher === subj.teacher) placed++;
      });
    });
    if (placed >= target) return;

    // Phase 1: one session per day, prefer non-last slots, spread across days
    for (const day of DAYS) {
      if (placed >= target) break;
      for (const slot of allAvailableSlots) {
        // Last slot only allowed Mon–Wed
        if (slot.isLast && day !== "Monday" && day !== "Tuesday" && day !== "Wednesday") continue;
        if (!isSectionFree(secId, day, slot.id)) continue;
        if (!isTeacherFree(subj.teacher, day, slot.id)) continue;
        assign(secId, day, slot.id, subj.name, subj.teacher);
        placed++;
        break;
      }
    }

    // Phase 2: allow a second session on the same day if still under target
    if (placed < target) {
      for (const day of DAYS) {
        if (placed >= target) break;
        for (const slot of allAvailableSlots) {
          if (slot.isLast && day !== "Monday" && day !== "Tuesday" && day !== "Wednesday") continue;
          if (!isSectionFree(secId, day, slot.id)) continue;
          if (!isTeacherFree(subj.teacher, day, slot.id)) continue;
          assign(secId, day, slot.id, subj.name, subj.teacher);
          placed++;
          break;
        }
      }
    }
  });

  // ── PASS 3b: Guarantee exact session counts  exhaustive retry ───────────
  SECTIONS.forEach(sec => {
    SECTION_SUBJECTS[sec.id].forEach(subj => {
      const target = subj.sessions ?? 4;
      let placed = 0;
      DAYS.forEach(d => {
        Object.values(schedule[sec.id][d] || {}).forEach(e => {
          if (e && e.subject === subj.name && e.teacher === subj.teacher) placed++;
        });
      });
      if (placed >= target) return;

      // Try every day every teachable slot until we hit the target
      for (const day of DAYS) {
        if (placed >= target) break;
        for (const slot of TEACHABLE) {
          if (placed >= target) break;
          if (slot.isLast && (day === "Thursday" || day === "Friday")) continue;
          if (!isSectionFree(sec.id, day, slot.id)) continue;
          if (!isTeacherFree(subj.teacher, day, slot.id)) continue;
          assign(sec.id, day, slot.id, subj.name, subj.teacher);
          placed++;
        }
      }
    });
  });

  // ── PASS 4: Fill remaining free slots (no free periods) ───────────────────
  SECTIONS.forEach(sec => {
    const subjects = SECTION_SUBJECTS[sec.id];
    DAYS.forEach(day => {
      TEACHABLE.forEach(slot => {
        if (slot.isLast && (day === "Thursday" || day === "Friday")) return;
        if (!isSectionFree(sec.id, day, slot.id)) return;
        // Count current sessions per subject
        const counts = {};
        DAYS.forEach(d => Object.values(schedule[sec.id][d] || {}).forEach(e => {
          if (e) counts[e.subject] = (counts[e.subject] || 0) + 1;
        }));
        // Fill with subjects still under their target; sort by most under-scheduled first
        const sorted = [...subjects]
          .filter(s => (counts[s.name] || 0) < (s.sessions ?? 4))
          .sort((a, b) => (counts[a.name] || 0) - (counts[b.name] || 0));
        for (const subj of sorted) {
          if (isTeacherFree(subj.teacher, day, slot.id)) {
            assign(sec.id, day, slot.id, subj.name, subj.teacher);
            break;
          }
        }
      });
    });
  });

  return schedule;
}

// ─── VALIDATION ───────────────────────────────────────────────────────────────

function validate(schedule) {
  const errors   = [];
  const warnings = [];
  const teacherBusy = {};   // tk → first section name
  const conflictCells = {}; // "secId-day-slotId" → array of conflict reasons

  const markCell = (secId, day, slotId, reason) => {
    const key = `${secId}-${day}-${slotId}`;
    if (!conflictCells[key]) conflictCells[key] = [];
    conflictCells[key].push(reason);
  };

  SECTIONS.forEach(sec => {
    const counts = {};
    DAYS.forEach(day => {
      Object.entries(schedule[sec.id][day] || {}).forEach(([slotId, entry]) => {
        if (!entry) return;
        const slot = TIME_SLOTS.find(s => s.id === slotId);

        // teacher double-booking
        const tk = `${entry.teacher}-${day}-${slotId}`;
        if (teacherBusy[tk]) {
          const msg = `${entry.teacher} double-booked on ${day} at ${slot?.label} (also in ${teacherBusy[tk]})`;
          errors.push(`Teacher conflict: ${msg}`);
          markCell(sec.id, day, slotId, `Double-booked: ${entry.teacher}`);
          // also mark the other section's cell
          const otherSec = SECTIONS.find(s => s.name === teacherBusy[tk]);
          if (otherSec) markCell(otherSec.id, day, slotId, `Double-booked: ${entry.teacher}`);
        } else {
          teacherBusy[tk] = sec.name;
        }

        // ARAL only Thu/Fri last slot
        if (entry.subject === "ARAL Program") {
          if (day !== "Thursday" && day !== "Friday") {
            errors.push(`${sec.name}: ARAL on ${day} — must be Thursday or Friday only`);
            markCell(sec.id, day, slotId, "ARAL wrong day");
          }
          if (slotId !== LAST_SLOT.id) {
            errors.push(`${sec.name}: ARAL not in 3 PM slot`);
            markCell(sec.id, day, slotId, "ARAL wrong slot");
          }
          if (entry.teacher !== sec.adviser) {
            errors.push(`${sec.name}: ARAL taught by ${entry.teacher}, should be adviser ${sec.adviser}`);
            markCell(sec.id, day, slotId, `Wrong teacher (should be ${sec.adviser})`);
          }
        }

        // HG must be taught by adviser
        if (entry.subject === "Homeroom Guidance") {
          if (entry.teacher !== sec.adviser) {
            errors.push(`${sec.name}: Homeroom Guidance taught by ${entry.teacher}, should be adviser ${sec.adviser}`);
            markCell(sec.id, day, slotId, `Wrong teacher (should be ${sec.adviser})`);
          }
        }

        // adviser must be first slot every day
        if (slotId === "t1" && entry.teacher !== sec.adviser) {
          warnings.push(`${sec.name}: ${sec.adviser} is not the first teacher on ${day} (7:50–8:50)`);
          markCell(sec.id, day, slotId, `Adviser should be first (${sec.adviser})`);
        }

        counts[entry.subject] = (counts[entry.subject] || 0) + 1;
      });
    });

    // weekly session counts — hard rules
    SECTION_SUBJECTS[sec.id].forEach(subj => {
      const target = subj.sessions ?? 4;
      const c = counts[subj.name] || 0;
      if (c < target) errors.push(`${sec.name}: ${subj.name} has only ${c}/${target} sessions`);
      if (c > target) errors.push(`${sec.name}: ${subj.name} has ${c} sessions (over ${target})`);
    });
    const hg = counts["Homeroom Guidance"] || 0;
    if (hg !== 1) errors.push(`${sec.name}: Homeroom Guidance has ${hg}/1 session`);
    const aral = counts["ARAL Program"] || 0;
    if (aral !== 2) errors.push(`${sec.name}: ARAL Program has ${aral}/2 sessions`);
  });

  return { errors, warnings, conflictCells };
}

// ─── TEACHER SESSIONS ─────────────────────────────────────────────────────────

function getTeacherSessions(schedule) {
  const map = {};
  SECTIONS.forEach(sec => {
    DAYS.forEach(day => {
      TEACHABLE.forEach(slot => {
        const entry = schedule[sec.id]?.[day]?.[slot.id];
        if (!entry) return;
        if (!map[entry.teacher]) map[entry.teacher] = [];
        map[entry.teacher].push({ section: sec.name, grade: sec.grade, day, slot, subject: entry.subject });
      });
    });
  });
  return map;
}

// ─── APP ──────────────────────────────────────────────────────────────────────

export default function App() {
  const [schedule,      setSchedule]      = useState(null);
  const [validation,    setValidation]    = useState(null);
  const [generated,     setGenerated]     = useState(false);
  const [view,          setView]          = useState("section");
  const [activeSection, setActiveSection] = useState("g7d");
  const [activeTeacher, setActiveTeacher] = useState(null);
  const [dragSrc,       setDragSrc]       = useState(null);
  // dragSrc shape: { type: "cell", secId, day, slotId }
  //             or { type: "palette", subject, teacher, color }

  // Custom subjects added via the palette (persisted across regenerates)
  const [customSubjects, setCustomSubjects] = useState([]);

  const handleGenerate = useCallback(() => {
    const s = buildSchedule();
    setSchedule(s);
    setValidation(validate(s));
    setGenerated(true);
  }, []);

  const teacherSessions = useMemo(
    () => (schedule ? getTeacherSessions(schedule) : {}),
    [schedule]
  );

  // ── drag from a cell ──────────────────────────────────────────────────────
  const handleDragStart = (secId, day, slotId) =>
    setDragSrc({ type: "cell", secId, day, slotId });

  // ── drag from palette ─────────────────────────────────────────────────────
  const handlePaletteDragStart = (subject, teacher, color) =>
    setDragSrc({ type: "palette", subject, teacher, color });

  // ── drop onto a cell ──────────────────────────────────────────────────────
  const handleDrop = (secId, day, slotId) => {
    if (!dragSrc || !schedule) return;
    const tgt = TIME_SLOTS.find(s => s.id === slotId);
    if (!tgt?.teachable) return;
    const clone = JSON.parse(JSON.stringify(schedule));

    if (dragSrc.type === "palette") {
      // Resolve teacher: prefer explicit teacher on the card, then look up from
      // SECTION_SUBJECTS for this section, then fall back to adviser for HG/ARAL.
      let teacher = dragSrc.teacher || "";
      if (!teacher) {
        const subjectDef = SECTION_SUBJECTS[secId]?.find(s => s.name === dragSrc.subject);
        if (subjectDef) {
          teacher = subjectDef.teacher;
        } else {
          const secDef = SECTIONS.find(s => s.id === secId);
          if (dragSrc.subject === "Homeroom Guidance" || dragSrc.subject === "ARAL Program") {
            teacher = secDef?.adviser || "";
          }
        }
      }
      clone[secId][day][slotId] = { subject: dragSrc.subject, teacher };
      setSchedule(clone);
      setValidation(validate(clone));
      setDragSrc(null);
      return;
    }

    // cell cell↔cell swap
    const srcEntry = clone[dragSrc.secId]?.[dragSrc.day]?.[dragSrc.slotId];
    const dstEntry = clone[secId]?.[day]?.[slotId];

    if (srcEntry?.subject === "ARAL Program") {
      if (slotId !== LAST_SLOT.id || (day !== "Thursday" && day !== "Friday")) return;
    }
    if (dstEntry?.subject === "ARAL Program") {
      if (dragSrc.day !== "Thursday" && dragSrc.day !== "Friday") return;
    }

    clone[secId][day][slotId]                          = srcEntry || null;
    clone[dragSrc.secId][dragSrc.day][dragSrc.slotId] = dstEntry || null;
    setSchedule(clone);
    setValidation(validate(clone));
    setDragSrc(null);
  };

  // ── drop onto trash (palette remove zone) ────────────────────────────────
  const handleDropTrash = () => {
    if (!dragSrc || dragSrc.type !== "cell" || !schedule) return;
    const clone = JSON.parse(JSON.stringify(schedule));
    clone[dragSrc.secId][dragSrc.day][dragSrc.slotId] = null;
    setSchedule(clone);
    setValidation(validate(clone));
    setDragSrc(null);
  };

  // ── remove cell directly via ✕ button ────────────────────────────────────
  const handleRemoveCell = (secId, day, slotId) => {
    if (!schedule) return;
    const clone = JSON.parse(JSON.stringify(schedule));
    clone[secId][day][slotId] = null;
    setSchedule(clone);
    setValidation(validate(clone));
  };

  // ── add / remove custom subjects ─────────────────────────────────────────
  const handleAddCustomSubject = (subj) =>
    setCustomSubjects(prev => [...prev, subj]);

  const handleRemoveCustomSubject = (name) =>
    setCustomSubjects(prev => prev.filter(s => s.name !== name));

  const sec = SECTIONS.find(s => s.id === activeSection);

  return (
    <div style={{ fontFamily: "'Segoe UI', system-ui, sans-serif", minHeight: "100vh", background: "#f0f4f8", color: "#1e293b" }}>

      {/* ── HEADER ── */}
      <div style={{ background: "linear-gradient(135deg,#0f2744 0%,#1a3a5c 100%)", color: "white", boxShadow: "0 2px 12px rgba(0,0,0,.18)" }}>
        <div style={{ maxWidth: 1320, margin: "0 auto", padding: "0 1.5rem" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 12, padding: "14px 0" }}>
            {/* brand */}
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <div style={{ width: 40, height: 40, borderRadius: 10, background: "rgba(255,255,255,.12)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20 }}>{"🗓️"}</div>
              <div>
                <div style={{ fontSize: 9, letterSpacing: 2.5, textTransform: "uppercase", opacity: .55, marginBottom: 1 }}>Junior High School</div>
                <div style={{ fontSize: 18, fontWeight: 800, letterSpacing: -.3 }}>Class Program Scheduler</div>
              </div>
            </div>
            {/* status + action */}
            <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
              {validation && (
                <>
                  {validation.errors.length > 0 &&
                    <StatusBadge icon="⚠" label={`${validation.errors.length} error${validation.errors.length !== 1 ? "s" : ""}`} bg="#fef2f2" color="#b91c1c" />}
                  {validation.warnings.length > 0 &&
                    <StatusBadge icon="⚡" label={`${validation.warnings.length} warning${validation.warnings.length !== 1 ? "s" : ""}`} bg="#fefce8" color="#92400e" />}
                  {!validation.errors.length && !validation.warnings.length &&
                    <StatusBadge icon="✓" label="Valid schedule" bg="#f0fdf4" color="#15803d" />}
                </>
              )}
              <button onClick={handleGenerate} style={{
                background: generated ? "rgba(255,255,255,.15)" : "#3b82f6",
                color: "white", border: generated ? "1.5px solid rgba(255,255,255,.25)" : "none",
                padding: "9px 20px", borderRadius: 10, fontWeight: 700, cursor: "pointer", fontSize: 13,
                display: "flex", alignItems: "center", gap: 7, transition: "all .15s",
              }}>
                <span>{generated ? "↺" : "⚡"}</span>
                {generated ? "Regenerate" : "Generate Schedule"}
              </button>
            </div>
          </div>

          {/* ── TAB BAR (only when generated) ── */}
          {generated && (
            <div style={{ display: "flex", gap: 2, borderTop: "1px solid rgba(255,255,255,.1)" }}>
              {[
                { id: "section",   icon: "📋", label: "By Section"   },
                { id: "teacher",   icon: "👩‍🏫", label: "Teacher Load" },
                { id: "conflicts", icon: "⚠",  label: `Validation${validation?.errors.length ? ` (${validation.errors.length})` : ""}` },
              ].map(tab => (
                <button key={tab.id} onClick={() => setView(tab.id)} style={{
                  padding: "11px 18px", border: "none", cursor: "pointer", fontSize: 13, fontWeight: 600,
                  background: "transparent", color: view === tab.id ? "white" : "rgba(255,255,255,.5)",
                  borderBottom: view === tab.id ? "3px solid #60a5fa" : "3px solid transparent",
                  transition: "all .15s", display: "flex", alignItems: "center", gap: 6,
                }}>
                  <span>{tab.icon}</span>{tab.label}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* ── BODY ── */}
      {!generated
        ? <Landing onGenerate={handleGenerate} />
        : (
          <div style={{ maxWidth: 1320, margin: "0 auto", padding: "1.75rem 1.5rem" }}>

            {view === "section" && (
              <>
                {/* section pills */}
                <div style={{ display: "flex", gap: 8, marginBottom: "1.5rem", flexWrap: "wrap" }}>
                  {SECTIONS.map(s => {
                    const active = activeSection === s.id;
                    return (
                      <button key={s.id} onClick={() => setActiveSection(s.id)} style={{
                        padding: "8px 18px", borderRadius: 24, cursor: "pointer", fontSize: 13, fontWeight: 600,
                        border: active ? "none" : "1.5px solid #cbd5e1",
                        background: active ? "#0f2744" : "white",
                        color:      active ? "white"   : "#475569",
                        boxShadow:  active ? "0 2px 8px rgba(15,39,68,.25)" : "none",
                        transition: "all .15s",
                      }}>
                        <span style={{ opacity: .7, fontSize: 11 }}>Gr {s.grade}</span>
                        <span style={{ marginLeft: 5 }}>{s.name}</span>
                      </button>
                    );
                  })}
                </div>

                {sec && (
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 280px", gap: "1.25rem", alignItems: "start" }}>
                    {/* ── left: timetable ── */}
                    <div>
                      <SectionGrid
                        secId={sec.id} sec={sec} schedule={schedule}
                        onDragStart={handleDragStart}
                        onDrop={handleDrop}
                        onRemoveCell={handleRemoveCell}
                        isDraggingFromPalette={dragSrc?.type === "palette"}
                        conflictCells={validation?.conflictCells}
                      />
                    </div>

                    {/* ── right: sticky panel ── */}
                    <div style={{ position: "sticky", top: "1.25rem", display: "flex", flexDirection: "column", gap: "1rem" }}>
                      <SubjectPalette
                        customSubjects={customSubjects}
                        onDragStart={handlePaletteDragStart}
                        onDropTrash={handleDropTrash}
                        onAddCustom={handleAddCustomSubject}
                        onRemoveCustom={handleRemoveCustomSubject}
                        isDraggingCell={dragSrc?.type === "cell"}
                        currentSecId={sec.id}
                      />
                      {/* mini conflict summary in right panel */}
                      {validation && (validation.errors.length > 0 || validation.warnings.length > 0) && (
                        <ConflictSidebar validation={validation} schedule={schedule} onSwitchTab={() => setView("conflicts")} />
                      )}
                    </div>
                  </div>
                )}
              </>
            )}

            {view === "teacher" && (
              <TeacherView
                teacherSessions={teacherSessions}
                activeTeacher={activeTeacher}
                setActiveTeacher={setActiveTeacher}
              />
            )}

            {view === "conflicts" && <ConflictsView validation={validation} schedule={schedule} />}
          </div>
        )}
    </div>
  );
}

// ─── LANDING ──────────────────────────────────────────────────────────────────

function Landing({ onGenerate }) {
  const rules = [
    { icon: "📌", title: "ARAL Program",       desc: "Thu & Fri only · 3  PM slot · taught by adviser",          color: "#475569" },
    { icon: "📖", title: "Homeroom Guidance",   desc: "1 session/week · any day · taught by adviser",              color: "#4f46e5" },
    { icon: "🔄", title: "Regular Subjects",    desc: "Exactly 4 sessions/week each  enforced as a hard rule",    color: "#0891b2" },
    { icon: "🚫", title: "No Free Periods",     desc: "Every slot filled except Recess & Lunch",                   color: "#dc2626" },
    { icon: "👩‍🏫", title: "Adviser First",       desc: "Adviser teaches their section first every day at 7:50 AM", color: "#16a34a" },
    { icon: "⚡", title: "Conflict-Free",        desc: "Zero teacher or section double-bookings guaranteed",        color: "#d97706" },
  ];
  return (
    <div style={{ minHeight: "calc(100vh - 70px)", display: "flex", alignItems: "center", justifyContent: "center", padding: "2rem 1.5rem" }}>
      <div style={{ maxWidth: 780, width: "100%", textAlign: "center" }}>
        {/* hero */}
        <div style={{ marginBottom: "2.5rem" }}>
          <div style={{ fontSize: 64, marginBottom: 16, lineHeight: 1 }}>{"🗓️"}</div>
          <h1 style={{ fontSize: 30, fontWeight: 900, color: "#0f2744", margin: "0 0 12px", letterSpacing: -.5 }}>
            JHS Class Program Scheduler
          </h1>
          <p style={{ fontSize: 15, color: "#64748b", lineHeight: 1.8, maxWidth: 520, margin: "0 auto" }}>
            Auto-generates a complete, conflict-free weekly timetable for all 6 sections across
            Grade 7 0, following every scheduling rule automatically.
          </p>
        </div>

        {/* rules grid */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 12, marginBottom: "2.5rem", textAlign: "left" }}>
          {rules.map(r => (
            <div key={r.title} style={{
              background: "white", borderRadius: 14, padding: "1.1rem 1.2rem",
              border: "1px solid #e2e8f0", boxShadow: "0 1px 4px rgba(0,0,0,.04)",
            }}>
              <div style={{ fontSize: 24, marginBottom: 8 }}>{r.icon}</div>
              <div style={{ fontWeight: 800, fontSize: 13, color: "#0f2744", marginBottom: 4 }}>{r.title}</div>
              <div style={{ fontSize: 12, color: "#64748b", lineHeight: 1.6 }}>{r.desc}</div>
            </div>
          ))}
        </div>

        {/* CTA */}
        <button onClick={onGenerate} style={{
          background: "linear-gradient(135deg,#0f2744,#1a3a5c)",
          color: "white", border: "none", padding: "15px 44px",
          borderRadius: 14, fontWeight: 800, cursor: "pointer", fontSize: 16,
          boxShadow: "0 4px 16px rgba(15,39,68,.35)", letterSpacing: .2,
          display: "inline-flex", alignItems: "center", gap: 10,
        }}>
          <span style={{ fontSize: 18 }}>⚡</span> Generate Schedule
        </button>
        <p style={{ marginTop: 12, fontSize: 12, color: "#94a3b8" }}>Takes less than a second · fully editable after generation</p>
      </div>
    </div>
  );
}

// ─── SECTION GRID ─────────────────────────────────────────────────────────────

function SectionGrid({ secId, sec, schedule, onDragStart, onDrop, onRemoveCell, isDraggingFromPalette, conflictCells }) {
  const [hovered, setHovered] = useState(null);
  const secSched = schedule?.[secId] || {};

  const counts = {};
  DAYS.forEach(day =>
    Object.values(secSched[day] || {}).forEach(e => {
      if (e) counts[e.subject] = (counts[e.subject] || 0) + 1;
    })
  );

  const allSubjects = [
    ...SECTION_SUBJECTS[secId],
    { name: "Homeroom Guidance", teacher: sec.adviser },
    { name: "ARAL Program",      teacher: sec.adviser },
  ];

  const DAY_SHORT = { Monday: "Mon", Tuesday: "Tue", Wednesday: "Wed", Thursday: "Thu", Friday: "Fri" };

  return (
    <div style={{ background: "white", borderRadius: 16, border: "1px solid #e2e8f0", boxShadow: "0 1px 6px rgba(0,0,0,.05)", overflow: "hidden", marginBottom: "1.25rem" }}>

      {/* section header */}
      <div style={{ padding: "1.1rem 1.4rem", borderBottom: "1px solid #f1f5f9", display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 8 }}>
        <div>
          <div style={{ fontSize: 18, fontWeight: 900, color: "#0f2744", letterSpacing: -.3 }}>
            Grade {sec.grade}  {sec.name}
          </div>
          <div style={{ fontSize: 12, color: "#64748b", marginTop: 2 }}>
            Adviser: <strong style={{ color: "#0f2744" }}>{sec.adviser}</strong>
            <span style={{ margin: "0 6px", color: "#cbd5e1" }}>·</span>
            {sec.advSubject}
            <span style={{ margin: "0 6px", color: "#cbd5e1" }}>·</span>
            <span style={{ color: "#94a3b8" }}>Drag cells to swap · hover to remove</span>
          </div>
        </div>
        {/* mini subject tracker */}
        <div style={{ display: "flex", flexWrap: "wrap", gap: 5 }}>
          {allSubjects.map(subj => {
            const needed = subj.name === "Homeroom Guidance" ? 1 : subj.name === "ARAL Program" ? 2 : (subj.sessions ?? 4);
            const count  = counts[subj.name] || 0;
            const ok     = count === needed;
            const over   = count > needed;
            const color  = SUBJECT_COLORS[subj.name] || "#64748b";
            return (
              <div key={subj.name} title={subj.name} style={{
                display: "flex", alignItems: "center", gap: 4,
                padding: "3px 8px", borderRadius: 20, fontSize: 11, fontWeight: 600,
                background: ok ? `${color}12` : over ? "#fef3c7" : "#fef2f2",
                border: `1px solid ${ok ? color + "30" : over ? "#fcd34d" : "#fca5a5"}`,
                color: ok ? color : over ? "#b45309" : "#dc2626",
              }}>
                <span style={{ maxWidth: 60, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{subj.name}</span>
                <span style={{ fontWeight: 800 }}>{count}/{needed}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* timetable */}
      <div style={{ overflowX: "auto" }}>
        <table style={{ width: "100%", borderCollapse: "collapse", minWidth: 820 }}>
          <thead>
            <tr style={{ background: "#f8fafc" }}>
              <th style={{ width: 130, padding: "10px 14px", textAlign: "left", fontSize: 11, color: "#94a3b8", fontWeight: 700, letterSpacing: .8, textTransform: "uppercase", borderBottom: "1px solid #f1f5f9" }}>
                Time
              </th>
              {DAYS.map(day => (
                <th key={day} style={{ padding: "10px 8px", textAlign: "center", fontSize: 13, color: "#0f2744", fontWeight: 800, borderBottom: "1px solid #f1f5f9" }}>
                  <div>{day}</div>
                  <div style={{ fontSize: 10, fontWeight: 400, color: "#94a3b8", marginTop: 1 }}>{DAY_SHORT[day]}</div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {TIME_SLOTS.map((slot, rowIdx) => {
              if (!slot.teachable) {
                const isRecess = slot.id === "recess";
                return (
                  <tr key={slot.id}>
                    <td style={{ padding: "6px 14px", fontSize: 11, color: "#94a3b8", fontStyle: "italic", background: "#f8fafc", borderBottom: "1px solid #f1f5f9" }}>
                      {slot.label}
                    </td>
                    {DAYS.map(day => (
                      <td key={day} style={{ background: isRecess ? "#f0fdf4" : "#fefce8", borderBottom: "1px solid #f1f5f9", textAlign: "center", fontSize: 11, color: isRecess ? "#16a34a" : "#ca8a04", fontWeight: 600, padding: "6px 0" }}>
                        {isRecess ? "☁ Recess" : "🍽 Lunch"}
                      </td>
                    ))}
                  </tr>
                );
              }

              return (
                <tr key={slot.id} style={{ borderBottom: rowIdx < TIME_SLOTS.length - 1 ? "1px solid #f1f5f9" : "none" }}>
                  <td style={{ padding: "8px 14px", fontSize: 11, color: "#64748b", whiteSpace: "nowrap", verticalAlign: "middle" }}>
                    <div style={{ fontWeight: 600, color: "#374151" }}>{slot.label.split(" E")[0].trim()}</div>
                    <div style={{ fontSize: 10, color: "#94a3b8" }}>{slot.label.split(" E")[1]?.trim()}</div>
                    {slot.isLast && <div style={{ fontSize: 9, color: "#c084fc", marginTop: 2, fontWeight: 600 }}>ARAL Thu/Fri</div>}
                  </td>
                  {DAYS.map(day => {
                    const entry    = secSched[day]?.[slot.id];
                    const cellKey  = `${day}-${slot.id}`;
                    const isHov    = hovered === cellKey;
                    const color    = entry ? (SUBJECT_COLORS[entry.subject] || "#64748b") : null;
                    const isARAL   = slot.isLast && (day === "Thursday" || day === "Friday");
                    const isEmpty  = !entry;
                    const isPalTgt = isDraggingFromPalette && isEmpty && !isARAL;
                    const cellConflicts = conflictCells?.[`${secId}-${day}-${slot.id}`] || [];

                    return (
                      <td key={day} style={{ padding: "5px 5px", verticalAlign: "top" }}>
                        <div
                          draggable={!!entry}
                          onDragStart={() => entry && onDragStart(secId, day, slot.id)}
                          onDragOver={e => e.preventDefault()}
                          onDrop={() => onDrop(secId, day, slot.id)}
                          onMouseEnter={() => setHovered(cellKey)}
                          onMouseLeave={() => setHovered(null)}
                          style={{
                            position: "relative", minHeight: 72, borderRadius: 10, padding: "8px 10px",
                            cursor: entry ? "grab" : isPalTgt ? "copy" : "default",
                            background: isEmpty
                              ? (isPalTgt ? "#eff6ff" : isARAL ? "#faf5ff" : "#f8fafc")
                              : cellConflicts.length > 0 ? "#fef2f2" : `${color}18`,
                            border: isEmpty
                              ? (isPalTgt ? "2px dashed #3b82f6" : isARAL ? "1.5px dashed #c084fc" : "1.5px dashed #e2e8f0")
                              : cellConflicts.length > 0 ? "1.5px solid #fca5a5" : `1.5px solid ${color}50`,
                            transform:  isHov && entry ? "translateY(-2px)" : "none",
                            boxShadow:  isHov && entry ? `0 4px 14px ${color}30` : "none",
                            transition: "all .13s",
                          }}>

                          {entry ? (
                            <>
                              {/* remove button */}
                              <button
                                onClick={e => { e.stopPropagation(); onRemoveCell(secId, day, slot.id); }}
                                title="Remove"
                                style={{
                                  position: "absolute", top: 5, right: 5,
                                  width: 18, height: 18, borderRadius: "50%",
                                  border: "none", background: "#ef444418", color: "#ef4444",
                                  fontSize: 10, fontWeight: 900, cursor: "pointer",
                                  display: "flex", alignItems: "center", justifyContent: "center",
                                  opacity: isHov ? 1 : 0, transition: "opacity .13s", padding: 0,
                                }}>{"✕"}</button>

                              {/* conflict badge */}
                              {cellConflicts.length > 0 && (
                                <div title={cellConflicts.join("\n")} style={{
                                  position: "absolute", top: 5, left: 5,
                                  background: "#ef4444", color: "white",
                                  borderRadius: "50%", width: 16, height: 16,
                                  fontSize: 9, fontWeight: 900,
                                  display: "flex", alignItems: "center", justifyContent: "center",
                                  cursor: "help", zIndex: 2,
                                }}>!</div>
                              )}

                              {/* color bar */}
                              <div style={{ width: 3, height: "100%", background: cellConflicts.length > 0 ? "#ef4444" : color, borderRadius: 2, position: "absolute", left: 0, top: 0, bottom: 0 }} />

                              <div style={{ paddingLeft: 8 }}>
                                <div style={{ fontSize: 12, fontWeight: 800, color: cellConflicts.length > 0 ? "#991b1b" : "#0f172a", lineHeight: 1.3, paddingRight: 16, marginBottom: 3 }}>
                                  {entry.subject}
                                </div>
                                <div style={{ fontSize: 11, color: cellConflicts.length > 0 ? "#b91c1c" : "#64748b", display: "flex", alignItems: "center", gap: 4 }}>
                                  <div style={{ width: 5, height: 5, borderRadius: "50%", background: cellConflicts.length > 0 ? "#ef4444" : color, flexShrink: 0 }} />
                                  {entry.teacher
                                    ? entry.teacher
                                    : <span style={{ color: "#cbd5e1", fontStyle: "italic" }}>No teacher</span>
                                  }
                                </div>
                                {cellConflicts.length > 0 && (
                                  <div style={{ fontSize: 9, color: "#ef4444", fontWeight: 700, marginTop: 3, lineHeight: 1.3 }}>
                                    {cellConflicts[0]}
                                  </div>
                                )}
                              </div>
                            </>
                          ) : (
                            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", height: 56, gap: 4 }}>
                              {isARAL
                                ? <><div style={{ fontSize: 14 }}>📌</div><div style={{ fontSize: 9, color: "#c084fc", fontWeight: 600 }}>ARAL reserved</div></>
                                : isPalTgt
                                ? <><div style={{ fontSize: 14 }}></div><div style={{ fontSize: 9, color: "#3b82f6", fontWeight: 600 }}>Drop here</div></>
                                : <div style={{ fontSize: 9, color: "#d1d5db" }}>Free</div>
                              }
                            </div>
                          )}
                        </div>
                      </td>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ─── SUBJECT PALETTE ──────────────────────────────────────────────────────────

const PALETTE_COLORS = [
  "#d97706","#2563eb","#16a34a","#7c3aed","#b45309",
  "#dc2626","#db2777","#0891b2","#4f46e5","#0369a1",
  "#065f46","#92400e","#1d4ed8","#be185d","#047857",
];

function SubjectPalette({ customSubjects, onDragStart, onDropTrash, onAddCustom, onRemoveCustom, isDraggingCell, currentSecId }) {
  const [showForm, setShowForm] = useState(false);
  const [name,     setName]     = useState("");
  const [teacher,  setTeacher]  = useState("");
  const [color,    setColor]    = useState(PALETTE_COLORS[0]);
  const [trashHov, setTrashHov] = useState(false);

  const builtIn  = Object.entries(SUBJECT_COLORS).map(([subj, col]) => ({ name: subj, teacher: "", color: col, builtin: true }));
  const allCards = [...builtIn, ...customSubjects];

  // Resolve teacher for a built-in card given the current section
  const resolveTeacher = (cardName, cardTeacher) => {
    if (cardTeacher) return cardTeacher;
    const def = SECTION_SUBJECTS[currentSecId]?.find(s => s.name === cardName);
    return def?.teacher || "";
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    onAddCustom({ name: name.trim(), teacher: teacher.trim(), color, builtin: false });
    setName(""); setTeacher(""); setColor(PALETTE_COLORS[0]); setShowForm(false);
  };

  return (
    <div style={{ background: "white", borderRadius: 16, border: "1px solid #e2e8f0", boxShadow: "0 1px 6px rgba(0,0,0,.05)", overflow: "hidden" }}>

      {/* header */}
      <div style={{ padding: "12px 14px", borderBottom: "1px solid #f1f5f9", display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
        <div>
          <div style={{ fontWeight: 800, fontSize: 13, color: "#0f2744" }}>Subject Palette</div>
          <div style={{ fontSize: 11, color: "#94a3b8", marginTop: 1 }}>Drag onto any cell</div>
        </div>
        <button onClick={() => setShowForm(v => !v)} style={{
          display: "flex", alignItems: "center", gap: 4,
          background: showForm ? "#f1f5f9" : "#0f2744",
          color: showForm ? "#64748b" : "white",
          border: "none", borderRadius: 8, padding: "6px 11px",
          fontSize: 12, fontWeight: 700, cursor: "pointer", transition: "all .15s", whiteSpace: "nowrap",
        }}>
          {showForm ? "✕" : "+ New"}
        </button>
      </div>

      {/* add form — vertical layout for narrow panel */}
      {showForm && (
        <form onSubmit={handleSubmit} style={{ padding: "12px 14px", background: "#f8fafc", borderBottom: "1px solid #f1f5f9" }}>
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
              <label style={{ fontSize: 10, fontWeight: 700, color: "#64748b", textTransform: "uppercase", letterSpacing: .6 }}>Subject Name *</label>
              <input value={name} onChange={e => setName(e.target.value)} placeholder="e.g. Research" required
                style={{ padding: "7px 10px", borderRadius: 8, border: "1.5px solid #cbd5e1", fontSize: 12, outline: "none", background: "white", width: "100%", boxSizing: "border-box" }} />
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
              <label style={{ fontSize: 10, fontWeight: 700, color: "#64748b", textTransform: "uppercase", letterSpacing: .6 }}>Teacher</label>
              <input value={teacher} onChange={e => setTeacher(e.target.value)} placeholder="e.g. Santos"
                style={{ padding: "7px 10px", borderRadius: 8, border: "1.5px solid #cbd5e1", fontSize: 12, outline: "none", background: "white", width: "100%", boxSizing: "border-box" }} />
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
              <label style={{ fontSize: 10, fontWeight: 700, color: "#64748b", textTransform: "uppercase", letterSpacing: .6 }}>Color</label>
              <div style={{ display: "flex", gap: 5, flexWrap: "wrap" }}>
                {PALETTE_COLORS.map(c => (
                  <button key={c} type="button" onClick={() => setColor(c)} style={{
                    width: 20, height: 20, borderRadius: "50%", background: c, border: "none", cursor: "pointer",
                    outline: color === c ? `3px solid ${c}` : "2px solid transparent",
                    outlineOffset: 2, transform: color === c ? "scale(1.25)" : "scale(1)", transition: "all .1s",
                  }} />
                ))}
              </div>
            </div>
            <button type="submit" style={{
              background: "#0f2744", color: "white", border: "none", borderRadius: 8,
              padding: "8px", fontSize: 12, fontWeight: 700, cursor: "pointer", width: "100%",
            }}>Add Card</button>
          </div>
        </form>
      )}

      {/* cards — vertical list for right panel */}
      <div style={{ padding: "10px 12px", maxHeight: 420, overflowY: "auto" }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 5, marginBottom: isDraggingCell ? 10 : 0 }}>
          {allCards.map(card => {
            const displayTeacher = resolveTeacher(card.name, card.teacher);
            return (
              <div key={card.name} draggable onDragStart={() => onDragStart(card.name, card.teacher, card.color)}
                style={{
                  display: "flex", alignItems: "center", gap: 8,
                  padding: "7px 10px", borderRadius: 9, cursor: "grab",
                  background: `${card.color}10`, border: `1.5px solid ${card.color}30`,
                  userSelect: "none", transition: "all .12s",
                }}>
                <div style={{ width: 9, height: 9, borderRadius: "50%", background: card.color, flexShrink: 0 }} />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 12, fontWeight: 700, color: "#0f172a", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{card.name}</div>
                  {displayTeacher && (
                    <div style={{ fontSize: 10, color: "#94a3b8", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{displayTeacher}</div>
                  )}
                </div>
                {!card.builtin && (
                  <button onClick={() => onRemoveCustom(card.name)} title="Remove" style={{
                    width: 15, height: 15, borderRadius: "50%", flexShrink: 0,
                    border: "none", background: "#ef444420", color: "#ef4444",
                    fontSize: 9, fontWeight: 900, cursor: "pointer",
                    display: "flex", alignItems: "center", justifyContent: "center", padding: 0,
                  }}>{"✕"}</button>
                )}
              </div>
            );
          })}
        </div>

        {/* trash zone */}
        {isDraggingCell && (
          <div
            onDragOver={e => { e.preventDefault(); setTrashHov(true); }}
            onDragLeave={() => setTrashHov(false)}
            onDrop={() => { setTrashHov(false); onDropTrash(); }}
            style={{
              border: `2px dashed ${trashHov ? "#ef4444" : "#fca5a5"}`,
              borderRadius: 10, padding: "12px 10px",
              background: trashHov ? "#fef2f2" : "#fff8f8",
              textAlign: "center", fontSize: 12, fontWeight: 700,
              color: trashHov ? "#ef4444" : "#fca5a5",
              transition: "all .13s",
            }}>
            🗑 Drop to remove
          </div>
        )}
      </div>
    </div>
  );
}

// ─── CONFLICT SIDEBAR ─────────────────────────────────────────────────────────

function ConflictSidebar({ validation, schedule, onSwitchTab }) {
  const { errors, warnings } = validation;

  // Build teacher double-booking details
  const doubleBooks = [];
  if (schedule) {
    const seen = {}; // "teacher-day-slot" → { secId, secName, subject }
    SECTIONS.forEach(sec => {
      DAYS.forEach(day => {
        TEACHABLE.forEach(slot => {
          const entry = schedule[sec.id]?.[day]?.[slot.id];
          if (!entry?.teacher) return;
          const tk = `${entry.teacher}-${day}-${slot.id}`;
          if (seen[tk]) {
            doubleBooks.push({
              teacher: entry.teacher,
              day,
              slotLabel: slot.label,
              subject: entry.subject,
              sec1: seen[tk].secName,
              sec2: sec.name,
            });
          } else {
            seen[tk] = { secId: sec.id, secName: sec.name, subject: entry.subject };
          }
        });
      });
    });
  }

  return (
    <div style={{ background: "white", borderRadius: 16, border: "1.5px solid #fecaca", boxShadow: "0 1px 6px rgba(0,0,0,.05)", overflow: "hidden" }}>
      {/* header */}
      <div style={{ padding: "10px 14px", background: "#fef2f2", borderBottom: "1px solid #fecaca", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div style={{ fontWeight: 800, fontSize: 12, color: "#b91c1c", display: "flex", alignItems: "center", gap: 6 }}>
          <span>⚠</span>
          {errors.length} error{errors.length !== 1 ? "s" : ""}
          {warnings.length > 0 && <span style={{ color: "#92400e", marginLeft: 4 }}>· {warnings.length} warning{warnings.length !== 1 ? "s" : ""}</span>}
        </div>
        <button onClick={onSwitchTab} style={{
          background: "none", border: "1px solid #fca5a5", borderRadius: 6,
          padding: "3px 8px", fontSize: 10, fontWeight: 700, color: "#b91c1c", cursor: "pointer",
        }}>Full report →</button>
      </div>

      <div style={{ padding: "10px 12px", display: "flex", flexDirection: "column", gap: 8, maxHeight: 340, overflowY: "auto" }}>

        {/* double-booking cards */}
        {doubleBooks.map((db, i) => (
          <div key={i} style={{ background: "#fef2f2", border: "1.5px solid #fecaca", borderRadius: 10, padding: "9px 11px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 5 }}>
              <span style={{ fontSize: 13 }}>👥</span>
              <span style={{ fontWeight: 800, fontSize: 12, color: "#991b1b" }}>{db.teacher}</span>
              <span style={{ fontSize: 10, color: "#b91c1c", background: "#fee2e2", borderRadius: 4, padding: "1px 6px", fontWeight: 700 }}>double-booked</span>
            </div>
            <div style={{ fontSize: 11, color: "#7f1d1d", lineHeight: 1.6 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 4, marginBottom: 2 }}>
                <span style={{ fontSize: 9 }}>📅</span>
                <strong>{db.day}</strong>
                <span style={{ color: "#b91c1c" }}>·</span>
                <span>{db.slotLabel}</span>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 4, marginBottom: 2 }}>
                <span style={{ fontSize: 9 }}>📚</span>
                <span>Teaching <strong>{db.subject}</strong></span>
              </div>
              <div style={{ display: "flex", alignItems: "flex-start", gap: 4 }}>
                <span style={{ fontSize: 9, marginTop: 2 }}>🏫</span>
                <div style={{ display: "flex", gap: 4, flexWrap: "wrap" }}>
                  <span style={{ background: "#fecaca", borderRadius: 5, padding: "1px 7px", fontWeight: 700, fontSize: 10 }}>{db.sec1}</span>
                  <span style={{ color: "#b91c1c", fontWeight: 700 }}>and</span>
                  <span style={{ background: "#fecaca", borderRadius: 5, padding: "1px 7px", fontWeight: 700, fontSize: 10 }}>{db.sec2}</span>
                </div>
              </div>
            </div>
          </div>
        ))}

        {/* other errors (non-double-booking) */}
        {errors.filter(e => !e.startsWith("Teacher conflict:")).slice(0, 4).map((e, i) => (
          <div key={`e${i}`} style={{ background: "#fef2f2", border: "1px solid #fecaca", borderRadius: 8, padding: "7px 10px", fontSize: 11, color: "#991b1b", display: "flex", gap: 6 }}>
            <span style={{ flexShrink: 0 }}>⚠</span><span>{e}</span>
          </div>
        ))}

        {/* warnings */}
        {warnings.slice(0, 2).map((w, i) => (
          <div key={`w${i}`} style={{ background: "#fefce8", border: "1px solid #fde68a", borderRadius: 8, padding: "7px 10px", fontSize: 11, color: "#92400e", display: "flex", gap: 6 }}>
            <span style={{ flexShrink: 0 }}>⚡</span><span>{w}</span>
          </div>
        ))}

        {/* overflow hint */}
        {(errors.length + warnings.length) > 6 && (
          <button onClick={onSwitchTab} style={{
            background: "none", border: "none", color: "#64748b", fontSize: 11,
            cursor: "pointer", textAlign: "center", padding: "4px 0", fontWeight: 600,
          }}>
            +{errors.length + warnings.length - 6} more — view full report
          </button>
        )}
      </div>
    </div>
  );
}

// ─── TEACHER VIEW ─────────────────────────────────────────────────────────────

function TeacherView({ teacherSessions, activeTeacher, setActiveTeacher }) {
  return (
    <div>
      <div style={{ marginBottom: "1.25rem" }}>
        <h2 style={{ margin: 0, fontSize: 20, fontWeight: 900, color: "#0f2744", letterSpacing: -.3 }}>Teacher Load</h2>
        <p style={{ margin: "4px 0 0", fontSize: 13, color: "#64748b" }}>Click a teacher card to see their full weekly schedule</p>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(210px,1fr))", gap: 12, marginBottom: "1.5rem" }}>
        {Object.keys(TEACHER_SUBJECTS).map(teacher => {
          const sessions = teacherSessions[teacher] || [];
          const total    = sessions.length;
          const maxLoad  = 30;
          const pct      = Math.min(100, Math.round((total / maxLoad) * 100));
          const isActive = activeTeacher === teacher;
          const barColor = pct > 85 ? "#ef4444" : pct > 65 ? "#f59e0b" : "#22c55e";
          return (
            <div key={teacher} onClick={() => setActiveTeacher(isActive ? null : teacher)} style={{
              background: "white", borderRadius: 14, padding: "1.1rem 1.2rem", cursor: "pointer",
              border: isActive ? "2px solid #0f2744" : "1.5px solid #e2e8f0",
              boxShadow: isActive ? "0 4px 16px rgba(15,39,68,.15)" : "0 1px 4px rgba(0,0,0,.04)",
              transition: "all .15s",
            }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 10 }}>
                <div style={{ fontWeight: 800, fontSize: 15, color: "#0f172a" }}>{teacher}</div>
                <div style={{
                  fontSize: 12, fontWeight: 700, padding: "2px 8px", borderRadius: 20,
                  background: pct > 85 ? "#fef2f2" : pct > 65 ? "#fefce8" : "#f0fdf4",
                  color: barColor,
                }}>{total} sessions</div>
              </div>
              <div style={{ height: 6, background: "#f1f5f9", borderRadius: 4, overflow: "hidden", marginBottom: 8 }}>
                <div style={{ height: "100%", width: `${pct}%`, borderRadius: 4, background: barColor, transition: "width .3s" }} />
              </div>
              <div style={{ fontSize: 11, color: "#94a3b8", lineHeight: 1.5 }}>{TEACHER_SUBJECTS[teacher].join(" · ")}</div>
            </div>
          );
        })}
      </div>

      {activeTeacher && (() => {
        const sessions = teacherSessions[activeTeacher] || [];
        return (
          <div style={{ background: "white", borderRadius: 16, border: "1.5px solid #e2e8f0", overflow: "hidden", boxShadow: "0 1px 6px rgba(0,0,0,.05)" }}>
            <div style={{ padding: "1rem 1.4rem", borderBottom: "1px solid #f1f5f9", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <div>
                <div style={{ fontWeight: 800, fontSize: 16, color: "#0f2744" }}>{activeTeacher}</div>
                <div style={{ fontSize: 12, color: "#64748b", marginTop: 2 }}>{sessions.length} sessions this week</div>
              </div>
              <button onClick={() => setActiveTeacher(null)} style={{ background: "#f1f5f9", border: "none", borderRadius: 8, padding: "6px 12px", fontSize: 12, color: "#64748b", cursor: "pointer", fontWeight: 600 }}>
                {"✕"} Close
              </button>
            </div>
            <div style={{ overflowX: "auto" }}>
              <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 12, minWidth: 700 }}>
                <thead>
                  <tr style={{ background: "#f8fafc" }}>
                    <th style={{ padding: "10px 14px", textAlign: "left", color: "#64748b", fontWeight: 700, borderBottom: "1px solid #f1f5f9", fontSize: 11 }}>Time</th>
                    {DAYS.map(d => (
                      <th key={d} style={{ padding: "10px 10px", textAlign: "center", color: "#0f2744", fontWeight: 800, borderBottom: "1px solid #f1f5f9" }}>{d}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {TEACHABLE.map((slot, i) => (
                    <tr key={slot.id} style={{ borderBottom: i < TEACHABLE.length - 1 ? "1px solid #f8fafc" : "none" }}>
                      <td style={{ padding: "8px 14px", color: "#64748b", whiteSpace: "nowrap", fontSize: 11, fontWeight: 600 }}>
                        {slot.label}
                      </td>
                      {DAYS.map(day => {
                        const s = sessions.find(x => x.day === day && x.slot.id === slot.id);
                        const c = s ? (SUBJECT_COLORS[s.subject] || "#64748b") : null;
                        return (
                          <td key={day} style={{ padding: "5px 6px", textAlign: "center" }}>
                            {s ? (
                              <div style={{ background: `${c}14`, border: `1.5px solid ${c}35`, borderRadius: 8, padding: "6px 8px" }}>
                                <div style={{ fontWeight: 800, color: "#0f172a", fontSize: 12 }}>{s.subject}</div>
                                <div style={{ color: "#64748b", fontSize: 10, marginTop: 2 }}>Gr{s.grade} {s.section}</div>
                              </div>
                            ) : (
                              <span style={{ color: "#e2e8f0", fontSize: 13 }}></span>
                            )}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        );
      })()}
    </div>
  );
}

// ─── CONFLICTS VIEW ───────────────────────────────────────────────────────────

function ConflictsView({ validation, schedule }) {
  const [expandedSection, setExpandedSection] = useState(null);
  if (!validation) return null;
  const { errors, warnings, conflictCells } = validation;

  // Group errors by category
  const teacherConflicts = errors.filter(e => e.startsWith("Teacher conflict:"));
  const aralErrors       = errors.filter(e => e.includes("ARAL"));
  const hgErrors         = errors.filter(e => e.includes("Homeroom Guidance"));
  const countErrors      = errors.filter(e => e.includes("sessions"));
  const otherErrors      = errors.filter(e =>
    !e.startsWith("Teacher conflict:") && !e.includes("ARAL") &&
    !e.includes("Homeroom Guidance") && !e.includes("sessions")
  );

  // Build per-section conflict summary
  const sectionConflicts = SECTIONS.map(sec => {
    const cellKeys = Object.keys(conflictCells || {}).filter(k => k.startsWith(sec.id + "-"));
    const secErrors   = errors.filter(e => e.startsWith(sec.name + ":"));
    const secWarnings = warnings.filter(w => w.startsWith(sec.name + ":"));
    return { sec, cellKeys, secErrors, secWarnings };
  }).filter(x => x.cellKeys.length > 0 || x.secErrors.length > 0 || x.secWarnings.length > 0);

  // Build teacher conflict map: teacher → [{day, slot, sections}]
  const teacherDoubleBook = {};
  if (schedule) {
    const seen = {}; // "teacher-day-slot" → secName
    SECTIONS.forEach(sec => {
      DAYS.forEach(day => {
        TEACHABLE.forEach(slot => {
          const entry = schedule[sec.id]?.[day]?.[slot.id];
          if (!entry?.teacher) return;
          const tk = `${entry.teacher}-${day}-${slot.id}`;
          if (seen[tk]) {
            if (!teacherDoubleBook[entry.teacher]) teacherDoubleBook[entry.teacher] = [];
            teacherDoubleBook[entry.teacher].push({
              day, slot: slot.label, sections: [seen[tk], sec.name], subject: entry.subject,
            });
          } else {
            seen[tk] = sec.name;
          }
        });
      });
    });
  }

  const hasIssues = errors.length > 0 || warnings.length > 0;

  return (
    <div>
      <div style={{ marginBottom: "1.25rem" }}>
        <h2 style={{ margin: 0, fontSize: 20, fontWeight: 900, color: "#0f2744", letterSpacing: -.3 }}>Validation Report</h2>
        <p style={{ margin: "4px 0 0", fontSize: 13, color: "#64748b" }}>All scheduling rules checked against the current timetable</p>
      </div>

      {/* ── summary row ── */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 10, marginBottom: "1.5rem" }}>
        {[
          { value: errors.length,   label: "Hard Errors",    icon: "⚠",  ok: !errors.length,   bg: errors.length   ? "#fef2f2" : "#f0fdf4", col: errors.length   ? "#b91c1c" : "#15803d", brd: errors.length   ? "#fecaca" : "#bbf7d0" },
          { value: warnings.length, label: "Warnings",       icon: "⚡", ok: !warnings.length, bg: warnings.length ? "#fefce8" : "#f0fdf4", col: warnings.length ? "#92400e" : "#15803d", brd: warnings.length ? "#fde68a" : "#bbf7d0" },
          { value: teacherConflicts.length, label: "Teacher Conflicts", icon: "👥", ok: !teacherConflicts.length, bg: teacherConflicts.length ? "#fef2f2" : "#f0fdf4", col: teacherConflicts.length ? "#b91c1c" : "#15803d", brd: teacherConflicts.length ? "#fecaca" : "#bbf7d0" },
          { value: sectionConflicts.length, label: "Sections Affected", icon: "📋", ok: !sectionConflicts.length, bg: sectionConflicts.length ? "#fff7ed" : "#f0fdf4", col: sectionConflicts.length ? "#c2410c" : "#15803d", brd: sectionConflicts.length ? "#fed7aa" : "#bbf7d0" },
        ].map(({ value, label, icon, ok, bg, col, brd }) => (
          <div key={label} style={{ background: bg, borderRadius: 14, padding: "1rem 1.2rem", border: `1.5px solid ${brd}` }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <div style={{ fontSize: 24, fontWeight: 900, color: col }}>{value}</div>
              <div>
                <div style={{ fontSize: 11, fontWeight: 800, color: col, textTransform: "uppercase", letterSpacing: .5 }}>{label}</div>
                <div style={{ fontSize: 10, color: col, opacity: .7 }}>{ok ? "All clear" : `${value} found`}</div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* ── teacher double-booking panel ── */}
      {Object.keys(teacherDoubleBook).length > 0 && (
        <div style={{ marginBottom: "1.25rem" }}>
          <div style={{ fontSize: 12, fontWeight: 800, color: "#b91c1c", marginBottom: 8, textTransform: "uppercase", letterSpacing: .8, display: "flex", alignItems: "center", gap: 6 }}>
            <span>👥</span> Teacher Double-Bookings
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {Object.entries(teacherDoubleBook).map(([teacher, conflicts]) => (
              <div key={teacher} style={{ background: "#fef2f2", border: "1.5px solid #fecaca", borderRadius: 12, padding: "14px 16px" }}>
                {/* teacher name + badge */}
                <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 10 }}>
                  <div style={{ width: 32, height: 32, borderRadius: "50%", background: "#fee2e2", border: "2px solid #fca5a5", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14, flexShrink: 0 }}>👤</div>
                  <div>
                    <div style={{ fontWeight: 900, fontSize: 15, color: "#991b1b" }}>{teacher}</div>
                    <div style={{ fontSize: 11, color: "#b91c1c", fontWeight: 600 }}>
                      {conflicts.length} double-booking{conflicts.length !== 1 ? "s" : ""} detected
                    </div>
                  </div>
                  <span style={{ marginLeft: "auto", background: "#ef4444", color: "white", borderRadius: 20, padding: "3px 10px", fontSize: 11, fontWeight: 800 }}>
                    CONFLICT
                  </span>
                </div>

                {/* each conflict instance */}
                <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                  {conflicts.map((c, i) => (
                    <div key={i} style={{ background: "white", border: "1px solid #fecaca", borderRadius: 10, padding: "10px 14px" }}>
                      {/* what / when */}
                      <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 8 }}>
                        <span style={{ display: "flex", alignItems: "center", gap: 4, background: "#fef2f2", border: "1px solid #fecaca", borderRadius: 6, padding: "3px 10px", fontSize: 12, fontWeight: 700, color: "#b91c1c" }}>
                          📅 {c.day}
                        </span>
                        <span style={{ display: "flex", alignItems: "center", gap: 4, background: "#fef2f2", border: "1px solid #fecaca", borderRadius: 6, padding: "3px 10px", fontSize: 12, fontWeight: 700, color: "#b91c1c" }}>
                          🕐 {c.slot}
                        </span>
                        <span style={{ display: "flex", alignItems: "center", gap: 4, background: `${SUBJECT_COLORS[c.subject] || "#64748b"}15`, border: `1px solid ${SUBJECT_COLORS[c.subject] || "#64748b"}40`, borderRadius: 6, padding: "3px 10px", fontSize: 12, fontWeight: 700, color: SUBJECT_COLORS[c.subject] || "#64748b" }}>
                          📚 {c.subject}
                        </span>
                      </div>
                      {/* which sections */}
                      <div style={{ fontSize: 12, color: "#7f1d1d", marginBottom: 6, fontWeight: 600 }}>
                        Scheduled simultaneously in:
                      </div>
                      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                        <div style={{ background: "#fee2e2", border: "1.5px solid #fca5a5", borderRadius: 8, padding: "6px 14px", textAlign: "center" }}>
                          <div style={{ fontSize: 13, fontWeight: 800, color: "#991b1b" }}>{c.sections[0]}</div>
                          <div style={{ fontSize: 10, color: "#b91c1c" }}>Section</div>
                        </div>
                        <div style={{ fontSize: 18, color: "#ef4444", fontWeight: 900 }}>⟷</div>
                        <div style={{ background: "#fee2e2", border: "1.5px solid #fca5a5", borderRadius: 8, padding: "6px 14px", textAlign: "center" }}>
                          <div style={{ fontSize: 13, fontWeight: 800, color: "#991b1b" }}>{c.sections[1]}</div>
                          <div style={{ fontSize: 10, color: "#b91c1c" }}>Section</div>
                        </div>
                        <div style={{ flex: 1, fontSize: 11, color: "#b91c1c", lineHeight: 1.5 }}>
                          <strong>{teacher}</strong> cannot teach both sections at the same time.
                          Move one of these sessions to a different slot.
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── per-section conflict breakdown ── */}
      {sectionConflicts.length > 0 && (
        <div style={{ marginBottom: "1.25rem" }}>
          <div style={{ fontSize: 12, fontWeight: 800, color: "#92400e", marginBottom: 8, textTransform: "uppercase", letterSpacing: .8, display: "flex", alignItems: "center", gap: 6 }}>
            <span>📋</span> Issues by Section
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {sectionConflicts.map(({ sec, cellKeys, secErrors, secWarnings }) => {
              const isOpen = expandedSection === sec.id;
              return (
                <div key={sec.id} style={{ background: "white", border: "1.5px solid #e2e8f0", borderRadius: 12, overflow: "hidden" }}>
                  <button
                    onClick={() => setExpandedSection(isOpen ? null : sec.id)}
                    style={{ width: "100%", background: "none", border: "none", cursor: "pointer", padding: "12px 16px", display: "flex", alignItems: "center", justifyContent: "space-between", textAlign: "left" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                      <div style={{ fontWeight: 800, fontSize: 14, color: "#0f2744" }}>Grade {sec.grade} – {sec.name}</div>
                      <span style={{ fontSize: 11, color: "#64748b" }}>Adviser: {sec.adviser}</span>
                    </div>
                    <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
                      {secErrors.length > 0 && (
                        <span style={{ background: "#fef2f2", color: "#b91c1c", border: "1px solid #fecaca", borderRadius: 20, padding: "2px 10px", fontSize: 11, fontWeight: 700 }}>
                          ⚠ {secErrors.length} error{secErrors.length !== 1 ? "s" : ""}
                        </span>
                      )}
                      {secWarnings.length > 0 && (
                        <span style={{ background: "#fefce8", color: "#92400e", border: "1px solid #fde68a", borderRadius: 20, padding: "2px 10px", fontSize: 11, fontWeight: 700 }}>
                          ⚡ {secWarnings.length} warning{secWarnings.length !== 1 ? "s" : ""}
                        </span>
                      )}
                      <span style={{ color: "#94a3b8", fontSize: 14 }}>{isOpen ? "▲" : "▼"}</span>
                    </div>
                  </button>
                  {isOpen && (
                    <div style={{ borderTop: "1px solid #f1f5f9", padding: "12px 16px", background: "#fafafa" }}>
                      {/* mini conflict grid */}
                      {cellKeys.length > 0 && (
                        <div style={{ marginBottom: 10 }}>
                          <div style={{ fontSize: 11, fontWeight: 700, color: "#64748b", marginBottom: 6, textTransform: "uppercase", letterSpacing: .5 }}>Conflicting Cells</div>
                          <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                            {cellKeys.map(key => {
                              const [, day, slotId] = key.split("-");
                              const slot = TIME_SLOTS.find(s => s.id === slotId);
                              const reasons = conflictCells[key];
                              return (
                                <div key={key} title={reasons.join("\n")} style={{
                                  background: "#fef2f2", border: "1.5px solid #fca5a5", borderRadius: 8,
                                  padding: "4px 10px", fontSize: 11, color: "#991b1b", fontWeight: 600,
                                  cursor: "help",
                                }}>
                                  <span style={{ fontWeight: 800 }}>{day.slice(0,3)}</span> {slot?.label}
                                  <span style={{ marginLeft: 4, background: "#ef4444", color: "white", borderRadius: "50%", width: 14, height: 14, display: "inline-flex", alignItems: "center", justifyContent: "center", fontSize: 8, fontWeight: 900 }}>!</span>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      )}
                      {/* error list */}
                      {[...secErrors, ...secWarnings].map((msg, i) => {
                        const isErr = secErrors.includes(msg);
                        return (
                          <div key={i} style={{
                            background: isErr ? "#fef2f2" : "#fefce8",
                            border: `1px solid ${isErr ? "#fecaca" : "#fde68a"}`,
                            borderRadius: 8, padding: "8px 12px", fontSize: 12,
                            color: isErr ? "#991b1b" : "#92400e",
                            display: "flex", gap: 8, alignItems: "flex-start", marginBottom: 4,
                          }}>
                            <span style={{ flexShrink: 0 }}>{isErr ? "⚠" : "⚡"}</span>
                            {msg.replace(`${sec.name}: `, "")}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ── categorized error lists ── */}
      {[
        { title: "Session Count Errors", items: countErrors, icon: "🔢", errColor: "#b91c1c", bg: "#fef2f2", brd: "#fecaca" },
        { title: "ARAL Placement Errors", items: aralErrors, icon: "📌", errColor: "#7c3aed", bg: "#faf5ff", brd: "#ddd6fe" },
        { title: "Homeroom Guidance Errors", items: hgErrors, icon: "📖", errColor: "#0369a1", bg: "#eff6ff", brd: "#bfdbfe" },
        { title: "Other Errors", items: otherErrors, icon: "⚠", errColor: "#b91c1c", bg: "#fef2f2", brd: "#fecaca" },
        { title: "Warnings", items: warnings, icon: "⚡", errColor: "#92400e", bg: "#fefce8", brd: "#fde68a" },
      ].filter(g => g.items.length > 0).map(({ title, items, icon, errColor, bg, brd }) => (
        <div key={title} style={{ marginBottom: "1.25rem" }}>
          <div style={{ fontSize: 12, fontWeight: 800, color: errColor, marginBottom: 8, textTransform: "uppercase", letterSpacing: .8, display: "flex", alignItems: "center", gap: 6 }}>
            <span>{icon}</span> {title}
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
            {items.map((msg, i) => (
              <div key={i} style={{ background: bg, border: `1px solid ${brd}`, borderRadius: 10, padding: "10px 14px", fontSize: 13, color: errColor, display: "flex", gap: 10, alignItems: "flex-start" }}>
                <span style={{ flexShrink: 0, marginTop: 1 }}>{icon}</span>{msg}
              </div>
            ))}
          </div>
        </div>
      ))}

      {/* ── all clear ── */}
      {!hasIssues && (
        <div style={{ textAlign: "center", padding: "3.5rem 2rem", background: "white", borderRadius: 16, border: "1.5px solid #bbf7d0" }}>
          <div style={{ fontSize: 52, marginBottom: 12 }}>{"✅"}</div>
          <div style={{ fontWeight: 900, fontSize: 18, color: "#15803d", marginBottom: 6 }}>Perfect schedule</div>
          <div style={{ fontSize: 13, color: "#64748b" }}>No errors or warnings — all rules satisfied</div>
        </div>
      )}

      {/* ── rules reference ── */}
      <div style={{ background: "white", borderRadius: 16, padding: "1.2rem 1.4rem", border: "1.5px solid #e2e8f0", marginTop: "1.5rem" }}>
        <div style={{ fontWeight: 800, fontSize: 13, color: "#0f2744", marginBottom: 12, textTransform: "uppercase", letterSpacing: .8 }}>Rules Reference</div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
          {[
            ["Hard", "No teacher double-booking across sections"],
            ["Hard", "ARAL Program: Thursday & Friday, 3 PM only"],
            ["Hard", "Homeroom Guidance: any day, taught by adviser"],
            ["Hard", "ARAL and HG taught by section adviser"],
            ["Hard", "Adviser is first teacher every day (7:50–8:50)"],
            ["Hard", "Regular subjects: exactly 4 sessions/week"],
            ["Hard", "Homeroom Guidance: exactly 1 session/week"],
            ["Hard", "ARAL Program: exactly 2 sessions/week"],
            ["Soft", "No free slots (except Recess & Lunch)"],
          ].map(([type, desc], i) => (
            <div key={i} style={{ display: "flex", gap: 8, alignItems: "flex-start" }}>
              <span style={{
                fontSize: 10, fontWeight: 800, padding: "2px 7px", borderRadius: 5, flexShrink: 0,
                textTransform: "uppercase", letterSpacing: .5,
                color:      type === "Hard" ? "#b91c1c" : "#92400e",
                background: type === "Hard" ? "#fef2f2" : "#fefce8",
              }}>{type}</span>
              <span style={{ fontSize: 12, color: "#475569", lineHeight: 1.5 }}>{desc}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ─── HELPERS ──────────────────────────────────────────────────────────────────

function StatusBadge({ icon, label, bg, color }) {
  return (
    <span style={{
      background: bg, color, padding: "5px 11px", borderRadius: 8,
      fontSize: 12, fontWeight: 700, display: "inline-flex", alignItems: "center", gap: 5,
    }}>
      {icon} {label}
    </span>
  );
}

function Chip({ bg, color, children }) {
  return (
    <span style={{ background: bg, color, padding: "4px 10px", borderRadius: 6, fontSize: 12, fontWeight: 700 }}>
      {children}
    </span>
  );
}
