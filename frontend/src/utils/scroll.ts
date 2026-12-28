// Smoothly scrolls the long home page to one of its sections (they use the section name as their id).
export function scrollToSection(id: string) {
  document.getElementById(id)?.scrollIntoView?.({ behavior: 'smooth' })
}
