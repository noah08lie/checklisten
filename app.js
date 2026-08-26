// ---------- Version ----------

// Aus der Adresse des eigenen Skripts (app.js?v=17), damit die Nummer nicht
// an einer zweiten Stelle gepflegt werden muss
const APP_VERSION = document.currentScript
  ? new URL(document.currentScript.src).searchParams.get("v") || "unbekannt"
  : "unbekannt";

// ---------- Offline / PWA ----------

// Neue Version übernimmt erst nach einem Neuladen. Ohne das läuft die
// angezeigte Seite mit dem alten Code weiter, obwohl der neue schon bereitliegt.
let neueVersionWartet = false;

if ("serviceWorker" in navigator) {
  const hatteController = !!navigator.serviceWorker.controller;
  let ladeGerade = false;

  navigator.serviceWorker.addEventListener("controllerchange", () => {
    // Bei der Erstinstallation gibt es keinen alten Stand, der ersetzt werden müsste
    if (!hatteController || ladeGerade) return;

    if (document.getElementById("view-form").hidden) {
      ladeGerade = true;
      location.reload();
    } else {
      // Mitten im Ausfüllen nicht neu laden, sondern beim Verlassen des Formulars
      neueVersionWartet = true;
    }
  });

  navigator.serviceWorker
    // updateViaCache: none, damit der Browser das Worker-Skript nicht aus seinem eigenen Cache bedient
    .register("service-worker.js", { updateViaCache: "none" })
    .then((registration) => registration.update())
    .catch((err) => {
      console.warn("Offline-Cache nicht verfügbar, App läuft ohne ihn:", err.message);
    });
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
      { key: "koordinaten", label: "Koordinaten", type: "geo" },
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
            key: "zugaenglichkeit", label: "Zugänglichkeit", type: "checkbox",
            options: ["Frei zugänglich, jederzeit", "Nur zu Öffnungszeiten", "Saisonal eingeschränkt", "Unklar"],
          },
          { key: "oeffnungszeiten", label: "Öffnungszeiten (falls vorhanden)", type: "textarea" },
          {
            key: "eintritt", label: "Eintritt", type: "checkbox",
            options: ["Kostenlos", { label: "Kostenpflichtig", note: true, noteLabel: "Preis" }, "Unklar"],
          },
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
      { key: "koordinaten", label: "Startpunkt (Koordinaten)", type: "geo" },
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
const DB_VERSION = 2;
const STORE_NAME = "entries";
const DRAFT_STORE = "draft";
const DRAFT_KEY = "aktuell";
let dbPromise = null;

function openDB() {
  if (dbPromise) return dbPromise;
  dbPromise = new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: "id" });
      }
      if (!db.objectStoreNames.contains(DRAFT_STORE)) {
        db.createObjectStore(DRAFT_STORE);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
    // Ohne diesen Fall wartet die App bei blockierter Versionsumstellung endlos
    req.onblocked = () =>
      reject(new Error("Die App ist noch in einem anderen Fenster offen. Bitte alle anderen Fenster dieser App schließen und neu laden."));
  });
  return dbPromise;
}

// Ohne onabort bleibt das Promise bei einer abgebrochenen Transaktion für immer offen
function txDone(tx, was) {
  return new Promise((resolve, reject) => {
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error || new Error(`${was}: Transaktion fehlgeschlagen`));
    tx.onabort = () => reject(tx.error || new Error(`${was}: Transaktion abgebrochen`));
  });
}

async function dbPut(entry) {
  const db = await openDB();
  const tx = db.transaction(STORE_NAME, "readwrite");
  tx.objectStore(STORE_NAME).put(entry);
  return txDone(tx, "Eintrag speichern");
}

async function dbDelete(id) {
  const db = await openDB();
  const tx = db.transaction(STORE_NAME, "readwrite");
  tx.objectStore(STORE_NAME).delete(id);
  return txDone(tx, "Eintrag löschen");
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

async function draftPut(draft) {
  const db = await openDB();
  const tx = db.transaction(DRAFT_STORE, "readwrite");
  tx.objectStore(DRAFT_STORE).put(draft, DRAFT_KEY);
  return txDone(tx, "Entwurf sichern");
}

async function draftGet() {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(DRAFT_STORE, "readonly");
    const req = tx.objectStore(DRAFT_STORE).get(DRAFT_KEY);
    req.onsuccess = () => resolve(req.result || null);
    req.onerror = () => reject(req.error);
  });
}

