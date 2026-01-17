const DEFAULT_BLOCKS = [
  "Power Supply",
  "Inputs Block",
  "Control and Processing Block",
  "Outputs Block",
  "Other Peripherals",
];

let state = {
  prompt: "",
  blocks: [],
  annotations: {},
  connections: []
};

function suggestContent(blockName, text) {
  const t = (text || "").toLowerCase();
  if (blockName === "Power Supply") return "Battery / Adapter, Charging IC, Regulation";
  if (blockName === "Inputs Block") {
    if (t.includes("camera") && t.includes("motion")) return "Camera, PIR Motion Sensor, Button";
    if (t.includes("camera")) return "Camera, Button";
    return "Sensors, User Inputs";
  }
  if (blockName === "Control and Processing Block") return "MCU / SoC, Memory, Firmware";
  if (blockName === "Outputs Block") {
    if (t.includes("speaker") || t.includes("buzzer")) return "Speaker / Buzzer, LEDs";
    return "Display, LEDs, Actuators";
  }
  if (blockName === "Other Peripherals") {
    if (t.includes("wifi") || t.includes("smart")) return "WiFi / Bluetooth Module, Storage";
    return "Communication, Storage, Extra Modules";
  }
  return "Custom Components";
}

function generate() {
  const prompt = document.getElementById("prompt").value;
  state.prompt = prompt;
  state.blocks = DEFAULT_BLOCKS.map((name, i) => ({
    id: Date.now() + i,
    name,
    content: suggestContent(name, prompt)
  }));
  state.annotations = {};
  updateConnections();
  render();
}

function addBlock() {
  const newId = Date.now();
  state.blocks.push({
    id: newId,
    name: "New Block",
    content: "Enter components..."
  });
  updateConnections();
  render();
}

function updateConnections() {
  state.connections = state.blocks.slice(0, -1).map((b, i) => ({
    from: b.id,
    to: state.blocks[i + 1].id
  }));
}

function render() {
  const container = document.getElementById("blocks");
  container.innerHTML = "";

  state.blocks.forEach((block, idx) => {
    const div = document.createElement("div");
    div.className = "block";

    const h3 = document.createElement("h3");
    h3.innerHTML = `<span>${block.name}</span>`;

    const removeBtn = document.createElement("button");
    removeBtn.textContent = "Remove";
    removeBtn.style.fontSize = "10px";
    removeBtn.onclick = () => removeBlock(block.id);
    h3.appendChild(removeBtn);

    const ta = document.createElement("textarea");
    ta.value = block.content;
    ta.oninput = (e) => updateBlock(block.id, e.target.value);

    const ann = document.createElement("input");
    ann.placeholder = "Add Annotation...";
    ann.style.width = "95%";
    ann.value = state.annotations[block.id] || "";
    ann.oninput = (e) => {
      state.annotations[block.id] = e.target.value;
      updatePreview();
    };

    const hint = document.createElement("div");
    hint.className = "hint";
    if (idx < state.blocks.length - 1) hint.textContent = "↓ connects to ↓";

    div.appendChild(h3);
    div.appendChild(ta);
    div.appendChild(ann);
    div.appendChild(hint);
    container.appendChild(div);
  });

  updatePreview();
}

function updateBlock(id, val) {
  state.blocks = state.blocks.map(b => b.id === id ? { ...b, content: val } : b);
  updatePreview();
}

function removeBlock(id) {
  state.blocks = state.blocks.filter(b => b.id !== id);
  delete state.annotations[id];
  updateConnections();
  render();
}

function updatePreview() {
  document.getElementById("preview").textContent = JSON.stringify(state, null, 2);
}

function exportJSON() {
  const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "electronics_diagram.json";
  a.click();
}
