// Lets `node index.js` start the API, like a plain Express project.
//
// The server's code is TypeScript (src/index.ts), so tsx loads it directly and
// it always runs your current code. For production, use `npm run build` then
// `npm start`, which runs the compiled dist/index.js.
import { register } from 'tsx/esm/api'

register()
await import('./src/index.ts')
