/* Event Packlist by SWC
   Dynamic professional packing list generator with local save, search, export.
*/

const EL = sel => document.querySelector(sel);
const TPL = id => document.getElementById(id).content.firstElementChild.cloneNode(true);

const stateKey = "eventPacklistSWC_v1";

const BASE_ITEMS = {
  "Registration": [
    "Registration lists printed plus digital backup",
    "Badges or stickers",
    "Lanyards",
    "Badge ribbons optional",
    "Alphabet dividers",
    "On site registration forms",
    "Float cash box or e payment device and receipt book",
    "Pens and markers",
    "Scissors and stapler",
    "Envelopes or welcome packs",
    "Signage for queue and wayfinding"
  ],
  "AV": [
    "Microphones handheld",
    "Microphones lapel",
    "DI boxes for instruments",
    "Speakers and stands",
    "Mixer with spare channels",
    "Projector or LED screen",
    "HDMI and DisplayPort cables",
    "HDMI splitters and switchers",
    "Adaptors USB C to HDMI and VGA",
    "Clicker and laser pointer",
    "Laptops with power supplies",
    "Audio record feed from desk",
    "Stage lighting wash and spots",
    "Spare batteries AA and 9V",
    "Gaffer tape and cable ties",
    "Extension reels and power strips",
    "Surge protection",
    "Livestream camera",
    "Encoder or streaming software licence",
    "Tripods and clamps",
    "Backup internet hotspot"
  ],
  "Stage and Decor": [
    "Podium lectern",
    "Stage risers and skirting",
    "Backdrop and pipe and drape",
    "Uplights or stage wash",
    "Brand panels or step and repeat",
    "Reserved signs for VIP tables"
  ],
  "Catering": [
    "Catering order confirmation",
    "Dietary and allergen list",
    "Water stations and cups",
    "Coffee and tea service",
    "Snacks and napkins",
    "Meal vouchers or tickets",
    "Waste and recycling bins"
  ],
  "Operations": [
    "Crew call sheet printed and digital",
    "Run of show printed and digital",
    "Radios with headsets and chargers",
    "Power banks and cables",
    "Tool kit and multitool",
    "First aid kit",
    "High visibility vests",
    "Signage toolkit tape blu tack clips",
    "Lost and found box",
    "Rain ponchos and umbrellas if outdoor",
    "Sunscreen and insect repellent if outdoor"
  ],
  "Compliance and Safety": [
    "Venue contract and permits",
    "Insurance certificate",
    "Risk assessment and method statement",
    "Emergency plan and contacts",
    "Fire extinguishers where required",
    "Barrier and crowd control where required",
    "PAT labels or equipment test evidence if required"
  ],
  "Sustainability": [
    "Digital agendas not printed where possible",
    "Clearly labelled recycling stations",
    "Reusable signage without dates",
    "Sustainable giveaways useful items only",
    "Donation or reuse plan post event"
  ],
  "Exhibitors": [
    "Exhibitor manual",
    "Booth allocations and map",
    "Lead capture instructions",
    "Spare power strips for booths"
  ],
  "VIP and Speakers": [
    "Speaker holding room kit water and snacks",
    "Printed speaker bios and cues",
    "Transport schedule plus contacts",
    "Gift for VIP optional"
  ]
};

// Rules to expand based on selections, with sources in comments
function buildRules() {
  const rules = [];

  // Hybrid events add livestream kit [seen across multiple sources]
  rules.push({
    when: st => st.format !== "in_person",
    add: { "AV": [
      "Streaming checklist camera encoder platform login",
      "NDI or capture card as needed",
      "Audience mic for Q and A",
      "Moderator for chat and Q and A",
      "Recording storage SSD"
    ]}
  });

  // Outdoor adds weather and power items
  rules.push({
    when: st => st.venueType === "outdoor",
    add: {
      "Operations": [
        "Pop up tents and weights",
        "Sandbags or water weights",
        "Cable ramps for walkways",
        "Ground protection mats",
        "Portable power generator and fuel",
        "Lighting towers if night"
      ]
    }
  });

  // Larger audience scales quantities
  rules.push({
    when: st => st.audience === "500_2000" || st.audience === "2000_plus",
    scale: { "Registration": 2, "AV": 1.5, "Operations": 1.5, "Catering": 1.5 }
  });

  // UK region injects HSE style reminders
  rules.push({
    when: st => st.region === "uk",
    add: {
      "Compliance and Safety": [
        "CDM duties considered for temporary structures",
        "Welfare facilities for crew per HSE",
        "Event safety briefing with chain of command",
        "Noise at work assessment if amplified sound"
      ]
    }
  });

  // Enhanced sustainability adds actions
  rules.push({
    when: st => st.sustain === "enhanced",
    add: {
      "Sustainability": [
        "Compostables or reusables not single use",
        "Water refill stations not bottled water",
        "Waste audit and hauler brief",
        "Donation partners confirmed",
        "No date on banners for reuse"
      ]
    }
  });

  // Event type specifics
  rules.push({
    when: st => st.eventType === "trade_show",
    add: { "Exhibitors": [
      "Forklift timeslot bookings",
      "Hi viz and steel cap boots for build up",
      "Floor plan printouts for ops"
    ]}
  });
  rules.push({
    when: st => st.eventType === "workshop",
    add: { "Operations": [
      "Stationery packs pads pens post its",
      "Flipcharts and markers",
      "Table power extension for laptops"
    ]}
  });
  rules.push({
    when: st => st.eventType === "fundraiser_gala",
    add: { "Operations": [
      "Auction paddles",
      "Pledge capture forms or tablets",
      "Stage teleprompter optional"
    ]}
  });

  return rules;
}

