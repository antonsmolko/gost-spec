# Synthetic console checks

Copy this directory without node_modules outside the workspace. On Node 26 run
`npm ci --ignore-scripts`, `npm run check` and `npm test`. The lock selects
registry @gost-kit/common 0.9.0. In the disposable copy install
`npm install --ignore-scripts --save-exact @gost-kit/common@0.8.0` and repeat
the checks to verify the older consumer API. Keep the original lock unchanged.

The tests compare every argument and call from the published logger.error to
console.error. Only synthetic inputs are used. The module matches the complete
logging.ts example in the gost-logging TypeScript reference.
The repository check runs tests/integration/logging-recipe.test.ts to compare
the complete file with that example byte for byte.
