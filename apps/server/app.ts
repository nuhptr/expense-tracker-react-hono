/**
 * Entrypoint modul Vercel yang mengekspor aplikasi Hono hasil composition root.
 */

import { createServerApplication } from "./application/create-server-application"

export type { ApiRoutes } from "./application/create-server-application"

const application = createServerApplication()

export default application
