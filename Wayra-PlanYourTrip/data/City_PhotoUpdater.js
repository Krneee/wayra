#!/usr/bin/env node
/**
 * update_city_photos.js
 * ─────────────────────
 * Fetches city photos via Pixabay API (100 req/min limit).
 * Uses smart query strategies to ensure city-specific results.
 *
 * Usage:  node update_city_photos.js
 * Needs:  Node.js 18+  •  Countries_Cities.json in the same folder
 * Output: Countries_Cities.json (overwritten with updated photo URLs)
 */

const fs   = require("fs");
const path = require("path");

// ── Configuration ────────────────────────────────────────────────────────────
const API_KEY     = "55739593-088a185a95ff8f60c4eb5c91a";
const INPUT_FILE  = path.join(__dirname, "Countries_Cities.json");
const OUTPUT_FILE = path.join(__dirname, "Countries_Cities.json");

// Pixabay free tier: max 100 req/min → 650ms per request = ~92/min (safe buffer)
const DELAY_MS       = 650;
const RETRY_DELAY_MS = 12000; // wait 12s on rate limit before retrying
const MAX_RETRIES    = 3;
const CHECKPOINT     = 25;   // save progress every 25 cities
// ────────────────────────────────────────────────────────────────────────────

/**
 * Maps category names from the DB to useful English search keywords.
 * These are appended to the city name to get more specific results.
 */
const CATEGORY_KEYWORDS = {
    "Beach":         "beach coast",
    "Nature":        "landscape nature",
    "Winter Sports": "snow mountains ski",
    "Adventure":     "landscape adventure",
    "Historical City": "old town historic",
    "Culture":       "city architecture",
    "Metropolis":    "city skyline",
    "Gastronomy":    "city street",
    "Romantic":      "scenic view",
    "Luxury":        "city skyline",
    "Party":         "city nightlife",
    "Shopping":      "city street",
    "Spiritual":     "temple landmark",
    "Water Sports":  "bay coast water",
    "Architecture":  "architecture buildings",
};

function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }

/**
 * Builds smart search queries for a city using a tiered strategy:
 *
 * Tier 1 — City + "cityscape" or "skyline": forces urban/city-specific results
 * Tier 2 — City + primary category keyword: uses the city's own category for context
 * Tier 3 — City + country name: broad fallback
 * Tier 4 — City name only: last resort
 */
function buildQueries(cityName, countryName, categories) {
    // Pick the most visually descriptive category keyword
    const primaryCategory = categories?.[0] || "";
    const categoryKeyword = CATEGORY_KEYWORDS[primaryCategory] || "city";

    return [
        // Tier 1: most specific — forces city imagery
        `${cityName} cityscape`,
        // Tier 2: category-aware — helps with beaches, nature, temples etc.
        `${cityName} ${categoryKeyword}`,
        // Tier 3: broad country fallback
        `${cityName} ${countryName}`,
        // Tier 4: bare city name as last resort
        cityName,
    ];
}

/**
 * Fetches the best matching photo URL from Pixabay for a given query string.
 * Returns null if no results are found.
 */
async function fetchFromPixabay(query, attempt = 0) {
    const params = new URLSearchParams({
        key:         API_KEY,
        q:           query,
        image_type:  "photo",
        orientation: "horizontal",
        safesearch:  "true",
        per_page:    "5",
        order:       "popular",
        category:    "travel",
    });

    const url = `https://pixabay.com/api/?${params}`;

    let res;
    try {
        res = await fetch(url);
    } catch (e) {
        throw new Error(`Network error: ${e.message}`);
    }

    // Rate limit or server error → wait and retry
    if (res.status === 429 || res.status >= 500) {
        if (attempt < MAX_RETRIES) {
            await sleep(RETRY_DELAY_MS * (attempt + 1));
            return fetchFromPixabay(query, attempt + 1);
        }
        throw new Error(`HTTP ${res.status} after ${MAX_RETRIES} retries`);
    }

    // Bad request (e.g. special characters in query) → signal to try next query
    if (res.status === 400) return null;

    if (!res.ok) throw new Error(`HTTP ${res.status}`);

    const data = await res.json();
    if (!data.hits || data.hits.length === 0) return null;

    // Return the highest quality URL available
    return data.hits[0].largeImageURL;
}

/**
 * Tries each query tier in order until a photo is found.
 * Returns null if all tiers fail.
 */
async function fetchPhoto(cityName, countryName, categories) {
    const queries = buildQueries(cityName, countryName, categories);

    for (const query of queries) {
        const url = await fetchFromPixabay(query);
        // Always wait between requests regardless of result — each query
        // counts against the rate limit, so we treat every tier equally
        await sleep(700);
        if (url) return url;
    }

    return null; // No photo found across all tiers
}

// ── Main ────────────────────────────────────────────────────────────────────
async function main() {
    if (!fs.existsSync(INPUT_FILE)) {
        console.error("❌  Countries_Cities.json not found in script directory.");
        process.exit(1);
    }

    const db        = JSON.parse(fs.readFileSync(INPUT_FILE, "utf8"));
    const countries = db.data;
    const total     = countries.reduce((s, c) => s + c.cities.length, 0);
    // Worst case: 4 query tiers × 700ms × 391 cities = ~18 minutes
    const estMins = Math.ceil((total * 4 * 700) / 60000);

    console.log(`📍  ${countries.length} countries · ${total} cities`);
    console.log(`🌐  Source: Pixabay API (smart city-first queries)`);
    console.log(`⏱   ~${estMins} minutes estimated\n`);

    let done = 0, updated = 0, skipped = 0, errors = 0;

    for (const country of countries) {
        for (const city of country.cities) {
            done++;
            const label = `[${done}/${total}] ${city.name}, ${country.country}`;

            try {
                const url = await fetchPhoto(city.name, country.country, city.category);

                if (url) {
                    city.photo = url;
                    updated++;
                    console.log(`✅  ${label}`);
                } else {
                    skipped++;
                    console.log(`⚠️   ${label} — no image found, keeping original`);
                }
            } catch (e) {
                errors++;
                console.log(`❌  ${label} — ${e.message}`);
            }

            // Save a checkpoint every N cities to prevent data loss on crash
            if (done % CHECKPOINT === 0) {
                fs.writeFileSync(OUTPUT_FILE, JSON.stringify(db, null, 2));
                console.log(`   💾  Checkpoint saved (${done}/${total})`);
            }

            // Note: per-request delay is handled inside fetchPhoto (700ms per query tier)
            // so no additional delay is needed here
        }
    }

    // Final save
    fs.writeFileSync(OUTPUT_FILE, JSON.stringify(db, null, 2));

    console.log(`\n${"─".repeat(50)}`);
    console.log(`✅  Done!`);
    console.log(`   Updated  : ${updated}/${total}`);
    console.log(`   Skipped  : ${skipped} (no Pixabay result)`);
    console.log(`   Errors   : ${errors}`);
    console.log(`📁  Saved to : ${OUTPUT_FILE}`);
}

main().catch(e => { console.error("Fatal:", e); process.exit(1); });