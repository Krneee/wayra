#!/usr/bin/env node
/**
 * update_city_photos.js
 * ─────────────────────
 * Fetches city-specific photos via the Pexels API.
 * Requests up to 80 results per query and picks the most relevant one.
 *
 * Usage:  node update_city_photos.js
 * Needs:  Node.js 18+  •  Countries_Cities.json in the same folder
 * Output: Countries_Cities.json (overwritten with updated photo URLs)
 */

const fs   = require("fs");
const path = require("path");

// ── Configuration ─────────────────────────────────────────────────────────────
const API_KEY     = "DwYitRZnuDkrwBrmLMJsIsHtn1OOORAfHxZwsCeDE5iOr97sq3IKVwn3";
const INPUT_FILE  = path.join(__dirname, "Countries_Cities.json");
const OUTPUT_FILE = path.join(__dirname, "Countries_Cities.json");

const DELAY_MS       = 400;   // 400ms per request = ~150 req/min (well under 200/hr limit)
const RETRY_DELAY_MS = 15000; // wait 15s on rate limit (429) before retrying
const MAX_RETRIES    = 3;
const CHECKPOINT     = 25;    // save progress every 25 cities
const RESULTS_PER_PAGE = 80;  // max allowed by Pexels — gives us the best pick
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Maps DB category names to Pexels-friendly search keywords.
 * Used in Tier 2 queries to get category-aware results.
 */
const CATEGORY_KEYWORDS = {
    "Beach":          "beach coast",
    "Nature":         "nature landscape",
    "Winter Sports":  "snow mountains",
    "Adventure":      "landscape",
    "Historical City":"old town architecture",
    "Culture":        "city architecture",
    "Metropolis":     "city skyline",
    "Gastronomy":     "city street",
    "Romantic":       "scenic view",
    "Luxury":         "city skyline",
    "Party":          "city night",
    "Shopping":       "city street",
    "Spiritual":      "temple",
    "Water Sports":   "coast water",
    "Architecture":   "architecture",
};

function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }

/**
 * Scores a photo result to find the most city-relevant image.
 * Prefers photos whose alt text or photographer description
 * contains the city name — avoiding generic country/landscape shots.
 */
function scorePhoto(photo, cityName) {
    const alt = (photo.alt || "").toLowerCase();
    const city = cityName.toLowerCase();
    let score = 0;

    // Strong signal: city name appears in the photo description
    if (alt.includes(city)) score += 10;

    // Prefer wider landscape-oriented photos (better for city thumbnails)
    if (photo.width > photo.height) score += 2;

    // Prefer larger photos (higher quality)
    if (photo.width >= 2000) score += 1;

    return score;
}

/**
 * Sends a single search request to the Pexels API.
 * Returns the best matching photo URL or null if nothing found.
 */
async function fetchFromPexels(query, cityName, attempt = 0) {
    const params = new URLSearchParams({
        query:    query,
        per_page: RESULTS_PER_PAGE,
        page:     1,
    });

    const url = `https://api.pexels.com/v1/search?${params}`;

    let res;
    try {
        res = await fetch(url, {
            headers: {
                "Authorization": API_KEY,
            },
        });
    } catch (e) {
        throw new Error(`Network error: ${e.message}`);
    }

    // Rate limit hit → wait and retry
    if (res.status === 429) {
        if (attempt < MAX_RETRIES) {
            console.log(`   ⏳ Rate limit hit, waiting ${RETRY_DELAY_MS / 1000}s...`);
            await sleep(RETRY_DELAY_MS * (attempt + 1));
            return fetchFromPexels(query, cityName, attempt + 1);
        }
        throw new Error(`Rate limit exceeded after ${MAX_RETRIES} retries`);
    }

    if (res.status === 400) return null; // bad query, try next tier
    if (!res.ok) throw new Error(`HTTP ${res.status}`);

    const data = await res.json();
    if (!data.photos || data.photos.length === 0) return null;

    // Score all results and pick the most relevant one
    const best = data.photos
        .map(p => ({ photo: p, score: scorePhoto(p, cityName) }))
        .sort((a, b) => b.score - a.score)[0].photo;

    // Use the large size for good quality without being too heavy
    return best.src.large2x || best.src.large || best.src.original;
}

/**
 * Tries multiple query tiers in order until a photo is found:
 *
 * Tier 1 — "City skyline"         → forces urban city-specific imagery
 * Tier 2 — "City + category hint" → uses the city's own category for context
 * Tier 3 — "City Country"         → broader country-level fallback
 * Tier 4 — "City" only            → last resort
 */
async function fetchPhoto(cityName, countryName, categories) {
    const primaryCategory = categories?.[0] || "";
    const categoryKeyword = CATEGORY_KEYWORDS[primaryCategory] || "city";

    const queries = [
        `${cityName} skyline`,
        `${cityName} ${categoryKeyword}`,
        `${cityName} ${countryName}`,
        cityName,
    ];

    for (const query of queries) {
        const url = await fetchFromPexels(query, cityName);
        await sleep(DELAY_MS); // always wait between requests regardless of result
        if (url) return url;
    }

    return null; // no photo found across all tiers
}

// ── Main ──────────────────────────────────────────────────────────────────────
async function main() {
    if (!fs.existsSync(INPUT_FILE)) {
        console.error("❌  Countries_Cities.json not found in script directory.");
        process.exit(1);
    }

    const db        = JSON.parse(fs.readFileSync(INPUT_FILE, "utf8"));
    const countries = db.data;
    const total     = countries.reduce((s, c) => s + c.cities.length, 0);

    // Worst case: 4 query tiers × 400ms × 391 cities ≈ 11 minutes
    const estMins = Math.ceil((total * 4 * DELAY_MS) / 60000);

    console.log(`📍  ${countries.length} countries · ${total} cities`);
    console.log(`🌐  Source: Pexels API (up to 80 results per query, best-pick scoring)`);
    console.log(`⏱   ~${estMins} minutes estimated (worst case)\n`);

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

            // Checkpoint: save progress periodically to avoid data loss on crash
            if (done % CHECKPOINT === 0) {
                fs.writeFileSync(OUTPUT_FILE, JSON.stringify(db, null, 2));
                console.log(`   💾  Checkpoint saved (${done}/${total})`);
            }
        }
    }

    // Final save
    fs.writeFileSync(OUTPUT_FILE, JSON.stringify(db, null, 2));

    console.log(`\n${"─".repeat(50)}`);
    console.log(`✅  Done!`);
    console.log(`   Updated  : ${updated}/${total}`);
    console.log(`   Skipped  : ${skipped} (no Pexels result)`);
    console.log(`   Errors   : ${errors}`);
    console.log(`📁  Saved to : ${OUTPUT_FILE}`);
}

main().catch(e => { console.error("Fatal:", e); process.exit(1); });