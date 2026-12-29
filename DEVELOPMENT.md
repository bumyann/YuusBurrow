# Yuu’s Burrow

Serve the repository root with `python3 -m http.server 8044 --bind 127.0.0.1`. GitHub Pages can serve these static files directly. Keep paths relative for project sites. Font licenses are in fonts/.

## Burrow Quest

Pet the homepage footer rabbit three times or navigate to apps/burrow-quest/. This is discoverable by design. Anyone with the URL can open it. Keep defaults.json public-safe. Project links reference activity IDs and each project needs at least one activity. Preserve IDs when editing defaults. Existing browser libraries take priority over defaults.

Use Edit choices to export JSON before moving browsers or importing a replacement. Local storage belongs to the browser and origin. File storage may vary by browser or change if you move a file. Imports replace the library and history. Never commit personal exports or standalone builds.

Run `python3 tools/standalone.py ..` from the repository root for offline HTML previews. An optional second argument pointing to a private inventory JSON also produces a personal edition with a separate storage key. Keep the output directory private. The personal HTML embeds readable data.

## BurrowLabs

burrowlabs.html uses labs/app.js for collections and hash navigation. FAYEO3 offers a companion worksheet pending a release file. Downloads are generated in the browser. Text tidy processes drafts locally.

## Checks before publishing

- Try phone and desktop sizes in both themes. Check the rabbit entrance, manual choices, spin, project focus, optional third wheel, temporary exclusions and reduced motion.
- Start a session and reload to check history. Export and reimport in a fresh browser profile.
- Check Labs navigation, guide links, text cleanup, clipboard and downloaded text.
- Check homepage blog links on first load and via browser Back.

## Editorial workflow

Use Simulation Terminal in Notion as the source for Aeternum changes. Review an authorized export or connected page and publish only approved public excerpts. The site has no automatic sync or separate lore editor. Keep private links and credentials out of GitHub Pages. Owner publishing remains separate future work.

### BurrowLabs Notion import

From the project root, run `python3 tools/import_labs.py /path/to/export.zip` with Pandoc installed. The importer expects the December 2026 export structure. Review any changed paths, assets and page hierarchy before replacing the generated library. Keep the ZIP outside the site.

The browser reads labs/library.json and labs/faye.png. Each page contains its Markdown body for download, rendered prose and separate literal blocks for display and copying. Front matter stays out of downloads. The two unresolved Notion anchors stay in the private export. The Persona Lorebook page is intentionally unfinished. Review mature prompt material before publishing to a public audience.

Check both versions via #faye-v1/Overview and #faye-v2/Overview, including the five child links under V2. Confirm that each page's pre elements match the fenced text including trailing newlines. Regenerate offline previews after changes.
