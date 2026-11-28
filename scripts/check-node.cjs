/*
 * Runs before dev, build, preview and tests. Stops with a clear message when the
 * installed Node.js is too old, instead of the confusing crash older versions give.
 * Written in plain, old-style JavaScript on purpose so it runs on any Node version.
 */
var parts = process.versions.node.split('.').map(Number)
var major = parts[0]
var minor = parts[1]
var patch = parts[2]

function atLeast(a, b, c) {
  return major > a || (major === a && (minor > b || (minor === b && patch >= c)))
}

// The build tools need Node 22.12+; the test tools need 22.22.2+ (or 24.15+).
var ok = (major === 22 && atLeast(22, 22, 2)) || (major === 24 && atLeast(24, 15, 0)) || major >= 25

if (!ok) {
  var line = '\n  ' + new Array(64).join('─') + '\n'
  console.error(
    line +
      '  Taskline needs Node.js 24 (or 22.22.2 and newer).\n' +
      '  You have Node.js ' + process.versions.node + ', which Taskline’s tools don’t support.\n\n' +
      '  Fix it in this folder with nvm (already set up on most Macs):\n\n' +
      '      nvm install        # reads .nvmrc and installs Node 24\n' +
      '      nvm use\n' +
      '      rm -rf node_modules && npm install\n' +
      '      npm run dev\n\n' +
      '  No nvm? Install the LTS version from https://nodejs.org\n' +
      line,
  )
  process.exit(1)
}
