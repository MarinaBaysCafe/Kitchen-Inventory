# Kitchen Inventory

Daily stock tracker. CI = OI + IN - OUT (TOTAL is included in the CSV). Press Enter to move down a column. OI carries over from the last CI. Red means OUT is more than TOTAL.

## Publish with GitHub Pages
1. Create a repository on GitHub (public on the free plan).
2. Add file > Upload files, then upload the contents of this folder (not the folder itself). Commit.
3. Settings > Pages > Deploy from a branch > main, /(root) > Save.
4. After a minute, open the link shown on that page.

## Data and sync
Signed out: records stay on the device. Signed in with Google: each user has their own records, synced across their devices.
To send one day to another user, use **Share record (JSON)**; they use **Open shared record**.

## Firebase setup (project mbc-data-e96f2)
1. Authentication > Sign-in method: turn on Google.
2. Authentication > Settings > Authorized domains: add yourname.github.io.
3. Firestore Database > Rules: ADD the block in `firestore-rules-snippet.txt` inside your existing rules. Do not replace them, other apps use them.

## Edit items
Tap **Edit list**. Add items with the form at the top (the category dropdown includes **+ Add new category…**). Tap an item or category to rename, move or delete it, then tap **Done editing**. Changes are saved on this device and included in backups. `items.js` is only the starting list.

## Units
In **Edit list**, pick a unit from the dropdown beside each item. **+ Add new unit…** creates one; **Manage units** adds or removes them. Units appear in the PDF, CSV and shared records.

## Branch and theme
Pick a branch from the dropdown (**+ Add branch…** creates one). It labels the PDF, CSV and shared records; all branches share one set of counts. The theme (System default, Light, Dark) is remembered on each device.

## PDF
**Save as PDF** downloads the whole inventory for the selected date on one Letter page, in two columns.

## Install as an app
Open the published https link (not the file on your computer).
- Android (Chrome): menu ⋮ > Add to Home screen > Install.
- iPhone or iPad (Safari): Share > Add to Home Screen.
- Computer (Chrome or Edge): click the install icon in the address bar.
