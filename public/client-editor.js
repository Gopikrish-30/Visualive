(function () {
    // Debug Panel
    const debugPanel = document.createElement('div');
    debugPanel.style.position = 'fixed';
    debugPanel.style.bottom = '10px';
    debugPanel.style.right = '10px';
    debugPanel.style.background = 'rgba(0,0,0,0.8)';
    debugPanel.style.color = 'lime';
    debugPanel.style.padding = '10px';
    debugPanel.style.fontFamily = 'monospace';
    debugPanel.style.fontSize = '12px';
    debugPanel.style.zIndex = '10000';
    debugPanel.style.pointerEvents = 'none';
    debugPanel.innerText = 'Visual Editor: Active';
    document.body.appendChild(debugPanel);

    function updateDebug(msg) {
        debugPanel.innerText = `Visual Editor: ${msg}`;
    }

    // console.log('Visual Editor Loaded');
    // alert('Visual Editor Loaded! (Press OK to start)'); // Debug check

    let activeElement = null;
    let isDragging = false;
    let startX = 0;
    let startMarginLeft = 0;
    let overlay = null;

    // Create overlay for selection
    function createOverlay() {
        overlay = document.createElement('div');
        overlay.style.position = 'absolute';
        overlay.style.border = '2px solid #007bff';
        overlay.style.backgroundColor = 'rgba(0, 123, 255, 0.1)';
        overlay.style.pointerEvents = 'none'; // Click through
        overlay.style.zIndex = '9999';
        overlay.style.display = 'none';
        document.body.appendChild(overlay);
    }

    createOverlay();

    function updateOverlay(el) {
        if (!el || !overlay) {
            overlay.style.display = 'none';
            return;
        }
        const rect = el.getBoundingClientRect();
        overlay.style.top = (rect.top + window.scrollY) + 'px';
        overlay.style.left = (rect.left + window.scrollX) + 'px';
        overlay.style.width = rect.width + 'px';
        overlay.style.height = rect.height + 'px';
        overlay.style.display = 'block';
    }

    // Toggle Edit Mode (simple check for now, can be a button later)
    let editMode = true; // Default enabled for MVP

    document.addEventListener('mouseover', (e) => {
        if (!editMode || isDragging) return;
        if (e.target === document.body || e.target === document.documentElement) return;

        // Only target the box for now to avoid confusion
        if (e.target.classList.contains('box') || e.target.id === 'box-1') {
            activeElement = e.target;
            updateOverlay(activeElement);
            updateDebug(`Active: ${activeElement.tagName}#${activeElement.id}`);
        } else {
            // Optional: clear active element if we mouse out?
            // For now let's keep it sticky or clear it?
            // activeElement = null;
            // updateOverlay(null);
        }
    });

    document.addEventListener('mousedown', (e) => {
        if (!editMode || !activeElement) return;

        // Ensure we are clicking the active element
        if (e.target !== activeElement && !activeElement.contains(e.target)) {
            return;
        }

        // Always prevent default if we are hovering a draggable element to stop text selection
        e.preventDefault();

        if (e.shiftKey) {
            isDragging = true;
            startX = e.clientX;
            const style = window.getComputedStyle(activeElement);
            startMarginLeft = parseInt(style.marginLeft, 10) || 0;
            updateDebug(`Dragging: ${startMarginLeft}px`);
            activeElement.style.cursor = 'grabbing';
        } else {
            updateDebug('Hold SHIFT to drag!');
        }
    });

    document.addEventListener('mousemove', (e) => {
        if (!isDragging || !activeElement) return;

        const dx = e.clientX - startX;
        const newMargin = startMarginLeft + dx;

        // Visual update
        activeElement.style.marginLeft = newMargin + 'px';
        updateDebug(`Dragging: ${newMargin}px`);
        updateOverlay(activeElement);
    });

    document.addEventListener('mouseup', async (e) => {
        if (!isDragging) return;
        isDragging = false;

        if (activeElement) {
            activeElement.style.cursor = 'grab';
            updateDebug(`Saved: ${activeElement.style.marginLeft}`);

            // Send to server
            // We need a way to identify the element. For MVP, we'll try to rely on class name or ID.
            // Simplified: Require ID for MVP or send a simple selector.
            const selector = getUniqueSelector(activeElement);
            if (selector) {
                await sendUpdate(selector, activeElement.style.marginLeft);
            } else {
                updateDebug('Error: Could not identify element');
            }
        }
    });

    function getUniqueSelector(el) {
        if (el.id) return '#' + el.id;
        if (el.className) return '.' + el.className.split(' ').join('.');
        return el.tagName.toLowerCase(); // Very weak fallback
    }

    async function sendUpdate(selector, newValue) {
        try {
            updateDebug('Sending update...');
            // Use absolute URL for the agent server
            const AGENT_URL = 'http://localhost:3000';
            const response = await fetch(`${AGENT_URL}/api/update-style`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    selector: selector,
                    property: 'margin-left',
                    value: newValue
                })
            });
            const data = await response.json();
            if (data.success) {
                updateDebug(`Server: ${data.message}`);
            } else {
                updateDebug(`Err: ${data.error || data.message}`);
                console.error('Server Error Details:', data);
            }
        } catch (err) {
            console.error('Failed to update style:', err);
            updateDebug(`Error: ${err.message}`);
        }
    }

})();
