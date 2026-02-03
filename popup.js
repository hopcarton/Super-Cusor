// Super Cursor Extension - Popup Script

// Available cursors (excluding text and pointer which are fixed)
const availableCursors = [
    { file: 'arrow_classic.png', name: 'Classic' },
    { file: 'arrow_magic.png', name: 'Magic' },
    { file: 'arrow_pixel.png', name: 'Pixel' },
    { file: 'arrow_handdrawn.png', name: 'Hand Drawn' },
    { file: 'arrow_outline.png', name: 'Outline' },
    { file: 'arrow_triangle.png', name: 'Triangle' },
    { file: 'arrow_swirl.png', name: 'Swirl' },
    { file: 'arrow_gim.png', name: 'Gem' },
    { file: 'arrow_eye.png', name: 'Eye' },
    { file: 'arrow_animal.png', name: 'Animal' },
    { file: 'arrow_creature.png', name: 'Creature' },
    { file: 'arrow_pet.png', name: 'Pet' },
    { file: 'arrow_direct_select.png', name: 'Direct' },
    { file: 'sword_cursor.png', name: 'Sword' },
    { file: 'rocket_cursor.png', name: 'Rocket' },
    { file: 'pen_cursor.png', name: 'Pen' },
    { file: 'mouse.png', name: 'Mouse' }
];

// Elements
const cursorGrid = document.getElementById('cursorGrid');
const masterToggle = document.getElementById('masterToggle');
const resetBtn = document.getElementById('resetBtn');

// Current settings
let currentSettings = {
    cursor: 'arrow_classic.png',
    enabled: true
};

// Load saved settings
function loadSettings() {
    chrome.storage.sync.get(['cursor', 'enabled'], (result) => {
        if (result.cursor) currentSettings.cursor = result.cursor;
        if (result.enabled !== undefined) currentSettings.enabled = result.enabled;

        // Update UI
        masterToggle.checked = currentSettings.enabled;

        renderCursors();
        updateEnabledState();
    });
}

// Save settings
function saveSettings() {
    chrome.storage.sync.set(currentSettings);
}

// Toggle enabled state
function updateEnabledState() {
    const sections = document.querySelectorAll('.section:not(:first-of-type)');
    if (currentSettings.enabled) {
        sections.forEach(s => s.style.opacity = '1');
        sections.forEach(s => s.style.pointerEvents = 'auto');
    } else {
        sections.forEach(s => s.style.opacity = '0.5');
        sections.forEach(s => s.style.pointerEvents = 'none');
    }
}

// Render cursor gallery
function renderCursors() {
    cursorGrid.innerHTML = '';

    availableCursors.forEach((cursor) => {
        const cursorItem = document.createElement('div');
        cursorItem.className = 'cursor-item';
        if (cursor.file === currentSettings.cursor) {
            cursorItem.classList.add('active');
        }

        const img = document.createElement('img');
        img.src = `Image/cursor/${cursor.file}`;
        img.alt = cursor.name;
        img.className = 'cursor-preview';

        const name = document.createElement('div');
        name.className = 'cursor-name';
        name.textContent = cursor.name;

        cursorItem.appendChild(img);
        cursorItem.appendChild(name);

        cursorItem.addEventListener('click', () => {
            if (currentSettings.enabled) {
                selectCursor(cursor.file);
            }
        });

        cursorGrid.appendChild(cursorItem);
    });
}

// Select cursor
function selectCursor(cursorFile) {
    currentSettings.cursor = cursorFile;
    saveSettings();

    document.querySelectorAll('.cursor-item').forEach(item => {
        item.classList.remove('active');
    });

    const index = availableCursors.findIndex(c => c.file === cursorFile);
    if (index !== -1) {
        cursorGrid.children[index].classList.add('active');
    }
}

// Event Listeners
masterToggle.addEventListener('change', (e) => {
    currentSettings.enabled = e.target.checked;
    saveSettings();
    updateEnabledState();
});

resetBtn.addEventListener('click', () => {
    currentSettings = {
        cursor: 'arrow_classic.png',
        enabled: true
    };

    masterToggle.checked = true;

    saveSettings();
    renderCursors();
    updateEnabledState();
});

// Initialize
loadSettings();
