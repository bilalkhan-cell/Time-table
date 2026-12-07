/* ---------- Settings ---------- */
const EXAM_START = { month: 12, day: 8 };   // 8 Dec
const EXAM_END   = { month: 12, day: 17 };  // 17 Dec
const EXAM_ON_WEEKENDS = false; // false = Saturday/Sunday always show Holiday edition

/* Each row: [start time (24h, used for highlighting), label shown, activity] */
const EDITIONS = {
  exam: {
    name: "Exam edition",
    rules: ["No porn", "No reels"],
    rows: [
      ["06:00","6:00–7:00 AM","Study – difficult topics"],
      ["07:00","7:00–7:30 AM","Breakfast"],
      ["07:30","7:30–8:15 AM","Revision and memorisation"],
      ["08:15","8:15–9:00 AM","Bath, get ready, pack bag"],
      ["09:00","9:00–9:45 AM","Travel / light revision"],
      ["10:00","10:00 AM","Exam begins (according to schedule)"],
      ["13:00","After exam","Lunch and rest"],
      ["14:00","2:00–3:00 PM","Rest / nap, depending on exam schedule"],
      ["15:00","3:00–4:00 PM","Next subject preparation"],
      ["16:00","4:00–4:30 PM","Break, snacks, cats"],
      ["16:30","4:30–6:00 PM","Focused study"],
      ["18:00","6:00–6:30 PM","Prayer and refresh"],
      ["18:30","6:30–7:30 PM","Revision and questions"],
      ["19:30","7:30–8:00 PM","Dinner"],
      ["20:00","8:00–8:45 PM","Light revision, prepare school bag"],
      ["20:45","8:45–9:15 PM","Relax, get ready for bed"],
      ["21:15","9:15 PM","Sleep"]
    ]
  },
  holiday: {
    name: "Holiday edition",
    rules: ["No porn"],
    rows: [
      ["06:00","6:00 AM","Wake up, make your bed"],
      ["06:10","6:10 AM","Freshen up"],
      ["06:20","6:20 AM","Morning prayer"],
      ["06:40","6:40 AM","Walk / light exercise"],
      ["07:15","7:15 AM","Bath and get ready"],
      ["07:45","7:45 AM","Breakfast"],
      ["08:15","8:15 AM","Study – Maths"],
      ["09:15","9:15 AM","Study – Science"],
      ["10:15","10:15 AM","Break"],
      ["10:30","10:30 AM","English / other subjects"],
      ["11:30","11:30 AM","Revise what you learned"],
      ["12:00","12:00 PM","Help at home"],
      ["12:30","12:30 PM","Lunch"],
      ["13:00","1:00 PM","Rest"],
      ["13:30","1:30 PM","Coding / web development"],
      ["14:30","2:30 PM","Learn something new"],
      ["15:15","3:15 PM","Snack break"],
      ["15:30","3:30 PM","Spend time with Helen & Janna"],
      ["16:00","4:00 PM","Outdoor activity / cycling"],
      ["17:00","5:00 PM","Freshen up"],
      ["17:15","5:15 PM","Prayer / quiet time"],
      ["17:30","5:30 PM","Hobby / piano"],
      ["18:15","6:15 PM","Help with cats and home"],
      ["19:00","7:00 PM","Revision / reading"],
      ["20:00","8:00 PM","Dinner"],
      ["20:30","8:30 PM","Family time"],
      ["21:00","9:00 PM","Prepare for tomorrow"],
      ["21:15","9:15 PM","No-phone time"],
      ["21:30","9:30 PM","Relax and sleep preparation"],
      ["22:00","10:00 PM","Sleep"]
    ]
  },
  normal: {
    name: "Normal edition",
    rules: ["No porn"],
    rows: [
      ["05:30","5:30 AM","Wake up"],
      ["05:40","5:40 AM","Fajr prayer"],
      ["06:00","6:00 AM","Exercise / stretching"],
      ["06:25","6:25 AM","Bath and get ready"],
      ["06:50","6:50 AM","Breakfast"],
      ["07:10","7:10 AM","Study / homework"],
      ["07:50","7:50 AM","Pack bag and prepare"],
      ["08:10","8:10 AM","Leave for school"],
      ["08:30","8:30 AM – 5 PM","School"],
      ["17:00","5:00 PM","Return from school"],
      ["17:15","5:15 PM","Drop Umar at tuition"],
      ["17:30","5:30 PM","Asr prayer (adjust to adhan)"],
      ["17:40","5:40 PM","Snack and relax"],
      ["18:00","6:00 PM","Homework / revision"],
      ["18:50","6:50 PM","Pick up Umar"],
      ["19:10","7:10 PM","Maghrib prayer (according to adhan)"],
      ["19:25","7:25 PM","Time with Helen & Janna"],
      ["19:45","7:45 PM","Dinner"],
      ["20:15","8:15 PM","Isha prayer (according to adhan)"],
      ["20:30","8:30 PM","Study / revision"],
      ["21:00","9:00 PM","Coding / personal projects"],
      ["21:25","9:25 PM","Prepare school bag and uniform"],
      ["21:40","9:40 PM","No-phone time"],
      ["22:00","10:00 PM","Sleep"]
    ]
  }
};