async function draftDelete() {
  const db = await openDB();
  const tx = db.transaction(DRAFT_STORE, "readwrite");
  tx.objectStore(DRAFT_STORE).delete(DRAFT_KEY);
  return txDone(tx, "Entwurf verwerfen");
}

// ---------- State ----------

let currentEntry = null;
let currentPhotos = [];
let currentFilter = "all";
// Sortierung gilt für die Liste und für jede Ausgabe, damit beides übereinstimmt
let currentSort = "name";
// Erfasste Stationen zur Auswahl in der Routenbewertung, aktuell gehalten von refreshList
let stationsCache = [];
// Freie Auswahl einzelner Einträge für Ausgabe und Export
let auswahlModus = false;
let ausgewaehlteIds = new Set();

// ---------- View switching ----------

const views = {
  home: document.getElementById("view-home"),
  form: document.getElementById("view-form"),
  detail: document.getElementById("view-detail"),
};

function showView(name) {
  for (const key in views) views[key].hidden = key !== name;

  // Aufgeschobenes Update nachholen, sobald das Formular verlassen wurde
  if (name === "home" && neueVersionWartet) {
    neueVersionWartet = false;
    location.reload();
  }
}

// ---------- Form rendering ----------

function optionLabel(opt) {
  return typeof opt === "string" ? opt : opt.label;
}

function sanitize(str) {
  return str.replace(/[^a-zA-Z0-9]/g, "_");
}

// ---------- Standorterfassung ----------

const GEO_MELDUNG = {
  "nicht-unterstuetzt": "Dieses Gerät unterstützt keine Standortbestimmung.",
  "keine-berechtigung": "Standortzugriff ist nicht erlaubt. Bitte in den Einstellungen für diese Seite freigeben.",
  "kein-signal": "Kein GPS-Signal. Draußen und mit freiem Himmel erneut versuchen.",
  "zeitueberschreitung": "Standort konnte nicht rechtzeitig bestimmt werden. Bitte erneut versuchen.",
  "kein-sicherer-kontext": "Standort geht nur über eine https-Adresse.",
};

function geoFehlerGrund(error) {
  if (error.code === error.PERMISSION_DENIED) return "keine-berechtigung";
  if (error.code === error.POSITION_UNAVAILABLE) return "kein-signal";
  if (error.code === error.TIMEOUT) return "zeitueberschreitung";
  return "kein-signal";
}

// Liefert immer ein Ergebnisobjekt, damit der Aufrufer jeden Fall behandeln muss
function erfasseStandort() {
  if (!window.isSecureContext) {
    return Promise.resolve({ ok: false, grund: "kein-sicherer-kontext" });
  }
  if (!navigator.geolocation) {
    return Promise.resolve({ ok: false, grund: "nicht-unterstuetzt" });
  }

  return new Promise((resolve) => {
    navigator.geolocation.getCurrentPosition(
      (pos) =>
        resolve({
          ok: true,
          standort: {
            lat: pos.coords.latitude,
            lon: pos.coords.longitude,
            genauigkeit: pos.coords.accuracy,
            erfasstAm: Date.now(),
          },
        }),
      (error) => resolve({ ok: false, grund: geoFehlerGrund(error) }),
      { enableHighAccuracy: true, timeout: 20000, maximumAge: 0 }
    );
  });
}

function standortText(standort) {
  if (!standort || typeof standort.lat !== "number") return "";
  const genauigkeit = standort.genauigkeit ? ` (±${Math.round(standort.genauigkeit)} m)` : "";
  return `${standort.lat.toFixed(6)}, ${standort.lon.toFixed(6)}${genauigkeit}`;
}

