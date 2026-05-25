// --- DATA STATE MANAGEMENT ---
let state = {
  jars: [],
  settings: {
    mute: false
  }
};

// Default setup if no data exists
const DEFAULT_JARS = [
  {
    id: "default-1",
    name: "Gratitude",
    count: 8,
    max: 50,
    theme: "rose",
    itemType: "heart"
  },
  {
    id: "default-2",
    name: "Daily Steps",
    count: 20,
    max: 50,
    theme: "sky",
    itemType: "marble"
  }
];

// Emojis mapping for item types
const ITEM_GLYPHS = {
  marble: "⚪",
  heart: "❤️",
  star: "⭐",
  flower: "🌸",
  coin: "🪙",
  cookie: "🍪"
};

// Pre-calculate stacked 2D layout coordinates for up to 50 items inside glass jars (130px x 160px)
// Includes deterministic trigonometric jitter so it looks hand-stacked, organic, and physically nestled
const STACK_COORDINATES = (function() {
  const coords = [];
  const rowPatterns = [
    { y: 6, xs: [10, 30, 50, 70, 90, 108] }, // Row 0 (bottom)
    { y: 22.5, xs: [20, 40, 60, 80, 100] }, // Row 1
    { y: 39, xs: [12, 32, 52, 72, 92, 106] }, // Row 2
    { y: 55.5, xs: [20, 40, 60, 80, 100] }, // Row 3
    { y: 72, xs: [12, 32, 52, 72, 92, 106] }, // Row 4
    { y: 88.5, xs: [20, 40, 60, 80, 100] }, // Row 5
    { y: 105, xs: [14, 34, 54, 74, 94, 104] }, // Row 6
    { y: 121.5, xs: [22, 42, 62, 82, 98] }, // Row 7
    { y: 138, xs: [26, 46, 66, 86, 94] }  // Row 8 (top)
  ];
  
  for (const row of rowPatterns) {
    for (const x of row.xs) {
      // Deterministic pseudo-random jitter based on coordinate index so that stacks look cozy but don't jump around
      const jitterX = Math.sin(coords.length * 8.7) * 2.2;
      const jitterY = Math.cos(coords.length * 4.3) * 1.2;
      coords.push({
        bottom: row.y + jitterY,
        left: x + jitterX
      });
    }
  }
  return coords.slice(0, 50); // Cap strictly at 50
})();

