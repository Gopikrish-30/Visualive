const express = require('express');
const cors = require('cors'); // Import CORS
const fs = require('fs');
const path = require('path');
const app = express();
const PORT = 3000;

// Middleware to parse JSON bodies
app.use(express.json());

// Enable CORS for all origins (Universal Localhost Support)
app.use(cors());

// Redirect root to example
app.get('/', (req, res) => {
    res.redirect('/example/index.html');
});

// Middleware to inject client-editor script
app.use((req, res, next) => {
    // Only intercept HTML requests
    if (req.path.endsWith('/') || req.path.endsWith('.html')) {
        const originalSend = res.send;
        res.send = function (body) {
            if (typeof body === 'string') {
                const scriptTag = '<script src="/public/client-editor.js"></script>';
                // Inject before </body> if it exists, otherwise append
                if (body.includes('</body>')) {
                    body = body.replace('</body>', `${scriptTag}</body>`);
                } else {
                    body += scriptTag;
                }
            }
            originalSend.call(this, body);
        };
    }
    next();
});

// Serve static files from current directory
app.use(express.static(path.join(__dirname, '.')));

const { updateStyle, findFileForSelector } = require('./style-processor');

// API Endpoint to update styles
app.post('/api/update-style', async (req, res) => {
    const { selector, property, value } = req.body;

    if (!selector || !property || !value) {
        return res.status(400).json({ success: false, message: 'Missing required fields' });
    }

    try {
        // Dynamic search for the file containing the selector
        let targetFile = await findFileForSelector(__dirname, selector);

        if (!targetFile) {
            // Fallback: If not found, maybe create it or use a default?
            // For MVP, lets just default to the first CSS file found or 'style.css' if it exists.
            // Or just error out for safety.
            console.log(`Selector ${selector} not found in any file. Defaulting to example/style.css for demo.`);
            targetFile = path.join(__dirname, 'example', 'style.css');
        }

        console.log(`Updating ${selector} in ${targetFile}`);
        await updateStyle(targetFile, selector, 'margin-left', value);
        res.json({ success: true, message: 'Style updated successfully' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: 'Failed to update style', error: err.message });
    }
});

app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
    console.log('Open an HTML file to see the injected editor script.');
});
