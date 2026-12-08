import { test as base } from '@playwright/test'

export { devices, expect } from '@playwright/test'
export type { APIRequestContext, Locator, Page } from '@playwright/test'

// PRI-571: el popup de promo de la portada es modal y sale a 1 s; deja inerte la página y taparía los clics de los demás
// specs. Aquí ya se vio en esta sesión. Solo e2e/promo-popup.spec.ts lo prueba, con @playwright/test directo.
export const test = base.extend({
  context: async ({ context }, use) => {
    await context.addInitScript(() => sessionStorage.setItem('serflow:promo-popup', '1'))
    await use(context)
  },
})
