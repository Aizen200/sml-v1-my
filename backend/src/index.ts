import { createApp } from './app.js'
import { config } from './config.js'
import { prisma } from './db.js'
import { closeSessions } from './lib/sessions.js'
import { startScheduler } from './lib/workflow.js'

const server = createApp().listen(config.PORT, () => {
  console.log(`SML API listening on http://localhost:${config.PORT}`)
})

/** publishes scheduled content when its time comes */
const stopScheduler = startScheduler()

/** Finish in-flight requests and release the database pool before exiting. */
async function shutdown(signal: string) {
  console.log(`${signal} received, shutting down`)
  stopScheduler()
  server.close(async () => {
    await closeSessions()
    await prisma.$disconnect()
    process.exit(0)
  })
  // idle keep-alive connections (browsers, the website) would otherwise hold close() open
  server.closeIdleConnections()
  // don't hang forever on a stuck connection
  setTimeout(() => process.exit(1), 10_000).unref()
}

process.on('SIGINT', () => void shutdown('SIGINT'))
process.on('SIGTERM', () => void shutdown('SIGTERM'))
