// @ts-check
import { defineConfig } from 'astro/config';

// ── Custom domain ───────────────────────────────────────────────
// Leave empty to publish at https://ivybenson.github.io/gummygutshop/
// Set to your domain (e.g. 'gummygutshop.com') once DNS is pointed at GitHub.
const CUSTOM_DOMAIN = 'gummygutsshop.com';

export default defineConfig(
  CUSTOM_DOMAIN
    ? { site: `https://${CUSTOM_DOMAIN}`, base: '/' }
    : { site: 'https://ivybenson.github.io', base: '/gummygutshop' }
);
