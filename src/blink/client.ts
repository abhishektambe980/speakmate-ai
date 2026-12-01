import { createClient } from '@blinkdotnew/sdk'

export const blink = createClient({
  projectId: import.meta.env.VITE_BLINK_PROJECT_ID || 'speakmate-ai-614nusvj',
  publishableKey: import.meta.env.VITE_BLINK_PUBLISHABLE_KEY || 'blnk_pk_CI1qLJPrQIJ0CX08L8YFOeIm3wHSxunc',
  authRequired: false,
  auth: { mode: 'managed' },
})
