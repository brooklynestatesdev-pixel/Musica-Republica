// The timestamped device encoder passed real browser timing and full decode
// checks. It needs no server worker or durable output storage.
export const DEVICE_EXPORT_VERIFIED = true

// Passing media checks is not production activation approval. Keep the default
// closed on published instances, even if NODE_ENV was accidentally inherited.
export function deviceStudioEnabled(environment: {
  nodeEnv?: string; deployment?: string; enabled?: string
}) {
  if (!DEVICE_EXPORT_VERIFIED || environment.enabled === 'false') return false
  const published = environment.nodeEnv === 'production' || Boolean(environment.deployment)
  return !published || environment.enabled === 'true'
}