function deepClone(obj){ return JSON.parse(JSON.stringify(obj)); }

function generateList(st){
  let items = deepClone(BASE_ITEMS);
  const rules = buildRules();
  for(const r of rules){
    if(r.when(st)){
      if(r.add){
        for(const [cat, arr] of Object.entries(r.add)){
          items[cat] = (items[cat] || []).concat(arr);
        }
      }
      if(r.scale){
        for(const [cat, factor] of Object.entries(r.scale)){
          if(items[cat]){
            // Increase default quantities by duplicating lines to signal more
            const addCount = Math.max(0, Math.round(items[cat].length * (factor - 1)));
            for(let i=0;i<addCount;i++){ items[cat].push(items[cat][i % items[cat].length] + " extra"); }
          }
        }
      }
    }
  }
  return items;
}

function addRow(tbody, cat, item, rowData={}){
  const tr = TPL("rowTpl");
  tr.querySelector(".cat").textContent = cat;
  tr.querySelector(".item").textContent = item;
  if(rowData.qty) tr.querySelector(".qty").textContent = rowData.qty;
  if(rowData.owner) tr.querySelector(".owner").textContent = rowData.owner;
  if(rowData.due) tr.querySelector(".due").value = rowData.due;
  if(rowData.status) tr.querySelector(".status").value = rowData.status;
  if(rowData.notes) tr.querySelector(".notes").textContent = rowData.notes;
  tr.querySelector(".del").addEventListener("click", () => { tr.remove(); save(); });
  tbody.appendChild(tr);
}

function tableToJSON(){
  const rows = Array.from(EL("#packTable tbody").rows);
  return rows.map(r => ({
    category: r.querySelector(".cat").textContent,
    item: r.querySelector(".item").textContent,
    qty: r.querySelector(".qty").textContent.trim(),
    owner: r.querySelector(".owner").textContent.trim(),
    due: r.querySelector(".due").value,
    status: r.querySelector(".status").value,
    notes: r.querySelector(".notes").textContent.trim()
  }));
}

function save(){
  localStorage.setItem(stateKey, JSON.stringify(tableToJSON()));
}

function load(){
  const raw = localStorage.getItem(stateKey);
  if(!raw) return;
  const data = JSON.parse(raw);
  const tbody = EL("#packTable tbody");
  tbody.innerHTML = "";
  data.forEach(d => addRow(tbody, d.category, d.item, d));
}

function exportCSV(){
  const rows = tableToJSON();
  const headers = ["Category","Item","Qty","Owner","Due","Status","Notes"];
  const csv = [headers.join(",")].concat(
    rows.map(r => [r.category, r.item, r.qty, r.owner, r.due, r.status, '"' + r.notes.replace(/"/g, '""') + '"'].join(","))
  ).join("\n");
  const blob = new Blob([csv], {type: "text/csv"});
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "event-packlist.csv";
  a.click();
}

function printList(){ window.print(); }

function applySearch(){
  const q = EL("#search").value.toLowerCase();
  for(const r of EL("#packTable tbody").rows){
    const text = r.innerText.toLowerCase();
    r.style.display = text.includes(q) ? "" : "none";
  }
}

function addCustom(){
  const dlg = EL("#addDialog");
  dlg.showModal();
  EL("#dlgAdd").onclick = () => {
    const cat = EL("#dlgCat").value.trim() || "Custom";
    const item = EL("#dlgItem").value.trim() || "Item";
    addRow(EL("#packTable tbody"), cat, item, {});
    save();
  };
}

function bindEdits(){
  EL("#packTable").addEventListener("input", e => {
    if(e.target.matches(".qty, .owner, .notes")) save();
  });
  EL("#packTable").addEventListener("change", e => {
    if(e.target.matches(".due, .status")) save();
  });
}

function generateFromControls(){
  const st = {
    eventType: EL("#eventType").value,
    venueType: EL("#venueType").value,
    audience: EL("#audience").value,
    format: EL("#format").value,
    duration: EL("#duration").value,
    region: EL("#region").value,
    sustain: EL("#sustain").value
  };
  const plan = generateList(st);
  const tbody = EL("#packTable tbody");
  tbody.innerHTML = "";
  for(const [cat, arr] of Object.entries(plan)){
    for(const item of arr){
      addRow(tbody, cat, item, {});
    }
  }
  save();
}

function init(){
  load();
  bindEdits();
  EL("#generateBtn").addEventListener("click", generateFromControls);
  EL("#clearBtn").addEventListener("click", () => { EL("#packTable tbody").innerHTML = ""; save(); });
  EL("#addItemBtn").addEventListener("click", addCustom);
  EL("#exportBtn").addEventListener("click", exportCSV);
  EL("#printBtn").addEventListener("click", printList);
  EL("#search").addEventListener("input", applySearch);
}

document.addEventListener("DOMContentLoaded", init);

document.addEventListener('keydown', event => {
  const search = document.getElementById('search');
  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
    event.preventDefault();
    search.focus();
    search.select();
  } else if (event.target === search && event.key === 'Escape') {
    search.value = '';
    search.dispatchEvent(new Event('input', { bubbles: true }));
  }
});
