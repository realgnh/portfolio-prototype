/** Human name for a page, used by the scene-cut slate between pages ("Work", "Contact", a project's title…). */
import { projects } from '../content/projects'

const names: Record<string, string> = {
  '/': 'Home',
  '/about': 'Home',
  '/work': 'Work',
  '/projects': 'Work',
  '/hobby-projects': 'Hobby projects',
  '/experience': 'Experience',
  '/resume': 'Résumé',
  '/contact': 'Contact',
}

const projectTitles = new Map(projects.map(item => [item.slug, item.title]))

export function sceneName(pathname: string) {
  if (names[pathname]) return names[pathname]
  const slug = pathname.match(/^\/(?:work|projects)\/([^/]+)/)?.[1]
  return (slug && projectTitles.get(slug)) || 'Not found'
}
