const fs = require('fs').promises;
const path = require('path');
const postcss = require('postcss');

async function updateStyle(cssFilePath, selector, property, value) {
    try {
        console.log(`Processing update for ${cssFilePath}: ${selector} { ${property}: ${value} }`);

        let css = '';
        try {
            css = await fs.readFile(cssFilePath, 'utf8');
        } catch (err) {
            // If file doesn't exist, start empty? 
            // For now assume it exists or throw
            console.error(`Error reading file ${cssFilePath}:`, err);
            throw err;
        }

        const result = await postcss([]).process(css, { from: cssFilePath });
        const root = result.root;
        let updated = false;

        root.walkRules(rule => {
            // Simple selector matching for MVP
            if (rule.selector === selector) {
                let found = false;
                rule.walkDecls(property, decl => {
                    decl.value = value;
                    found = true;
                });

                if (!found) {
                    rule.append({ prop: property, value: value });
                }
                updated = true;
                return false; // Stop iteration
            }
        });

        if (!updated) {
            console.log('Selector not found, appending new rule.');
            // Append new rule
            const newRule = postcss.rule({ selector: selector });
            newRule.append({ prop: property, value: value });
            root.append(newRule);
        }

        const newCss = root.toString();
        await fs.writeFile(cssFilePath, newCss);
        console.log('CSS updated successfully.');
        return true;

    } catch (error) {
        console.error('Error updating style:', error);
        throw error;
    }
}

// Helper to recursively find CSS files
async function findCssFiles(dir) {
    let results = [];
    const list = await fs.readdir(dir, { withFileTypes: true });
    for (const file of list) {
        const fullPath = path.join(dir, file.name);
        if (file.isDirectory()) {
            if (file.name !== 'node_modules' && file.name !== '.git') {
                results = results.concat(await findCssFiles(fullPath));
            }
        } else if (file.name.endsWith('.css')) {
            results.push(fullPath);
        }
    }
    return results;
}

// Find which file contains the selector
async function findFileForSelector(rootPath, selector) {
    const files = await findCssFiles(rootPath);
    for (const file of files) {
        const css = await fs.readFile(file, 'utf8');
        try {
            const result = await postcss([]).process(css, { from: file });
            let found = false;
            result.root.walkRules(rule => {
                if (rule.selector === selector) {
                    found = true;
                    return false; // Stop
                }
            });
            if (found) return file;
        } catch (e) {
            console.warn(`Failed to parse ${file}:`, e.message);
        }
    }
    return null;
}

module.exports = { updateStyle, findFileForSelector };
