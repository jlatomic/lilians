const modules = [
  '../../src/components/layout/Header',
  '../../src/components/layout/Footer',
  '../../src/components/layout/NavLinks',
  '../../src/components/layout/MobileMenu',
  '../../src/components/layout/CartIndicator',
  '../../src/components/layout/CartProvider',
  '../../src/components/layout/CookieConsent',
  '../../src/components/home/HeroSlider',
  '../../src/components/pages/PageBlocks',
  '../../src/components/gallery/Gallery',
  '../../src/components/forms/RegistroForm',
  '../../src/app/(frontend)/layout',
  '../../src/app/(frontend)/page',
]

for (const path of modules) {
  try {
    const mod = await import(path)
    console.log(path, '=>', typeof mod.default, Object.keys(mod).join(','))
  } catch (error) {
    console.log(path, '=> ERROR', (error as Error).message.slice(0, 200))
  }
}
