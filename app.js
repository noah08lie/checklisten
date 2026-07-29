// ---------- Offline / PWA ----------

if ("serviceWorker" in navigator) {
  navigator.serviceWorker.register("service-worker.js");
}

function generateId() {
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === "x" ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

// ---------- Schemas ----------

const AUFGABEN_REFERENZ = `Beobachtungs- & Zählaufgaben
- Zähle die Fenster, Stufen, Gebäude...
- Finde die Jahreszahl am Gebäude
- Suche das versteckte Detail (Muster, Tier, Symbol...)
- Welches Symbol/Bild gehört zu diesem Ort? (A, B oder C)

Wahr-oder-Falsch-Fragen
- Dieser Ort war früher ein Bergwerk - wahr oder falsch?
- Hier gab es nie Wasser - wahr oder falsch?
- Finden hier heute noch Veranstaltungen statt - wahr oder falsch?
- Dieses Gebäude wurde nach einem berühmten Architekten benannt - wahr oder falsch?

Naturkundliches Wissen
- Welche Baumart siehst du hier am häufigsten? (A, B oder C)
- (Bei Gewässer) Was lebt typischerweise in diesem Gewässer? (A, B oder C)

Zahlen-/Maßfragen
- Wie hoch ist dieser Turm ungefähr? A) 10m B) 30m C) 50m
- Wie alt ist diese Brücke? A) unter 50 Jahre B) 50-100 Jahre C) über 100 Jahre

Werk-Erkennung
- Was stellt diese Skulptur dar? (A, B oder C)
- Welches Material wurde für dieses Kunstwerk verwendet? (A, B oder C)

Foto-/Nachstell-Aufgaben (wenn kreative/offene Aufgaben möglich sind)
- Mach ein Foto von...
- Stell die Statue/Figur nach

Sinnesaufgaben
- Was hörst/riechst/fühlst du hier? (z. B. bei Wasser, Wald, altem Stein)
- Fühle den Unterschied zwischen zwei Materialien (Stein vs. Metall)`;

const SCHEMAS = {
  station: {
    label: "Stationsbegehung",
    titleField: "ort",
    header: [
      { key: "ort", label: "Ort/Station", type: "text" },
      { key: "datum", label: "Datum", type: "date" },
    ],
    sections: [
      {
        title: "1. Barrierefreiheit",
        fields: [
          {
            key: "untergrund", label: "Untergrund", type: "checkbox",
            options: ["Asphalt", "Schotter", "Wiese", "Kopfsteinpflaster", { label: "Sonstiges", note: true }],
          },
          {
            key: "steigung", label: "Steigung / Rampe", type: "checkbox",
            options: ["Keine Steigung", "Leichte Steigung", "Starke Steigung", "Rampe vorhanden"],
          },
          {
            key: "breite", label: "Breite / Engstellen", type: "checkbox",
            options: ["Ausreichend breit", { label: "Engstellen vorhanden (z. B. Poller, Treppen)", note: true }],
          },
          {
            key: "eignung_mobil", label: "Eignung für Rollstuhl/Kinderwagen", type: "checkbox",
            options: ["Rollstuhl/Kinderwagen geeignet", "Eingeschränkt geeignet", "Nicht geeignet"],
          },
          {
            key: "naesse", label: "Bei Nässe", type: "checkbox",
            options: ["Bei Nässe unproblematisch", "Bei Nässe rutschig"],
          },
          { key: "barrierefreiheit_notizen", label: "Notizen", type: "textarea" },
        ],
      },
      {
        title: "2. Storytelling-Potenzial",
        fields: [
          {
            key: "themen", label: "Themenzuordnung (Mehrfachauswahl möglich)", type: "checkbox",
            options: ["Industriekultur", "Natur", "Kunst & Kultur"],
          },
          { key: "themen_begruendung", label: "Warum passt das Thema? Was ist vor Ort sichtbar/erlebbar?", type: "textarea" },
          { key: "infotafeln", label: "Vorhandene Infotafeln vor Ort", type: "checkbox", options: ["Ja", "Nein"] },
          {
            key: "wirkung_kinder", label: "Wirkung auf Kinder", type: "checkbox",
            options: ["Spannend", "Witzig", "Beeindruckend", "Gruselig", "Eher unauffällig", "Langweilig"],
          },
        ],
      },
      {
        title: "3. Praktische Infos",
        fields: [
          { key: "oepnv", label: "ÖPNV-Haltestelle/Entfernung", type: "text" },
          {
            key: "parkmoeglichkeiten", label: "Parkmöglichkeiten", type: "checkbox",
            options: ["Vorhanden, kostenlos", "Vorhanden, kostenpflichtig", "Keine"],
          },
          { key: "anzahl_parkplaetze", label: "Anzahl Parkplätze (falls bekannt)", type: "text" },
          {
            key: "toiletten", label: "Toiletten in der Nähe", type: "checkbox",
            options: [{ label: "Ja", note: true, noteLabel: "Entfernung" }, "Nein"],
          },
          {
            key: "cafe_kiosk", label: "Café/Kiosk in der Nähe", type: "checkbox",
            options: [{ label: "Ja", note: true, noteLabel: "was" }, "Nein"],
          },
          { key: "sitzmoeglichkeiten", label: "Sitzmöglichkeiten/Schatten vorhanden", type: "checkbox", options: ["Ja", "Nein"] },
          {
            key: "empfang", label: "Mobilfunk-/WLAN-Empfang (wichtig für mögliche GPS-Funktion)", type: "checkbox",
            options: ["Gut", "Eingeschränkt", "Kein Empfang"],
          },
        ],
      },
      {
        title: "4. Gesamteinschätzung",
        fields: [
          {
            key: "eignung_station", label: "Eignung als Station", type: "checkbox",
            options: ["Sehr geeignet", "Geeignet", "Eher ungeeignet", "Nicht geeignet"],
          },
          { key: "gesamt_notiz", label: "Zusammenfassende Notiz", type: "textarea" },
        ],
      },
      {
        title: "5. Erste Aufgabenideen",
        reference: AUFGABEN_REFERENZ,
        fields: [
          {
            key: "aufgaben_kategorien", label: "Passende Kategorien", type: "checkbox",
            options: [
              "Beobachtungs- & Zählaufgaben", "Wahr-oder-Falsch-Fragen", "Naturkundliches Wissen",
              "Zahlen-/Maßfragen", "Werk-Erkennung", "Foto-/Nachstellaufgaben", "Sinnesaufgaben",
            ],
          },
          { key: "aufgaben_stichworte", label: "Stichworte / erste Ideen (noch keine ausgearbeiteten Aufgaben)", type: "textarea" },
        ],
      },
    ],
  },

  route: {
    label: "Routenbewertung",
    titleField: "routenname",
    header: [
      { key: "routenname", label: "Routenname", type: "text" },
      { key: "datum", label: "Datum", type: "date" },
    ],
    sections: [
      {
        title: "Enthaltene Stationen (Reihenfolge)",
        fields: [{ key: "stationen", label: "Stationen", type: "stationlist" }],
      },
      {
        title: "1. Länge & Dauer",
        fields: [
          { key: "laenge_km", label: "Gesamtlänge (km, Zielrahmen 3-6 km)", type: "text" },
          { key: "gehzeit_ohne_aufgaben", label: "Geschätzte Gehzeit ohne Aufgaben (Min.)", type: "text" },
          { key: "gesamtdauer_mit_aufgaben", label: "Geschätzte Gesamtdauer mit Aufgaben (Min./Std.)", type: "text" },
          {
            key: "laenge_einordnung", label: "Einordnung", type: "checkbox",
            options: ["Passt zu einem kurzen Ausflug (< 1 Std.)", "Passt zu einem halben Tag", "Eher zu lang"],
          },
        ],
      },
      {
        title: "2. Streckenkomplexität",
        fields: [
          {
            key: "uebersichtlichkeit", label: "Übersichtlichkeit", type: "checkbox",
            options: ["Durchgängig einfach zu finden (klarer Weg)", "Teilweise unübersichtlich", "Komplex (viele Abzweigungen)"],
          },
          { key: "strassenueberquerungen", label: "Straßenüberquerungen nötig", type: "checkbox", options: ["Keine", "1-2", "3+"] },
          { key: "hoehenunterschiede_route", label: "Höhenunterschiede", type: "checkbox", options: ["Flach", "Leicht hügelig", "Deutliche Anstiege"] },
          {
            key: "stationsabstand", label: "Abstand zwischen Stationen durchgängig 200 m - 1 km eingehalten", type: "checkbox",
            options: ["Ja", { label: "Nein", note: true, noteLabel: "wo nicht" }],
          },
        ],
      },
      {
        title: "3. Schwierigkeitsgrad der Route (körperlich)",
        fields: [
          { key: "gesamtschwierigkeit", label: "Gesamtschwierigkeit", type: "checkbox", options: ["Leicht", "Mittel", "Schwer"] },
          { key: "hoehenunterschiede_schwierigkeit", label: "Höhenunterschiede", type: "checkbox", options: ["Flach", "Leicht hügelig", "Deutliche Anstiege"] },
          { key: "koerperliche_anstrengung", label: "Körperliche Anstrengung", type: "checkbox", options: ["Gering", "Mittel", "Hoch"] },
          { key: "ausdauer", label: "Ausdauer nötig ohne Pause", type: "checkbox", options: ["Unter 30 Min.", "30-60 Min.", "Über 60 Min."] },
          {
            key: "kinder_begleitung", label: "Für Kinder", type: "checkbox",
            options: ["Für Kinder allein zumutbar", "Nur in Begleitung Erwachsener empfehlenswert"],
          },
          { key: "schwierigkeit_begruendung", label: "Begründung/Auffälligkeiten", type: "textarea" },
        ],
      },
      {
        title: "4. Barrierefreiheit der Gesamtroute",
        fields: [
          {
            key: "barrierefreiheit_route", label: "Barrierefreiheit", type: "checkbox",
            options: ["Komplett rollstuhl-/kinderwagentauglich", "Größtenteils, mit Einschränkungen", "Nicht durchgängig geeignet"],
          },
          { key: "kritische_abschnitte", label: "Kritische Abschnitte (falls vorhanden)", type: "text" },
        ],
      },
      {
        title: "5. Themen-Mix",
        fields: [
          {
            key: "themenmix", label: "Themen-Mix", type: "checkbox",
            options: [{ label: "Nur ein Thema", note: true, noteLabel: "welches" }, "Zwei Themen kombiniert", "Alle drei Themen vertreten"],
          },
          {
            key: "themenmix_stimmig", label: "Wirkt der Themen-Mix stimmig/wie eine zusammenhängende Geschichte?", type: "checkbox",
            options: ["Ja", "Eher zusammengewürfelt"],
          },
        ],
      },
      {
        title: "6. Aufgaben-Mix",
        fields: [
          {
            key: "aufgabenvielfalt", label: "Aufgabenvielfalt", type: "checkbox",
            options: ["Ausreichend Aufgabenvielfalt (nicht immer der gleiche Typ)", "Zu ähnlich/eintönig"],
          },
          {
            key: "schwierigkeit_zielgruppe", label: "Schwierigkeit passend für Zielaltersgruppe?", type: "checkbox",
            options: ["Ja", "Zu leicht", "Zu schwer"],
          },
        ],
      },
      {
        title: "7. Praktische Rahmenbedingungen",
        fields: [
          { key: "start_ziel_oepnv", label: "Start/Ziel", type: "checkbox", options: ["Start/Ziel gut mit ÖPNV erreichbar"] },
          { key: "parkmoeglichkeiten_start", label: "Parkmöglichkeiten", type: "checkbox", options: ["Parkmöglichkeiten am Start vorhanden"] },
          {
            key: "pausenmoeglichkeit", label: "Pausenmöglichkeit entlang der Route", type: "checkbox",
            options: ["Mindestens eine Pausenmöglichkeit (Toilette/Café)", "Keine vorhanden"],
          },
          {
            key: "wetterfestigkeit", label: "Wetterfestigkeit", type: "checkbox",
            options: ["Route auch bei schlechtem Wetter machbar", "Nur bei gutem Wetter empfehlenswert"],
          },
        ],
      },
      {
        title: "8. Gesamteinschätzung",
        fields: [
          {
            key: "gesamteinschaetzung_route", label: "Gesamteinschätzung", type: "checkbox",
            options: ["Sehr geeignet als Route", "Geeignet, mit kleinen Anpassungen", "Muss überarbeitet werden"],
          },
          { key: "anpassungsvorschlaege", label: "Vorschläge zur Anpassung (z. B. Station rausnehmen, Reihenfolge ändern)", type: "textarea" },
        ],
      },
    ],
  },
};

// ---------- IndexedDB ----------

const DB_NAME = "checklisten-db";
const STORE_NAME = "entries";
let dbPromise = null;

function openDB() {
  if (dbPromise) return dbPromise;
  dbPromise = new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => {
      req.result.createObjectStore(STORE_NAME, { keyPath: "id" });
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
  return dbPromise;
}

async function dbPut(entry) {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, "readwrite");
    tx.objectStore(STORE_NAME).put(entry);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

async function dbDelete(id) {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, "readwrite");
    tx.objectStore(STORE_NAME).delete(id);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

async function dbGetAll() {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, "readonly");
    const req = tx.objectStore(STORE_NAME).getAll();
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

// ---------- State ----------

let currentEntry = null;
let currentPhotos = [];
let currentFilter = "all";

// ---------- View switching ----------

const views = {
  home: document.getElementById("view-home"),
  form: document.getElementById("view-form"),
  detail: document.getElementById("view-detail"),
};

function showView(name) {
  for (const key in views) views[key].hidden = key !== name;
}

// ---------- Form rendering ----------

function optionLabel(opt) {
  return typeof opt === "string" ? opt : opt.label;
}

function sanitize(str) {
  return str.replace(/[^a-zA-Z0-9]/g, "_");
}

function renderField(field) {
  const wrap = document.createElement("div");
  wrap.className = "field";

  const label = document.createElement("label");
  label.className = "field-label";
  label.textContent = field.label;
  wrap.appendChild(label);

  if (field.type === "text" || field.type === "date") {
    const input = document.createElement("input");
    input.type = field.type;
    input.dataset.field = field.key;
    wrap.appendChild(input);
  } else if (field.type === "textarea") {
    const textarea = document.createElement("textarea");
    textarea.dataset.field = field.key;
    wrap.appendChild(textarea);
  } else if (field.type === "checkbox") {
    for (const opt of field.options) {
      const optLabel = optionLabel(opt);
      const row = document.createElement("div");
      row.className = "checkbox-option";

      const cb = document.createElement("input");
      cb.type = "checkbox";
      cb.dataset.field = field.key;
      cb.dataset.option = optLabel;
      row.appendChild(cb);

      const cbLabel = document.createElement("span");
      cbLabel.textContent = optLabel;
      row.appendChild(cbLabel);

      if (typeof opt === "object" && opt.note) {
        const noteInput = document.createElement("input");
        noteInput.type = "text";
        noteInput.className = "note-input";
        noteInput.placeholder = opt.noteLabel || "Details";
        noteInput.dataset.noteField = field.key;
        noteInput.dataset.noteOption = optLabel;
        row.appendChild(noteInput);
      }

      wrap.appendChild(row);
    }
  } else if (field.type === "stationlist") {
    const container = document.createElement("div");
    container.dataset.field = field.key;
    container.className = "stationlist-container";
    wrap.appendChild(container);

    const addBtn = document.createElement("button");
    addBtn.type = "button";
    addBtn.className = "add-station-btn";
    addBtn.textContent = "+ Station hinzufügen";
    addBtn.addEventListener("click", () => addStationRow(container));
    wrap.appendChild(addBtn);
  }

  return wrap;
}

function addStationRow(container, value) {
  const row = document.createElement("div");
  row.className = "station-row";

  const input = document.createElement("input");
  input.type = "text";
  input.placeholder = `Station ${container.children.length + 1}`;
  input.value = value || "";
  row.appendChild(input);

  const removeBtn = document.createElement("button");
  removeBtn.type = "button";
  removeBtn.textContent = "✕";
  removeBtn.addEventListener("click", () => row.remove());
  row.appendChild(removeBtn);

  container.appendChild(row);
}

function renderForm(schema, values) {
  const form = document.getElementById("checklist-form");
  form.innerHTML = "";
  values = values || {};

  for (const field of schema.header) {
    form.appendChild(renderField(field));
  }

  for (const section of schema.sections) {
    const heading = document.createElement("h3");
    heading.className = "section-title";
    heading.textContent = section.title;
    form.appendChild(heading);

    for (const field of section.fields) {
      form.appendChild(renderField(field));
    }

    if (section.reference) {
      const details = document.createElement("details");
      details.className = "reference-details";
      const summary = document.createElement("summary");
      summary.textContent = "Beispiele / Inspiration anzeigen";
      const pre = document.createElement("pre");
      pre.textContent = section.reference;
      details.appendChild(summary);
      details.appendChild(pre);
      form.appendChild(details);
    }
  }

  populateForm(schema, values);
}

function populateForm(schema, values) {
  const form = document.getElementById("checklist-form");
  const allFields = [...schema.header, ...schema.sections.flatMap((s) => s.fields)];

  for (const field of allFields) {
    const value = values[field.key];

    if (field.type === "stationlist") {
      const container = form.querySelector(`[data-field="${field.key}"]`);
      container.innerHTML = "";
      const stations = value && value.length ? value : ["", "", "", "", ""];
      for (const s of stations) addStationRow(container, s);
      continue;
    }

    if (value === undefined) continue;

    if (field.type === "text" || field.type === "date") {
      const input = form.querySelector(`[data-field="${field.key}"]`);
      if (input) input.value = value;
    } else if (field.type === "textarea") {
      const textarea = form.querySelector(`textarea[data-field="${field.key}"]`);
      if (textarea) textarea.value = value;
    } else if (field.type === "checkbox") {
      const selected = value.selected || [];
      const notes = value.notes || {};
      for (const opt of selected) {
        const cb = form.querySelector(`input[type="checkbox"][data-field="${field.key}"][data-option="${CSS.escape(opt)}"]`);
        if (cb) cb.checked = true;
      }
      for (const opt in notes) {
        const noteInput = form.querySelector(`[data-note-field="${field.key}"][data-note-option="${CSS.escape(opt)}"]`);
        if (noteInput) noteInput.value = notes[opt];
      }
    }
  }
}

function serializeForm(schema) {
  const form = document.getElementById("checklist-form");
  const allFields = [...schema.header, ...schema.sections.flatMap((s) => s.fields)];
  const result = {};

  for (const field of allFields) {
    if (field.type === "text" || field.type === "date") {
      const input = form.querySelector(`[data-field="${field.key}"]`);
      result[field.key] = input ? input.value : "";
    } else if (field.type === "textarea") {
      const textarea = form.querySelector(`textarea[data-field="${field.key}"]`);
      result[field.key] = textarea ? textarea.value : "";
    } else if (field.type === "checkbox") {
      const checkboxes = form.querySelectorAll(`input[type="checkbox"][data-field="${field.key}"]`);
      const selected = [];
      const notes = {};
      checkboxes.forEach((cb) => {
        if (cb.checked) selected.push(cb.dataset.option);
      });
      const noteInputs = form.querySelectorAll(`[data-note-field="${field.key}"]`);
      noteInputs.forEach((input) => {
        if (input.value.trim()) notes[input.dataset.noteOption] = input.value.trim();
      });
      result[field.key] = { selected, notes };
    } else if (field.type === "stationlist") {
      const container = form.querySelector(`[data-field="${field.key}"]`);
      const inputs = container.querySelectorAll("input");
      result[field.key] = [...inputs].map((i) => i.value.trim()).filter(Boolean);
    }
  }

  return result;
}

// ---------- Photos ----------

function renderPhotoGallery() {
  const gallery = document.getElementById("photo-gallery");
  gallery.innerHTML = "";
  for (const photo of currentPhotos) {
    const thumb = document.createElement("div");
    thumb.className = "photo-thumb";

    const img = document.createElement("img");
    img.src = URL.createObjectURL(photo.blob);
    thumb.appendChild(img);

    const removeBtn = document.createElement("button");
    removeBtn.type = "button";
    removeBtn.textContent = "✕";
    removeBtn.addEventListener("click", () => {
      currentPhotos = currentPhotos.filter((p) => p.id !== photo.id);
      renderPhotoGallery();
    });
    thumb.appendChild(removeBtn);

    gallery.appendChild(thumb);
  }
}

const MAX_PHOTO_EDGE = 1600;

async function downscalePhoto(file) {
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise((resolve, reject) => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = () => reject(new Error("Bild nicht dekodierbar"));
      image.src = url;
    });

    const scale = Math.min(1, MAX_PHOTO_EDGE / Math.max(img.width, img.height));
    if (scale === 1) return file;

    const canvas = document.createElement("canvas");
    canvas.width = Math.round(img.width * scale);
    canvas.height = Math.round(img.height * scale);
    canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
    return await new Promise((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.8));
  } catch (err) {
    // Format vom Browser nicht dekodierbar: Original behalten, damit das Foto nicht verloren geht
    return file;
  } finally {
    URL.revokeObjectURL(url);
  }
}

