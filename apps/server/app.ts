/**
 * Entrypoint modul Vercel yang mengekspor aplikasi Hono hasil composition root.
 */

import { createServerApplication } from "./composition/create-server-application"

export type { ApiRoutes } from "./composition/create-server-application"

const application = createServerApplication()

export default application
