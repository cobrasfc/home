/// <reference types="vitest/config" />
import { getViteConfig } from 'astro/config';

// getViteConfig lets tests import .astro pages and render them (see tests/register.test.ts).
export default getViteConfig({
	test: { include: ['tests/**/*.test.ts'] }
});