document.getElementById("add-photo-btn").addEventListener("click", () => {
  document.getElementById("photo-input").click();
});

document.getElementById("photo-input").addEventListener("change", async (e) => {
  const files = [...e.target.files];
  e.target.value = "";
  for (const file of files) {
    const blob = await downscalePhoto(file);
    currentPhotos.push({ id: generateId(), blob, name: file.name });
  }
  renderPhotoGallery();
});

// ---------- Export / Import ----------

function blobToDataURL(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}

async function dataURLToBlob(dataURL) {
  const res = await fetch(dataURL);
  return res.blob();
}

function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

function dateStamp() {
  return new Date().toISOString().slice(0, 10);
}

async function exportAll() {
  const entries = await dbGetAll();
  const exportEntries = [];
  for (const entry of entries) {
    const photos = [];
    for (const photo of entry.photos) {
      photos.push({ id: photo.id, name: photo.name, dataUrl: await blobToDataURL(photo.blob) });
    }
    exportEntries.push({ ...entry, photos });
  }

  const json = JSON.stringify({ exportedAt: Date.now(), entries: exportEntries });
  downloadBlob(new Blob([json], { type: "application/json" }), `checklisten-export-${dateStamp()}.json`);
}

async function importFile(file) {
  const text = await file.text();
  const data = JSON.parse(text);
  for (const entry of data.entries) {
    const photos = [];
    for (const photo of entry.photos) {
      photos.push({ id: photo.id, name: photo.name, blob: await dataURLToBlob(photo.dataUrl) });
    }
    await dbPut({ ...entry, photos });
  }
  refreshList();
}

