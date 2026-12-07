# Bounce & Bank snippet

Give each cabinet a unique machine tag in the same Altspace world, such as BB1 or BB2. Tags are case-insensitive and accept up to 48 letters, digits, hyphens, or underscores, starting with a letter or digit. Keep the tag when updating a cabinet to retain its scoreboard. Put the cabinet on a level floor and leave space behind it for both stair flights. Set the position and Y rotation in the snippet Inspector. The cabinet uses its original scale and stays upright. The release includes Windows and Android bundles for Windows and standalone Quest.

The listing uses the permanent HTTPS URL for `loader.js`. The following example shows how the installed element is configured. Replace the example URL with the approved hosting address.

```html
<bs-snippet name="bounce-and-bank" title="Bounce &amp; Bank"
    script="https://example.com/bounce-and-bank/loader.js"
    position="0 0 0" rotation="0 0 0" machine="BB1">
  <bs-gizmo type="position" attribute="position"/>
</bs-snippet>
```

## Play

Climb to the upper landing. Enter three initials once, then slide the chip left or right and release it. Each round starts with five chips. Each hit through the moving bonus gate earns another chip. The front display shows the Top 5 and the player display tracks the current score and chips remaining. The game remembers initials for the same Altspace account.

World activation is checked for the host world. Each machine has its own leaderboard and active game. Saved initials carry between cabinets within a world. BOUNCE's BB1 uses the existing scoreboard and player profiles.

## Release an update

Build `BOUNCE Altspace Trajectory` and run **BOUNCE > Build Snippet Release** with Windows active and again with Android active. Copy the generated `Assets/WebRoot/script.js` as `game-<version>.js` alongside the loader. Copy the platform bundles beside it as `bounce-<version>-windows.bundle` and `bounce-<version>-android.bundle`.

Upload the complete version and verify the hosted files before changing `current.json` to `{"version":"v1.0.0"}` or the new version. A fresh instance reads that manifest without using a cached copy. Restart the world instance for a coordinated update. To roll back, point the manifest at the previous verified release. Keep the listing slug, loader address, placement settings, and data keys stable.

Before listing publicly, install in a private world, confirm the Windows and Quest builds can play, then switch the manifest to a second release. Start a fresh instance and check that code and cabinet update while placement, activation, initials, and scores persist.