function zeigeStandort(container, standort) {
  const status = container.querySelector(".geo-status");
  if (standort) {
    container.dataset.geo = JSON.stringify(standort);
    status.textContent = standortText(standort);
    status.classList.remove("geo-fehler");
  } else {
    delete container.dataset.geo;
    status.textContent = "Noch nicht erfasst";
    status.classList.remove("geo-fehler");
  }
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
  } else if (field.type === "geo") {
    const container = document.createElement("div");
    container.dataset.field = field.key;
    container.className = "geo";

    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "geo-btn";
    btn.textContent = "📍 Standort erfassen";

    const status = document.createElement("div");
    status.className = "geo-status";
    status.textContent = "Noch nicht erfasst";

    btn.addEventListener("click", async () => {
      btn.disabled = true;
      status.classList.remove("geo-fehler");
      status.textContent = "Standort wird bestimmt...";

      const ergebnis = await erfasseStandort();

      if (ergebnis.ok) {
        zeigeStandort(container, ergebnis.standort);
        btn.textContent = "📍 Erneut erfassen";
        scheduleDraftSave();
      } else {
        status.textContent = GEO_MELDUNG[ergebnis.grund];
        status.classList.add("geo-fehler");
      }

      btn.disabled = false;
    });

    container.appendChild(btn);
    container.appendChild(status);
    wrap.appendChild(container);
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

// Früher wurden Stationen als reine Zeichenkette gespeichert
function normalizeStation(value) {
  if (typeof value === "string") return { id: null, name: value };
  return { id: value.id || null, name: value.name || "" };
}

const FREITEXT = "__freitext";

function addStationRow(container, value) {
  const station = value ? normalizeStation(value) : { id: null, name: "" };
  const row = document.createElement("div");
  row.className = "station-row";

  const select = document.createElement("select");
  select.innerHTML = "";

  const leer = document.createElement("option");
  leer.value = "";
  leer.textContent = `Station ${container.children.length + 1} wählen`;
  select.appendChild(leer);

  for (const s of stationsCache) {
    const opt = document.createElement("option");
    opt.value = s.id;
    opt.textContent = s.title;
    select.appendChild(opt);
  }

  const freitext = document.createElement("option");
  freitext.value = FREITEXT;
  freitext.textContent = "Anderer Ort (Text eingeben)";
  select.appendChild(freitext);

  const input = document.createElement("input");
  input.type = "text";
  input.placeholder = "Name des Ortes";
  input.value = station.name;

  // Verknüpfte Station, die es nicht mehr gibt, als Freitext weiterführen
  const bekannt = station.id && stationsCache.some((s) => s.id === station.id);
  if (bekannt) {
    select.value = station.id;
  } else if (station.name) {
    select.value = FREITEXT;
  }

  const zeigeFreitext = () => {
    input.hidden = select.value !== FREITEXT;
  };
  zeigeFreitext();
  select.addEventListener("change", zeigeFreitext);

  const removeBtn = document.createElement("button");
  removeBtn.type = "button";
  removeBtn.textContent = "✕";
  removeBtn.addEventListener("click", () => {
    row.remove();
    scheduleDraftSave();
  });

  const felder = document.createElement("div");
  felder.className = "station-fields";
  felder.appendChild(select);
  felder.appendChild(input);

  row.appendChild(felder);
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

    if (field.type === "geo") {
      const container = form.querySelector(`[data-field="${field.key}"]`);
      if (value) {
        zeigeStandort(container, value);
        container.querySelector(".geo-btn").textContent = "📍 Erneut erfassen";
      }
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
    } else if (field.type === "geo") {
      const container = form.querySelector(`[data-field="${field.key}"]`);
      result[field.key] = container.dataset.geo ? JSON.parse(container.dataset.geo) : null;
    } else if (field.type === "stationlist") {
      const container = form.querySelector(`[data-field="${field.key}"]`);
      result[field.key] = [...container.querySelectorAll(".station-row")]
        .map((row) => {
          const auswahl = row.querySelector("select").value;

          if (auswahl === FREITEXT) {
            const name = row.querySelector("input").value.trim();
            return name ? { id: null, name } : null;
          }
          if (!auswahl) return null;

          const station = stationsCache.find((s) => s.id === auswahl);
          // Name mitspeichern, damit die Route lesbar bleibt, falls die Station später gelöscht wird
          return { id: auswahl, name: station ? station.title : "" };
        })
        .filter(Boolean);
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
      scheduleDraftSave();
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
  scheduleDraftSave();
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

function slug(text) {
  const cleaned = (text || "")
    .toLowerCase()
    .replace(/ä/g, "ae")
    .replace(/ö/g, "oe")
    .replace(/ü/g, "ue")
    .replace(/ß/g, "ss")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return cleaned || "ohne-namen";
}

async function exportEntriesAsJson(entries, filename) {
  const exportEntries = [];
  for (const entry of entries) {
    const photos = [];
    for (const photo of entry.photos) {
      photos.push({ id: photo.id, name: photo.name, dataUrl: await blobToDataURL(photo.blob) });
    }
    exportEntries.push({ ...entry, photos });
  }

  const json = JSON.stringify({ exportedAt: Date.now(), entries: exportEntries });
  downloadBlob(new Blob([json], { type: "application/json" }), filename);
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

document.getElementById("export-btn").addEventListener("click", async () => {
  // Bewusst alle Einträge, unabhängig vom Filter, aber in der eingestellten Sortierung
  exportEntriesAsJson(await allEntriesSorted(), `checklisten-export-${dateStamp()}.json`);
});

document.getElementById("import-btn").addEventListener("click", () => {
  document.getElementById("import-input").click();
});

document.getElementById("import-input").addEventListener("change", (e) => {
  const file = e.target.files[0];
  if (file) importFile(file);
  e.target.value = "";
});

// ---------- HTML-Bericht (Übersichtstabelle + alle Orte mit Fotos in einer Datei) ----------

function htmlEscape(text) {
  return String(text).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
}

function findField(schema, key) {
  return [...schema.header, ...schema.sections.flatMap((s) => s.fields)].find((f) => f.key === key);
}

// Kopffelder, die nicht schon in Titel und Datumszeile stecken
function extraHeaderFields(schema) {
  return schema.header.filter((f) => f.key !== schema.titleField && f.key !== "datum");
}

const REPORT_SUMMARY = {
  station: { eignung: "eignung_station", themen: "themen", barrierefrei: "eignung_mobil" },
  route: { eignung: "gesamteinschaetzung_route", themen: "themenmix", barrierefrei: "barrierefreiheit_route" },
};

function summaryValue(entry, name) {
  const schema = SCHEMAS[entry.type];
  const key = REPORT_SUMMARY[entry.type][name];
  const field = findField(schema, key);
  return field ? fieldValueText(field, entry.values[key]) : "";
}

const REPORT_STYLE = `
  * { box-sizing: border-box }
  body { margin:0; padding:24px; font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif;
         background:#f4f5f7; color:#1c1e21; line-height:1.45 }
  .wrap { max-width:1000px; margin:0 auto }
  h1 { font-size:1.5rem; margin:0 0 .2rem }
  .sub { color:#65676b; font-size:.9rem; margin:0 0 1.5rem }
  table { width:100%; border-collapse:collapse; background:#fff; border-radius:10px; overflow:hidden;
          box-shadow:0 1px 3px rgba(0,0,0,.1); margin-bottom:2rem; font-size:.9rem }
  th, td { text-align:left; padding:.6rem .7rem; border-bottom:1px solid #e4e6eb; vertical-align:top }
  th { background:#2f5d3a; color:#fff; cursor:pointer; user-select:none; white-space:nowrap; position:relative }
  th:hover { background:#3a7047 }
  th::after { content:" \\2195"; opacity:.5 }
  th[data-dir=asc]::after { content:" \\2191"; opacity:1 }
  th[data-dir=desc]::after { content:" \\2193"; opacity:1 }
  tbody tr:last-child td { border-bottom:none }
  td a { color:#2f5d3a; font-weight:600; text-decoration:none }
  td a:hover { text-decoration:underline }
  .entry { background:#fff; border-radius:10px; padding:1rem 1.2rem; margin-bottom:1rem;
           box-shadow:0 1px 3px rgba(0,0,0,.1); scroll-margin-top:12px }
  .entry h2 { font-size:1.2rem; margin:0 0 .1rem }
  .entry .meta { color:#65676b; font-size:.85rem; margin:0 0 1rem }
  .sec { margin-bottom:1rem }
  .sec h3 { font-size:.95rem; margin:0 0 .4rem; border-bottom:2px solid #2f5d3a; padding-bottom:.2rem }
  .f { margin-bottom:.3rem; font-size:.9rem }
  .f .l { font-weight:600 }
  .f .v { white-space:pre-wrap }
  .fotos { display:grid; grid-template-columns:repeat(auto-fill,minmax(220px,1fr)); gap:.6rem; margin-top:.5rem }
  .fotos img { width:100%; border-radius:8px; display:block }
  .top { display:inline-block; margin-top:.4rem; font-size:.85rem; color:#65676b; text-decoration:none }
  @media (max-width:600px) { body{padding:12px} th,td{padding:.45rem .5rem; font-size:.8rem} }
`;

const REPORT_SCRIPT = `
  document.querySelectorAll("th").forEach((th) => {
    th.addEventListener("click", () => {
      const table = th.closest("table");
      const tbody = table.querySelector("tbody");
      const col = th.cellIndex;
      const asc = th.dataset.dir !== "asc";
      table.querySelectorAll("th").forEach((o) => o.removeAttribute("data-dir"));
      th.dataset.dir = asc ? "asc" : "desc";
      const rows = [...tbody.rows].sort((a, b) =>
        a.cells[col].innerText.trim().localeCompare(b.cells[col].innerText.trim(), "de", { numeric: true })
      );
      if (!asc) rows.reverse();
      rows.forEach((r) => tbody.appendChild(r));
    });
  });
`;

async function buildReportHtml(entries) {
  const rows = entries
    .map((entry, i) => {
      const schema = SCHEMAS[entry.type];
      return `<tr>
      <td><a href="#eintrag-${i}">${htmlEscape(entry.title || "(ohne Namen)")}</a></td>
      <td>${htmlEscape(schema.label)}</td>
      <td>${htmlEscape(entry.values.datum || "")}</td>
      <td>${htmlEscape(summaryValue(entry, "eignung"))}</td>
      <td>${htmlEscape(summaryValue(entry, "themen"))}</td>
      <td>${htmlEscape(summaryValue(entry, "barrierefrei"))}</td>
      <td>${entry.photos.length}</td>
    </tr>`;
    })
    .join("\n");

  const blocks = [];
  for (const [i, entry] of entries.entries()) {
    const schema = SCHEMAS[entry.type];

    const kopf = extraHeaderFields(schema)
      .map((field) => ({ field, text: fieldValueText(field, entry.values[field.key]) }))
      .filter((item) => item.text)
      .map(
        ({ field, text }) =>
          `<div class="f"><span class="l">${htmlEscape(field.label)}:</span> <span class="v">${htmlEscape(text)}</span></div>`
      )
      .join("\n");

    const sections = schema.sections
      .map((section) => {
        const fields = section.fields
          .map((field) => ({ field, text: fieldValueText(field, entry.values[field.key]) }))
          .filter((item) => item.text);
        if (!fields.length) return "";
        const list = fields
          .map(
            ({ field, text }) =>
              `<div class="f"><span class="l">${htmlEscape(field.label)}:</span> <span class="v">${htmlEscape(text)}</span></div>`
          )
          .join("\n");
        return `<div class="sec"><h3>${htmlEscape(section.title)}</h3>${list}</div>`;
      })
      .join("\n");

    let fotos = "";
    if (entry.photos.length) {
      const imgs = [];
      for (const photo of entry.photos) {
        imgs.push(`<img src="${await blobToDataURL(photo.blob)}" alt="">`);
      }
      fotos = `<div class="sec"><h3>Fotos</h3><div class="fotos">${imgs.join("")}</div></div>`;
    }

    blocks.push(`<div class="entry" id="eintrag-${i}">
      <h2>${htmlEscape(entry.title || "(ohne Namen)")}</h2>
      <p class="meta">${htmlEscape(schema.label)} &middot; ${htmlEscape(entry.values.datum || "ohne Datum")}</p>
      ${kopf}
      ${sections}
      ${fotos}
      <a class="top" href="#uebersicht">&uarr; Zur Übersicht</a>
    </div>`);
  }

  const stamp = new Date().toLocaleDateString("de-DE");
  return `<!doctype html>
<html lang="de">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Begehungsbericht ${htmlEscape(stamp)}</title>
<style>${REPORT_STYLE}</style>
</head>
<body>
<div class="wrap">
<h1 id="uebersicht">Begehungsbericht</h1>
<p class="sub">${entries.length} Eintr&auml;ge &middot; erstellt am ${htmlEscape(stamp)} &middot; Spalten&uuml;berschrift anklicken zum Sortieren</p>
<table>
<thead><tr><th>Ort / Route</th><th>Typ</th><th>Datum</th><th>Eignung</th><th>Themen</th><th>Barrierefreiheit</th><th>Fotos</th></tr></thead>
<tbody>
${rows}
</tbody>
</table>
${blocks.join("\n")}
</div>
<script>${REPORT_SCRIPT}</script>
</body>
</html>`;
}

async function exportReport(entries) {
  if (!entries.length) {
    alert("Keine Checklisten für den Bericht vorhanden.");
    return;
  }
  const html = await buildReportHtml(entries);
  downloadBlob(new Blob([html], { type: "text/html;charset=utf-8" }), `checklisten-bericht-${dateStamp()}.html`);
}

document.getElementById("report-btn").addEventListener("click", async () => {
  exportReport(await getFilteredEntries());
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

async function exportCsv(entries) {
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

document.getElementById("csv-btn").addEventListener("click", async () => {
  exportCsv(await getFilteredEntries());
});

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

  for (const field of extraHeaderFields(schema)) {
    const text = fieldValueText(field, entry.values[field.key]);
    if (!text) continue;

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

    article.appendChild(fieldEl);
  }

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

async function printEntries(entries) {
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

document.getElementById("print-btn").addEventListener("click", async () => {
  printEntries(await getFilteredEntries());
});

// ---------- Entry list (home) ----------

function sortEntries(entries) {
  const sortiert = [...entries];

  if (currentSort === "name") {
    sortiert.sort((a, b) => (a.title || "").localeCompare(b.title || "", "de", { numeric: true }));
  } else if (currentSort === "datum") {
    // Einträge ohne Datum ans Ende, damit sie die Chronologie nicht anführen
    const datum = (e) => e.values.datum || "9999-99-99";
    sortiert.sort((a, b) => datum(a).localeCompare(datum(b)));
  } else {
    sortiert.sort((a, b) => b.updatedAt - a.updatedAt);
  }

  return sortiert;
}

async function allEntriesSorted() {
  return sortEntries(await dbGetAll());
}

async function getFilteredEntries() {
  const entries = await allEntriesSorted();
  return currentFilter === "all" ? entries : entries.filter((e) => e.type === currentFilter);
}

async function refreshList() {
  const list = document.getElementById("entry-list");
  list.innerHTML = "";

  const alle = await allEntriesSorted();
  stationsCache = alle
    .filter((e) => e.type === "station")
    .map((e) => ({ id: e.id, title: e.title || "(ohne Namen)" }))
    .sort((a, b) => a.title.localeCompare(b.title, "de"));

  const filtered = currentFilter === "all" ? alle : alle.filter((e) => e.type === currentFilter);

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

    li.dataset.entryId = entry.id;

    if (auswahlModus) {
      const marker = document.createElement("span");
      marker.className = "auswahl-marker";
      li.appendChild(marker);
      li.classList.add("auswaehlbar");
    }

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

    li.addEventListener("click", () => {
      if (!auswahlModus) {
        openDetail(entry);
        return;
      }
      if (ausgewaehlteIds.has(entry.id)) {
        ausgewaehlteIds.delete(entry.id);
      } else {
        ausgewaehlteIds.add(entry.id);
      }
      updateAuswahlMarker();
      updateSelectionBar();
    });
    list.appendChild(li);
  }

  if (auswahlModus) updateAuswahlMarker();
}

// ---------- Freie Auswahl einzelner Einträge ----------

// Nummern neu vergeben, damit nach dem Abwählen keine Lücken stehen bleiben
function updateAuswahlMarker() {
  const reihenfolge = [...ausgewaehlteIds];

  for (const li of document.querySelectorAll("#entry-list .entry-card")) {
    const marker = li.querySelector(".auswahl-marker");
    if (!marker) continue;

    const position = reihenfolge.indexOf(li.dataset.entryId);
    marker.textContent = position >= 0 ? String(position + 1) : "";
    li.classList.toggle("ausgewaehlt", position >= 0);
  }
}

function updateSelectionBar() {
  const anzahl = ausgewaehlteIds.size;
  document.getElementById("selection-count").textContent =
    anzahl === 0
      ? "Stationen in der gewünschten Reihenfolge antippen"
      : `${anzahl} ausgewählt, Ausgabe in dieser Reihenfolge`;
}

function setAuswahlModus(an) {
  auswahlModus = an;
  if (!an) ausgewaehlteIds.clear();

  document.getElementById("selection-bar").hidden = !an;
  document.getElementById("select-btn").textContent = an ? "✕ Auswahl beenden" : "☑️ Einzelne auswählen";
  updateSelectionBar();
  refreshList();
}

document.getElementById("select-btn").addEventListener("click", () => setAuswahlModus(!auswahlModus));

// Bewusst über alle Einträge, nicht über den Filter: eine getroffene Auswahl
// soll nicht verschwinden, nur weil die Ansicht danach umgestellt wird.
// Inzwischen gelöschte Einträge fallen dabei automatisch heraus.
// Reihenfolge des Antippens, nicht die Listensortierung: beim Zusammenstellen
// einer Route ist die Abfolge der Stationen die eigentliche Information.
// Ein Set behält die Einfügereihenfolge, abgewählte Einträge rutschen beim
// erneuten Antippen deshalb ans Ende.
async function ausgewaehlteEintraege() {
  const nachId = new Map((await dbGetAll()).map((e) => [e.id, e]));
  return [...ausgewaehlteIds].map((id) => nachId.get(id)).filter(Boolean);
}

async function mitAuswahl(aktion) {
  const entries = await ausgewaehlteEintraege();
  if (!entries.length) {
    alert("Bitte zuerst Einträge antippen, die ausgegeben werden sollen.");
    return;
  }
  await aktion(entries);
}

document.getElementById("sel-print").addEventListener("click", () => mitAuswahl((e) => printEntries(e)));

document.getElementById("sel-export").addEventListener("click", () =>
  mitAuswahl((e) => exportEntriesAsJson(e, `auswahl-${dateStamp()}.json`))
);

document.getElementById("sel-report").addEventListener("click", () => mitAuswahl((e) => exportReport(e)));

document.getElementById("sel-csv").addEventListener("click", () => mitAuswahl((e) => exportCsv(e)));

document.getElementById("sort-select").addEventListener("change", (e) => {
  currentSort = e.target.value;
  refreshList();
});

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
  setDraftStatus("");
  showView("form");
}

document.getElementById("new-station").addEventListener("click", () => openForm("station"));
document.getElementById("new-route").addEventListener("click", () => openForm("route"));

document.getElementById("back-btn").addEventListener("click", async () => {
  // Entwurf bleibt erhalten, damit "Zurück" keine Eingaben vernichtet
  clearTimeout(draftTimer);
  await saveDraft();
  showView("home");
  refreshList();
  updateDraftBanner();
});

document.getElementById("save-btn").addEventListener("click", async () => {
  const schema = SCHEMAS[currentEntry.type];
  const values = serializeForm(schema);

  currentEntry.values = values;
  currentEntry.title = values[schema.titleField] || "";
  currentEntry.photos = currentPhotos;
  currentEntry.updatedAt = Date.now();

  await dbPut(currentEntry);
  clearTimeout(draftTimer);
  await draftDelete();
  showView("home");
  refreshList();
  updateDraftBanner();
});

// ---------- Entwurf laufend sichern ----------

let draftTimer = null;

function setDraftStatus(text) {
  document.getElementById("draft-status").textContent = text;
}

// Ein leeres Formular soll keinen Entwurf hinterlassen
function draftHasContent(values, photos) {
  if (photos.length) return true;

  return Object.values(values).some((value) => {
    if (value === null || value === undefined) return false;
    if (typeof value === "string") return value.trim() !== "";
    if (Array.isArray(value)) return value.length > 0;
    if (typeof value === "object") {
      if (Array.isArray(value.selected)) {
        return value.selected.length > 0 || Object.keys(value.notes || {}).length > 0;
      }
      return true;
    }
    return false;
  });
}

async function saveDraft() {
  if (!currentEntry || views.form.hidden) return;

  const values = serializeForm(SCHEMAS[currentEntry.type]);

  if (!draftHasContent(values, currentPhotos)) {
    await draftDelete();
    setDraftStatus("");
    return;
  }

  await draftPut({
    entryId: currentEntry.id,
    type: currentEntry.type,
    values,
    photos: currentPhotos,
    createdAt: currentEntry.createdAt,
    gespeichertAm: Date.now(),
  });

  const uhr = new Date().toLocaleTimeString("de-DE", { hour: "2-digit", minute: "2-digit" });
  setDraftStatus(`Entwurf automatisch gesichert (${uhr})`);
}

function scheduleDraftSave() {
  if (!currentEntry || views.form.hidden) return;
  clearTimeout(draftTimer);
  draftTimer = setTimeout(saveDraft, 800);
}

const formEl = document.getElementById("checklist-form");
formEl.addEventListener("input", scheduleDraftSave);
formEl.addEventListener("change", scheduleDraftSave);

// Hinweisbalken statt Dialog: es wird nichts gelöscht, solange nicht ausdrücklich verworfen wird
async function updateDraftBanner() {
  const banner = document.getElementById("draft-banner");
  const draft = await draftGet();

  if (!draft) {
    banner.hidden = true;
    return;
  }

  const schema = SCHEMAS[draft.type];
  const titel = draft.values[schema.titleField] || "ohne Namen";
  const uhr = new Date(draft.gespeichertAm).toLocaleString("de-DE");
  const fotos = draft.photos.length ? `, ${draft.photos.length} Foto(s)` : "";

  document.getElementById(
    "draft-banner-text"
  ).textContent = `Nicht gespeicherter Entwurf: ${schema.label} "${titel}"${fotos}. Zuletzt gesichert ${uhr}.`;
  banner.hidden = false;
}

document.getElementById("draft-resume").addEventListener("click", async () => {
  const draft = await draftGet();
  if (!draft) {
    updateDraftBanner();
    return;
  }

  const schema = SCHEMAS[draft.type];
  openForm(draft.type, {
    id: draft.entryId,
    type: draft.type,
    title: draft.values[schema.titleField] || "",
    values: draft.values,
    photos: draft.photos,
    createdAt: draft.createdAt,
    updatedAt: Date.now(),
  });
  setDraftStatus("Entwurf wiederhergestellt");
});

document.getElementById("draft-discard").addEventListener("click", async () => {
  if (!confirm("Diesen Entwurf endgültig verwerfen?")) return;
  await draftDelete();
  updateDraftBanner();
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
    return value.map((s, i) => `${i + 1}. ${normalizeStation(s).name}`).join("\n");
  }
  if (field.type === "geo") {
    return standortText(value);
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

  if (entry.type === "route") {
    const verknuepft = (entry.values.stationen || []).map(normalizeStation).filter((s) => s.id).length;
    const hinweis = document.createElement("p");
    hinweis.className = "route-hinweis";
    hinweis.textContent = verknuepft
      ? `${verknuepft} verknüpfte Station(en) gehen bei PDF und Export mit.`
      : "Keine Station verknüpft. Über Bearbeiten lassen sich erfasste Stationen auswählen, dann gehen sie bei PDF und Export mit.";
    content.appendChild(hinweis);
  }

  showView("detail");
}

document.getElementById("detail-back-btn").addEventListener("click", () => {
  showView("home");
  refreshList();
});

// Eine Route ist erst mit ihren Stationen vollständig, deshalb gehen sie bei
// Ausgabe und Export mit. Reihenfolge: Route zuerst, dann die Stationen wie eingetragen.
async function entryMitStationen(entry) {
  if (entry.type !== "route") return [entry];

  const verknuepft = (entry.values.stationen || []).map(normalizeStation).filter((s) => s.id);
  if (!verknuepft.length) return [entry];

  const alle = await dbGetAll();
  const stationen = verknuepft
    .map((s) => alle.find((e) => e.id === s.id))
    .filter(Boolean);

  return [entry, ...stationen];
}

document.getElementById("detail-print-btn").addEventListener("click", async () => {
  printEntries(await entryMitStationen(currentEntry));
});

document.getElementById("detail-export-btn").addEventListener("click", async () => {
  const eintraege = await entryMitStationen(currentEntry);
  const praefix = currentEntry.type === "route" ? "route" : "checkliste";
  exportEntriesAsJson(eintraege, `${praefix}-${slug(currentEntry.title)}-${dateStamp()}.json`);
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

// Technische Speicherfehler in eine Meldung übersetzen, mit der man etwas anfangen kann
function speicherFehlerText(err) {
  if (location.protocol === "file:") {
    return (
      "Die App wurde als Datei geöffnet. In diesem Fall erlaubt der Browser keinen " +
      "lokalen Speicher, deshalb lassen sich keine Checklisten anlegen.\n\n" +
      "Bitte über die Adresse der App öffnen, also https://... oder http://localhost:..."
    );
  }

  return (
    "Der lokale Speicher steht nicht zur Verfügung.\n\n" +
    "Mögliche Ursachen: ein privates Fenster, blockierte Website-Daten in den " +
    "Browser-Einstellungen, oder zu wenig freier Speicherplatz.\n\n" +
    `Technische Meldung: ${err.message}`
  );
}

document.getElementById("version-hinweis").textContent = `Version ${APP_VERSION}`;

refreshList()
  .then(updateDraftBanner)
  .catch((err) => {
    alert(`Die Checklisten konnten nicht geladen werden.\n\n${speicherFehlerText(err)}`);
  });