// --- SYNTHESIZED WEB AUDIO ENGINE ---
const AudioEngine = {
  ctx: null,
  
  init() {
    if (!this.ctx) {
      this.ctx = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  },
  
  // High-fidelity physical crystal-clink simulation
  playClink(pitchMultiplier = 1.0) {
    if (state.settings.mute) return;
    try {
      this.init();
      const now = this.ctx.currentTime;
      
      const osc1 = this.ctx.createOscillator();
      const osc2 = this.ctx.createOscillator();
      const gainNode = this.ctx.createGain();
      
      // Main fundamental tone (glass bowl impact resonance)
      osc1.type = 'sine';
      osc1.frequency.setValueAtTime(750 * pitchMultiplier, now);
      osc1.frequency.exponentialRampToValueAtTime(1100 * pitchMultiplier, now + 0.04);
      
      // High-pitched crystal ping resonance
      osc2.type = 'triangle';
      osc2.frequency.setValueAtTime(2400 * pitchMultiplier, now);
      osc2.frequency.exponentialRampToValueAtTime(2200 * pitchMultiplier, now + 0.08);
      
      // Rapid decay for clean metallic impact click
      gainNode.gain.setValueAtTime(0.12, now);
      gainNode.gain.exponentialRampToValueAtTime(0.0001, now + 0.32);
      
      osc1.connect(gainNode);
      osc2.connect(gainNode);
      gainNode.connect(this.ctx.destination);
      
      osc1.start(now);
      osc2.start(now);
      
      osc1.stop(now + 0.35);
      osc2.stop(now + 0.35);
    } catch (e) {
      console.warn("Audio Context blocked or failed to initialize", e);
    }
  },
  
  // Soft plop/pop sound for removing items
  playPop() {
    if (state.settings.mute) return;
    try {
      this.init();
      const now = this.ctx.currentTime;
      
      const osc = this.ctx.createOscillator();
      const gainNode = this.ctx.createGain();
      
      osc.type = 'sine';
      osc.frequency.setValueAtTime(180, now);
      osc.frequency.exponentialRampToValueAtTime(75, now + 0.1);
      
      gainNode.gain.setValueAtTime(0.18, now);
      gainNode.gain.exponentialRampToValueAtTime(0.0001, now + 0.1);
      
      osc.connect(gainNode);
      gainNode.connect(this.ctx.destination);
      
      osc.start(now);
      osc.stop(now + 0.12);
    } catch (e) {
      console.warn("Audio Context failed to play sound", e);
    }
  }
};

// --- DATA PERSISTENCE SYNC ---
function loadState() {
  const localJars = localStorage.getItem("joyjars_jars");
  const localSettings = localStorage.getItem("joyjars_settings");
  
  if (localJars) {
    state.jars = JSON.parse(localJars);
  } else {
    state.jars = DEFAULT_JARS;
    saveState();
  }
  
  if (localSettings) {
    state.settings = JSON.parse(localSettings);
  } else {
    state.settings = { mute: false };
    saveState();
  }
  
  updateMuteIcon();
}

function saveState() {
  localStorage.setItem("joyjars_jars", JSON.stringify(state.jars));
  localStorage.setItem("joyjars_settings", JSON.stringify(state.settings));
}

// --- DOM RENDER CHANNELS ---

function updateMuteIcon() {
  const toggleBtn = document.getElementById("toggle-sound");
  const soundOn = toggleBtn.querySelector(".sound-on-icon");
  const soundOff = toggleBtn.querySelector(".sound-off-icon");
  
  if (state.settings.mute) {
    soundOn.classList.add("hidden");
    soundOff.classList.remove("hidden");
  } else {
    soundOn.classList.remove("hidden");
    soundOff.classList.add("hidden");
  }
}

// Dynamically generate the home dashboard grid
function renderJars() {
  const grid = document.getElementById("jars-grid");
  
  // Preserve elements, update counts/marbles only to avoid heavy redrawing/animation disruption
  state.jars.forEach(jar => {
    let card = document.getElementById(`jar-card-${jar.id}`);
    
    // Create new card structure if it doesn't exist
    if (!card) {
      card = document.createElement("div");
      card.id = `jar-card-${jar.id}`;
      card.className = `glass-card theme-${jar.theme} theme-${jar.theme}-border`;
      
      card.innerHTML = `
        <div class="jar-header">
          <span class="jar-title theme-${jar.theme}-text" id="jar-title-${jar.id}"></span>
          <button class="edit-jar-trigger" data-id="${jar.id}" aria-label="Edit Jar Settings">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <circle cx="12" cy="12" r="3"/>
              <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>
            </svg>
          </button>
        </div>
        
        <div class="jar-tracker-meta" id="jar-meta-${jar.id}"></div>
        
        <div class="jar-visual-container">
          <div class="jar-lid"></div>
          <div class="glass-jar">
            <div class="jar-shine"></div>
            <div class="jar-inner" id="jar-inner-${jar.id}"></div>
          </div>
        </div>
        
        <div class="jar-controls">
          <button class="control-btn btn-minus" data-id="${jar.id}" aria-label="Remove item">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
              <line x1="5" y1="12" x2="19" y2="12"/>
            </svg>
          </button>
          <button class="control-btn btn-plus" data-id="${jar.id}" aria-label="Add item">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
              <line x1="12" y1="5" x2="12" y2="19"/>
              <line x1="5" y1="12" x2="19" y2="12"/>
            </svg>
          </button>
        </div>
      `;
      grid.appendChild(card);
    }
    
    // Update simple attributes in case they changed
    card.className = `glass-card theme-${jar.theme} theme-${jar.theme}-border`;
    document.getElementById(`jar-title-${jar.id}`).innerText = jar.name;
    document.getElementById(`jar-meta-${jar.id}`).innerText = `${jar.count} / ${jar.max} ${jar.itemType}s`;
    
    // Manage disable states of buttons
    const minusBtn = card.querySelector(".btn-minus");
    const plusBtn = card.querySelector(".btn-plus");
    minusBtn.disabled = jar.count <= 0;
    plusBtn.disabled = jar.count >= jar.max;
    
    // Update visual items within the jar
    updateJarItems(jar);
  });
  
  // Clean up any cards in DOM for deleted jars
  const activeIds = state.jars.map(j => `jar-card-${j.id}`);
  const allCards = grid.querySelectorAll(".glass-card:not(.create-jar-card)");
  allCards.forEach(card => {
    if (!activeIds.includes(card.id)) {
      card.remove();
    }
  });
  
  // Render "Add Jar" card if not present, and ensure it stays at the bottom
  let addCard = document.getElementById("create-jar-btn");
  if (!addCard) {
    addCard = document.createElement("div");
    addCard.id = "create-jar-btn";
    addCard.className = "glass-card create-jar-card";
    addCard.innerHTML = `
      <div class="create-jar-content">
        <div class="create-jar-icon">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
            <line x1="12" y1="5" x2="12" y2="19"/>
            <line x1="5" y1="12" x2="19" y2="12"/>
          </svg>
        </div>
        <p>Add New Jar</p>
      </div>
    `;
    addCard.addEventListener("click", () => openJarModal());
    grid.appendChild(addCard);
  } else {
    // Re-append to force it to the end of the DOM children list
    grid.appendChild(addCard);
  }
}

// Add/Remove individual marbles inside a glass jar dynamically
function updateJarItems(jar) {
  const container = document.getElementById(`jar-inner-${jar.id}`);
  if (!container) return;
  
  const currentCount = jar.count;
  const renderedItems = container.querySelectorAll(".item-element");
  const renderedCount = renderedItems.length;
  
  // Add missing marbles
  if (renderedCount < currentCount) {
    for (let i = renderedCount; i < currentCount; i++) {
      const coord = STACK_COORDINATES[i];
      if (!coord) break;
      
      const item = document.createElement("div");
      item.className = `item-element item-${jar.itemType} drop`;
      item.dataset.index = i;
      item.style.bottom = `${coord.bottom}px`;
      item.style.left = `${coord.left}px`;
      
      // Render beautiful marbles or emojis
      if (jar.itemType === "marble") {
        // Marbles rendered as perfect 3D spheres via CSS styling
      } else {
        item.innerText = ITEM_GLYPHS[jar.itemType];
      }
      
      container.appendChild(item);
    }
  }
  // Remove excess marbles (animate out)
  else if (renderedCount > currentCount) {
    for (let i = renderedCount - 1; i >= currentCount; i--) {
      const item = container.querySelector(`[data-index="${i}"]`);
      if (item && !item.classList.contains("pop-out")) {
        item.classList.remove("drop");
        item.classList.add("pop-out");
        
        // Wait for drop animation to end then wipe from DOM
        setTimeout(() => {
          item.remove();
        }, 220);
      }
    }
  }
}

// --- STATE ACTIONS ---

function addMarble(jarId) {
  const jar = state.jars.find(j => j.id === jarId);
  if (jar && jar.count < jar.max) {
    jar.count++;
    
    // Scaling pitch: Higher index = higher frequency as the air space decreases!
    const pitchFactor = 0.85 + (jar.count * 0.012);
    AudioEngine.playClink(pitchFactor);
    
    saveState();
    renderJars();
  }
}

function removeMarble(jarId) {
  const jar = state.jars.find(j => j.id === jarId);
  if (jar && jar.count > 0) {
    jar.count--;
    AudioEngine.playPop();
    saveState();
    renderJars();
  }
}

// --- MODAL TRIGGERS ---

const backdrop = document.getElementById("modal-backdrop");
const jarModal = document.getElementById("jar-modal");
const guideModal = document.getElementById("guide-modal");

function showBackdrop() {
  backdrop.classList.remove("hidden");
}

function hideModals() {
  backdrop.classList.add("hidden");
  jarModal.classList.add("hidden");
  guideModal.classList.add("hidden");
}

function openJarModal(jarId = null) {
  showBackdrop();
  jarModal.classList.remove("hidden");
  
  const form = document.getElementById("jar-form");
  const modalTitle = document.getElementById("modal-title");
  const deleteBtn = document.getElementById("delete-jar-btn");
  const saveBtn = document.getElementById("save-jar-btn");
  
  form.reset();
  document.getElementById("capacity-value").innerText = "50 items";
  
  if (jarId) {
    // Editing existing Jar
    const jar = state.jars.find(j => j.id === jarId);
    if (!jar) return;
    
    modalTitle.innerText = "Edit Jar";
    document.getElementById("edit-jar-id").value = jar.id;
    document.getElementById("jar-name").value = jar.name;
    document.getElementById("jar-capacity").value = jar.max;
    document.getElementById("capacity-value").innerText = `${jar.max} items`;
    
    // Select correct item type radio
    form.elements["item-type"].value = jar.itemType;
    
    // Select correct theme swatch radio
    form.elements["jar-theme"].value = jar.theme;
    
    deleteBtn.classList.remove("hidden");
    saveBtn.innerText = "Save Changes";
  } else {
    // Create new Jar
    modalTitle.innerText = "Create New Jar";
    document.getElementById("edit-jar-id").value = "";
    deleteBtn.classList.add("hidden");
    saveBtn.innerText = "Create Jar";
  }
  
  // Set focus
  setTimeout(() => document.getElementById("jar-name").focus(), 150);
}

function handleJarFormSubmit() {
  const id = document.getElementById("edit-jar-id").value;
  const name = document.getElementById("jar-name").value.trim();
  const max = parseInt(document.getElementById("jar-capacity").value);
  const itemType = document.getElementById("jar-form").elements["item-type"].value;
  const theme = document.getElementById("jar-form").elements["jar-theme"].value;
  
  if (!name) return;
  
  if (id) {
    // Edit action
    const jar = state.jars.find(j => j.id === id);
    if (jar) {
      jar.name = name;
      jar.max = max;
      jar.itemType = itemType;
      jar.theme = theme;
      // Cap counts to new max limits if count exceeds capacity
      if (jar.count > max) {
        jar.count = max;
      }
      // Force clear container to redraw with new themes/glyphs immediately
      const container = document.getElementById(`jar-inner-${id}`);
      if (container) container.innerHTML = '';
    }
  } else {
    // Create action
    const newJar = {
      id: "jar-" + Date.now(),
      name: name,
      count: 0,
      max: max,
      theme: theme,
      itemType: itemType
    };
    state.jars.push(newJar);
  }
  
  saveState();
  renderJars();
  hideModals();
}

function deleteJar() {
  const id = document.getElementById("edit-jar-id").value;
  if (id && confirm("Are you sure you want to delete this jar? All progress inside will be lost!")) {
    state.jars = state.jars.filter(j => j.id !== id);
    saveState();
    renderJars();
    hideModals();
  }
}

// --- EVENT ROUTING & DELEGATION ---

document.addEventListener("DOMContentLoaded", () => {
  // 1. Initial State Loading
  loadState();
  renderJars();
  
  // 2. Click delegation on Jars Grid (Plus, Minus, Edit Gear)
  const grid = document.getElementById("jars-grid");
  
  grid.addEventListener("click", (e) => {
    // Check for Plus Button
    const plusBtn = e.target.closest(".btn-plus");
    if (plusBtn) {
      addMarble(plusBtn.dataset.id);
      return;
    }
    
    // Check for Minus Button
    const minusBtn = e.target.closest(".btn-minus");
    if (minusBtn) {
      removeMarble(minusBtn.dataset.id);
      return;
    }
    
    // Check for Edit gear trigger
    const editTrigger = e.target.closest(".edit-jar-trigger");
    if (editTrigger) {
      openJarModal(editTrigger.dataset.id);
      return;
    }
  });
  
  // 3. Audio Mute Button Actions
  document.getElementById("toggle-sound").addEventListener("click", () => {
    state.settings.mute = !state.settings.mute;
    // Play a test pop or click if unmuted
    if (!state.settings.mute) {
      AudioEngine.playClink(1.0);
    }
    updateMuteIcon();
    saveState();
  });
  
  // 4. Modal event listeners
  backdrop.addEventListener("click", hideModals);
  document.getElementById("close-modal").addEventListener("click", hideModals);
  document.getElementById("cancel-jar-btn").addEventListener("click", hideModals);
  document.getElementById("jar-form").addEventListener("submit", handleJarFormSubmit);
  document.getElementById("delete-jar-btn").addEventListener("click", deleteJar);
  
  // Interactive capacity counter slider visual response
  document.getElementById("jar-capacity").addEventListener("input", (e) => {
    document.getElementById("capacity-value").innerText = `${e.target.value} items`;
  });
  
  // 5. iOS Standalone Guide
  const showGuide = () => {
    showBackdrop();
    guideModal.classList.remove("hidden");
  };
  
  document.getElementById("show-guide").addEventListener("click", showGuide);
  document.getElementById("close-guide").addEventListener("click", hideModals);
  document.getElementById("guide-done-btn").addEventListener("click", hideModals);
  
  // Also hook up footer trigger link
  document.querySelector(".guide-trigger-inline").addEventListener("click", showGuide);
});
