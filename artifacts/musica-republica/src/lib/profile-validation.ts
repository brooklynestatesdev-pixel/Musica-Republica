export const SOCIAL_URL_FIELDS = ['socialInstagram', 'socialFacebook', 'socialTwitter', 'socialTiktok',
  'youtubeUrl', 'spotifyUrl', 'appleMusicUrl', 'websiteUrl', 'soundcloudUrl', 'bandcampUrl',
  'patreonUrl', 'discordUrl', 'twitchUrl', 'mixcloudUrl', 'beatportUrl', 'reverbnationUrl'] as const

export function safeWebUrl(value: unknown): value is string {
  if (typeof value !== 'string' || value.length > 2048) return false
  if (value === '') return true
  try {
    const url = new URL(value)
    return ['https:', 'http:'].includes(url.protocol) && !url.username && !url.password
  } catch { return false }
}
export function validEmail(value: unknown): value is string {
  return typeof value === 'string' && value.length <= 254 && /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(value)
}