document.getElementById("export-btn").addEventListener("click", exportAll);

document.getElementById("import-btn").addEventListener("click", () => {
  document.getElementById("import-input").click();
});

document.getElementById("import-input").addEventListener("change", (e) => {
  const file = e.target.files[0];
  if (file) importFile(file);
  e.target.value = "";
});

// ---------- Tabellenausgabe (eine Zeile pro Eintrag, zum Vergleichen) ----------

function csvCell(value) {
  const text = String(value);
  return /[";\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

function csvColumns() {
  const columns = [
    { label: "Typ", value: (entry) => SCHEMAS[entry.type].label },
    { label: "Titel", value: (entry) => entry.title },
    { label: "Anzahl Fotos", value: (entry) => entry.photos.length },
  ];

  for (const type of ["station", "route"]) {
    const schema = SCHEMAS[type];
    const fields = [...schema.header, ...schema.sections.flatMap((s) => s.fields)];
    for (const field of fields) {
      columns.push({
        label: `${schema.label}: ${field.label}`,
        value: (entry) => (entry.type === type ? fieldValueText(field, entry.values[field.key]) : ""),
      });
    }
  }

  return columns;
}

async function exportCsv() {
  const entries = await getFilteredEntries();
  if (!entries.length) {
    alert("Keine Checklisten für die Tabelle vorhanden.");
    return;
  }

  const columns = csvColumns();
  const rows = [columns.map((c) => csvCell(c.label)).join(";")];
  for (const entry of entries) {
    rows.push(columns.map((c) => csvCell(c.value(entry))).join(";"));
  }

  // BOM, damit Excel die Umlaute korrekt liest
  const csv = "﻿" + rows.join("\r\n");
  downloadBlob(new Blob([csv], { type: "text/csv;charset=utf-8" }), `checklisten-uebersicht-${dateStamp()}.csv`);
}

document.getElementById("csv-btn").addEventListener("click", exportCsv);

// ---------- Druckausgabe (eine Seite pro Eintrag, Fotos ab Folgeseite) ----------

function renderPrintEntry(entry) {
  const schema = SCHEMAS[entry.type];
  const article = document.createElement("article");
  article.className = "print-entry";

  const heading = document.createElement("h2");
  heading.textContent = entry.title || "(ohne Namen)";
  article.appendChild(heading);

  const meta = document.createElement("p");
  meta.className = "print-meta";
  meta.textContent = `${schema.label} · ${entry.values.datum || "ohne Datum"}`;
  article.appendChild(meta);

  for (const section of schema.sections) {
    const fields = section.fields
      .map((field) => ({ field, text: fieldValueText(field, entry.values[field.key]) }))
      .filter((item) => item.text);

    if (!fields.length) continue;

    const sectionEl = document.createElement("section");
    sectionEl.className = "print-section";

    const h3 = document.createElement("h3");
    h3.textContent = section.title;
    sectionEl.appendChild(h3);

    for (const { field, text } of fields) {
      const fieldEl = document.createElement("div");
      fieldEl.className = "print-field";

      const labelEl = document.createElement("span");
      labelEl.className = "label";
      labelEl.textContent = `${field.label}: `;
      fieldEl.appendChild(labelEl);

      const valueEl = document.createElement("span");
      valueEl.className = "value";
      valueEl.textContent = text;
      fieldEl.appendChild(valueEl);

      sectionEl.appendChild(fieldEl);
    }

    article.appendChild(sectionEl);
  }

  if (entry.photos.length) {
    const photoSection = document.createElement("section");
    photoSection.className = "print-photos";

    const h3 = document.createElement("h3");
    h3.textContent = `Fotos · ${entry.title || schema.label}`;
    photoSection.appendChild(h3);

    const grid = document.createElement("div");
    grid.className = "print-photo-grid";
    for (const photo of entry.photos) {
      const img = document.createElement("img");
      img.src = URL.createObjectURL(photo.blob);
      grid.appendChild(img);
    }
    photoSection.appendChild(grid);
    article.appendChild(photoSection);
  }

  return article;
}

function waitForImages(container) {
  const images = [...container.querySelectorAll("img")];
  return Promise.all(
    images.map((img) =>
      img.complete
        ? Promise.resolve()
        : new Promise((resolve) => {
            img.onload = resolve;
            img.onerror = resolve;
          })
    )
  );
}

async function printEntries() {
  const entries = await getFilteredEntries();
  if (!entries.length) {
    alert("Keine Checklisten zum Drucken vorhanden.");
    return;
  }

  const container = document.getElementById("print-view");
  container.innerHTML = "";
  for (const entry of entries) {
    container.appendChild(renderPrintEntry(entry));
  }

  await waitForImages(container);
  window.print();
}

document.getElementById("print-btn").addEventListener("click", printEntries);

// ---------- Entry list (home) ----------

async function getFilteredEntries() {
  const entries = await dbGetAll();
  entries.sort((a, b) => b.updatedAt - a.updatedAt);
  return currentFilter === "all" ? entries : entries.filter((e) => e.type === currentFilter);
}

async function refreshList() {
  const list = document.getElementById("entry-list");
  list.innerHTML = "";
  const filtered = await getFilteredEntries();

  if (!filtered.length) {
    const hint = document.createElement("li");
    hint.className = "empty-hint";
    hint.textContent = "Noch keine Checklisten erfasst.";
    list.appendChild(hint);
    return;
  }

  for (const entry of filtered) {
    const li = document.createElement("li");
    li.className = "entry-card";

    const info = document.createElement("div");
    info.className = "entry-info";

    const title = document.createElement("div");
    title.className = "entry-title";
    title.textContent = entry.title || "(ohne Namen)";
    info.appendChild(title);

    const meta = document.createElement("div");
    meta.className = "entry-meta";
    const dateText = entry.values.datum ? entry.values.datum : "";
    meta.textContent = [dateText, `${entry.photos.length} Foto(s)`].filter(Boolean).join(" · ");
    info.appendChild(meta);

    li.appendChild(info);

    const badge = document.createElement("span");
    badge.className = `badge ${entry.type}`;
    badge.textContent = SCHEMAS[entry.type].label;
    li.appendChild(badge);

    li.addEventListener("click", () => openDetail(entry));
    list.appendChild(li);
  }
}

document.getElementById("filter-bar").addEventListener("click", (e) => {
  const btn = e.target.closest(".filter-btn");
  if (!btn) return;
  document.querySelectorAll(".filter-btn").forEach((b) => b.classList.remove("active"));
  btn.classList.add("active");
  currentFilter = btn.dataset.filter;
  refreshList();
});

// ---------- Form view ----------

function openForm(type, entry) {
  currentEntry = entry || {
    id: generateId(),
    type,
    title: "",
    values: {},
    photos: [],
    createdAt: Date.now(),
    updatedAt: Date.now(),
  };
  currentPhotos = currentEntry.photos.map((p) => ({ ...p }));

  const schema = SCHEMAS[type];
  document.getElementById("form-title").textContent = schema.label;
  renderForm(schema, currentEntry.values);
  renderPhotoGallery();
  showView("form");
}

document.getElementById("new-station").addEventListener("click", () => openForm("station"));
document.getElementById("new-route").addEventListener("click", () => openForm("route"));
document.getElementById("back-btn").addEventListener("click", () => {
  showView("home");
  refreshList();
});

document.getElementById("save-btn").addEventListener("click", async () => {
  const schema = SCHEMAS[currentEntry.type];
  const values = serializeForm(schema);

  currentEntry.values = values;
  currentEntry.title = values[schema.titleField] || "";
  currentEntry.photos = currentPhotos;
  currentEntry.updatedAt = Date.now();

  await dbPut(currentEntry);
  showView("home");
  refreshList();
});

// ---------- Detail view ----------

function fieldValueText(field, value) {
  if (value === undefined || value === null) return "";
  if (field.type === "checkbox") {
    const selected = value.selected || [];
    const notes = value.notes || {};
    return selected
      .map((opt) => (notes[opt] ? `${opt} (${notes[opt]})` : opt))
      .join(", ");
  }
  if (field.type === "stationlist") {
    return value.map((s, i) => `${i + 1}. ${s}`).join("\n");
  }
  return value;
}

function openDetail(entry) {
  currentEntry = entry;
  const schema = SCHEMAS[entry.type];
  const content = document.getElementById("detail-content");
  content.innerHTML = "";

  const heading = document.createElement("h2");
  heading.textContent = entry.title || schema.label;
  content.appendChild(heading);

  const sub = document.createElement("p");
  sub.className = "entry-meta";
  sub.textContent = `${schema.label} · ${entry.values.datum || ""}`;
  content.appendChild(sub);

  const allSections = [{ title: null, fields: schema.header }, ...schema.sections];

  for (const section of allSections) {
    const sectionEl = document.createElement("div");
    sectionEl.className = "detail-section";

    if (section.title) {
      const h3 = document.createElement("h3");
      h3.textContent = section.title;
      sectionEl.appendChild(h3);
    }

    for (const field of section.fields) {
      const text = fieldValueText(field, entry.values[field.key]);
      if (!text) continue;

      const fieldEl = document.createElement("div");
      fieldEl.className = "detail-field";

      const labelEl = document.createElement("div");
      labelEl.className = "label";
      labelEl.textContent = field.label;
      fieldEl.appendChild(labelEl);

      const valueEl = document.createElement("div");
      valueEl.className = "value";
      valueEl.textContent = text;
      fieldEl.appendChild(valueEl);

      sectionEl.appendChild(fieldEl);
    }

    content.appendChild(sectionEl);
  }

  if (entry.photos.length) {
    const photoSection = document.createElement("div");
    photoSection.className = "detail-section";
    const h3 = document.createElement("h3");
    h3.textContent = "Fotos";
    photoSection.appendChild(h3);

    const gallery = document.createElement("div");
    gallery.className = "photo-gallery";
    for (const photo of entry.photos) {
      const thumb = document.createElement("div");
      thumb.className = "photo-thumb";
      const img = document.createElement("img");
      img.src = URL.createObjectURL(photo.blob);
      thumb.appendChild(img);
      gallery.appendChild(thumb);
    }
    photoSection.appendChild(gallery);
    content.appendChild(photoSection);
  }

  showView("detail");
}

document.getElementById("detail-back-btn").addEventListener("click", () => {
  showView("home");
  refreshList();
});

document.getElementById("edit-btn").addEventListener("click", () => {
  openForm(currentEntry.type, currentEntry);
});

document.getElementById("delete-btn").addEventListener("click", async () => {
  if (!confirm("Diese Checkliste wirklich löschen?")) return;
  await dbDelete(currentEntry.id);
  showView("home");
  refreshList();
});

// ---------- Init ----------

refreshList();
