// Super Cursor Extension - Content Script
// Inject custom cursor styles and click effects

(function () {
    'use strict';

    let currentSettings = {
        cursor: 'arrow_classic.png',
        enabled: true
    };

    // Get extension URL for cursor images
    function getCursorUrl(filename) {
        return chrome.runtime.getURL(`Image/cursor/${filename}`);
    }

    // Inject CSS for custom cursors
    function injectCursorStyles() {
        const styleId = 'super-cursor-style';
        let style = document.getElementById(styleId);

        if (!currentSettings.enabled) {
            if (style) style.remove();
            return;
        }

        if (!style) {
            style = document.createElement('style');
            style.id = styleId;
        }

        const cursorUrl = getCursorUrl(currentSettings.cursor);
        const textUrl = getCursorUrl('text_cursor.png');
        const handUrl = getCursorUrl('hand_pointer.png');

        style.textContent = `
            /* 1. GLOBAL BASE: Apply to everything but allow specific overrides */
            html, body, * {
                cursor: url("${cursorUrl}") 4 4, auto !important;
            }

            /* 2. INTELLIGENT HAND: Target anything tagged as a pointer or naturally clickable */
            a, a *, 
            button, button *, 
            [role="button"], [role="button"] *, 
            [role="link"], [role="link"] *, 
            .btn, .btn *, 
            .button, .button *, 
            input[type="button"], input[type="submit"], input[type="reset"],
            select, label, label *, summary, [onclick], .clickable, .clickable *,
            [style*="cursor: pointer"], [style*="cursor:pointer"],
            [data-super-cursor="pointer"], [data-super-cursor="pointer"] * {
                cursor: url("${handUrl}") 12 0, pointer !important;
            }

            /* 3. INTELLIGENT TEXT: Target content areas and inputs */
            input:not([type="button"]):not([type="submit"]):not([type="reset"]):not([type="checkbox"]):not([type="radio"]):not([type="file"]):not([type="image"]),
            textarea, [contenteditable="true"], [role="textbox"], 
            h1, h2, h3, h4, h5, h6, p, span, li, b, i, strong, em, td, th,
            input[type="text"], input[type="search"], input[type="email"], 
            input[type="url"], input[type="password"], input[type="tel"], input[type="number"],
            [style*="cursor: text"], [style*="cursor:text"],
            [data-super-cursor="text"], [data-super-cursor="text"] * {
                cursor: url("${textUrl}") 8 16, text !important;
            }

            /* Click effect animation */
            .cursor-click-effect {
                position: fixed;
                width: 40px;
                height: 40px;
                border: 3px solid rgba(238, 77, 45, 0.8);
                border-radius: 50%;
                pointer-events: none;
                z-index: 2147483647;
                animation: cursor-click-ripple 0.3s ease-out forwards;
            }

            @keyframes cursor-click-ripple {
                0% { transform: scale(0.5); opacity: 1; border-color: rgba(238, 77, 45, 0.9); }
                100% { transform: scale(1.5); opacity: 0; border-color: rgba(238, 77, 45, 0.2); }
            }
        `;

        if (style.parentNode !== (document.head || document.documentElement)) {
            (document.head || document.documentElement).appendChild(style);
        }
    }

    const checkedElements = new WeakSet();

    // Intelligent Move Listener: Catch elements with pointer/text cursors defined in external CSS
    function handleMouseOver(e) {
        if (!currentSettings.enabled) return;

        const target = e.target;
        if (!target || target === document.documentElement || target === document.body) return;
        if (checkedElements.has(target)) return;

        checkedElements.add(target);

        // Quick check for explicit pointer/text attributes and common UX patterns
        const style = window.getComputedStyle(target);
        const cursor = style.cursor;

        if (cursor === 'pointer' || target.onclick || target.getAttribute('onclick')) {
            target.setAttribute('data-super-cursor', 'pointer');
        } else if (cursor === 'text') {
            target.setAttribute('data-super-cursor', 'text');
        } else {
            // Check class names for hint of clickability
            const className = target.className.toString();
            if (className.match(/(btn|button|clickable|link|nav-item|menu-item)/i)) {
                target.setAttribute('data-super-cursor', 'pointer');
            }
        }
    }

    // Periodic scanner for existing elements (initial load)
    function scanForClickables() {
        if (!currentSettings.enabled) return;

        const potentialHand = document.querySelectorAll('a, button, [onclick], .btn, .button, .clickable');
        potentialHand.forEach(el => {
            if (!el.hasAttribute('data-super-cursor')) {
                el.setAttribute('data-super-cursor', 'pointer');
            }
        });
    }

    // Create click effect (optimized)
    function createClickEffect(x, y) {
        if (!currentSettings.enabled) return;

        const effect = document.createElement('div');
        effect.className = 'cursor-click-effect';
        effect.style.left = (x - 20) + 'px';
        effect.style.top = (y - 20) + 'px';

        (document.body || document.documentElement).appendChild(effect);

        setTimeout(() => effect.remove(), 300);
    }

    // Event Listeners
    document.addEventListener('mousedown', (e) => {
        createClickEffect(e.clientX, e.clientY);
    }, { capture: true, passive: true });

    document.addEventListener('mouseover', handleMouseOver, { capture: true, passive: true });

    // Load settings from storage
    function loadSettings() {
        chrome.storage.sync.get(['cursor', 'enabled'], (result) => {
            if (result.cursor) currentSettings.cursor = result.cursor;
            if (result.enabled !== undefined) currentSettings.enabled = result.enabled;

            injectCursorStyles();
            scanForClickables();
        });
    }

    // Listen for storage changes
    chrome.storage.onChanged.addListener((changes, namespace) => {
        if (namespace === 'sync') {
            if (changes.cursor) currentSettings.cursor = changes.cursor.newValue;
            if (changes.enabled) currentSettings.enabled = changes.enabled.newValue;

            injectCursorStyles();
        }
    });

    // Initialize immediately
    loadSettings();

    // Re-inject on DOMContentLoaded
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => {
            injectCursorStyles();
            scanForClickables();
        });
    }

    // Re-inject styles when navigating (for SPAs)
    const observer = new MutationObserver(() => {
        if (currentSettings.enabled) {
            if (!document.getElementById('super-cursor-style')) {
                injectCursorStyles();
            }
            // scanForClickables(); // Optional: might be heavy if toggled often
        }
    });

    observer.observe(document.documentElement, {
        childList: true,
        subtree: false
    });

})();