/* ---------- Helpers ---------- */
const $ = id => document.getElementById(id);
const toMin = t => { const [h, m] = t.split(":").map(Number); return h * 60 + m; };
const fmt12 = min => {
  const h = Math.floor(min / 60), m = min % 60;
  return ((h + 11) % 12 + 1) + ":" + String(m).padStart(2, "0") + (h < 12 ? " AM" : " PM");
};
const dayKey = d => d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate();
const store = {
  get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} },
  del(k) { try { localStorage.removeItem(k); } catch (e) {} }
};

function inExamRange(d) {
  const v = (d.getMonth() + 1) * 100 + d.getDate();
  return v >= EXAM_START.month * 100 + EXAM_START.day && v <= EXAM_END.month * 100 + EXAM_END.day;
}
function defaultEdition(d) {
  const weekend = d.getDay() === 0 || d.getDay() === 6;
  if (weekend && !(EXAM_ON_WEEKENDS && inExamRange(d))) return "holiday";
  if (inExamRange(d)) return "exam";
  return "normal";
}

/* ---------- State ---------- */
let edition = null;   // currently shown
let manual = false;   // picked by tapping a tab

function pickEdition() {
  const now = new Date();
  const auto = defaultEdition(now);
  const saved = store.get("tt-pick");            // "yyyy-m-d|edition"
  if (saved && saved.split("|")[0] === dayKey(now) && EDITIONS[saved.split("|")[1]]) {
    manual = true;
    return saved.split("|")[1];
  }
  manual = false;
  return auto;
}

/* ---------- Render ---------- */
function renderStatic() {
  const now = new Date();
  const ed = EDITIONS[edition];
  $("today").textContent = now.toLocaleDateString(undefined, { weekday: "long", day: "numeric", month: "long" });
  $("title").textContent = ed.name;
  document.title = ed.name + " – My Timetable";

  const auto = defaultEdition(now);
  $("auto-note").textContent = manual && auto !== edition
    ? "You chose this edition. Today's default is " + EDITIONS[auto].name.toLowerCase() + "."
    : "Today's default edition.";

  document.querySelectorAll(".tabs button").forEach(b =>
    b.setAttribute("aria-selected", b.dataset.ed === edition));

  // Rules with a daily "I kept it" tick
  const rules = $("rules");
  rules.innerHTML = "";
  ed.rules.forEach((text, i) => {
    const key = "tt-rule-" + dayKey(now) + "-" + text;
    const row = document.createElement("div");
    row.className = "rule";
    const cb = document.createElement("input");
    cb.type = "checkbox"; cb.id = "rule" + i;
    cb.checked = store.get(key) === "1";
    row.classList.toggle("kept", cb.checked);
    cb.addEventListener("change", () => {
      cb.checked ? store.set(key, "1") : store.del(key);
      row.classList.toggle("kept", cb.checked);
    });
    const lab = document.createElement("label");
    lab.htmlFor = cb.id;
    lab.textContent = text + " – tick when you keep it today";
    row.append(cb, lab);
    rules.appendChild(row);
  });

  const list = $("list");
  list.innerHTML = "";
  ed.rows.forEach(r => {
    const li = document.createElement("li");
    const t = document.createElement("span"); t.className = "time"; t.textContent = r[1];
    const a = document.createElement("span"); a.textContent = r[2];
    li.append(t, a);
    list.appendChild(li);
  });
  renderLive();
}

function renderLive() {
  const ed = EDITIONS[edition];
  const now = new Date();
  const nowMin = now.getHours() * 60 + now.getMinutes();
  const starts = ed.rows.map(r => toMin(r[0]));
  let cur = -1;
  starts.forEach((s, i) => { if (s <= nowMin) cur = i; });

  const items = $("list").children;
  [...items].forEach((li, i) => {
    li.classList.toggle("current", i === cur);
    li.classList.toggle("past", i < cur);
  });

  const box = $("now");
  const next = cur + 1 < ed.rows.length ? cur + 1 : -1;
  if (cur === -1) {
    box.innerHTML = "<small>Next up</small><strong></strong>";
    box.querySelector("strong").textContent = ed.rows[0][2] + " at " + fmt12(starts[0]);
  } else {
    const wrap = document.createElement("div");
    const small = document.createElement("small");
    const strong = document.createElement("strong");
    strong.textContent = ed.rows[cur][2];
    if (next === -1) {
      small.textContent = "Now – last item of the day";
    } else {
      const left = starts[next] - nowMin;
      const h = Math.floor(left / 60), m = left % 60;
      small.textContent = "Now – next: " + ed.rows[next][2] + " in " + (h ? h + " h " : "") + m + " min";
    }
    wrap.append(small, strong);
    box.replaceChildren(wrap);
  }
  if (items[cur] && !renderLive.scrolled) {
    renderLive.scrolled = true;
    items[cur].scrollIntoView({ block: "center", behavior: "smooth" });
  }
}

/* ---------- Events ---------- */
document.querySelectorAll(".tabs button").forEach(b =>
  b.addEventListener("click", () => {
    edition = b.dataset.ed;
    const now = new Date();
    if (edition === defaultEdition(now)) { store.del("tt-pick"); manual = false; }
    else { store.set("tt-pick", dayKey(now) + "|" + edition); manual = true; }
    renderLive.scrolled = false;
    renderStatic();
  }));

edition = pickEdition();
renderStatic();
setInterval(renderLive, 30000);
