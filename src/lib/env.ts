/**
 * FILE: web/src/lib/env.ts
 * WHAT: Build-time flags such as DEMO_ENABLED.
 */
/**
 * Demo affordances (published credentials, on-screen email codes) are only
 * shown in local development or when the deployment explicitly opts in.
 */
export const DEMO_ENABLED =
  import.meta.env.DEV || import.meta.env.VITE_DEMO_MODE === 'true';
