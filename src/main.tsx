// Fonts (only the weights the design uses): Bricolage Grotesque for headings,
// IBM Plex Sans for text and IBM Plex Mono for small labels and tags.
import '@fontsource/bricolage-grotesque/latin-600.css'
import '@fontsource/bricolage-grotesque/latin-800.css'
import '@fontsource/ibm-plex-sans/latin-400.css'
import '@fontsource/ibm-plex-sans/latin-500.css'
import '@fontsource/ibm-plex-sans/latin-600.css'
import '@fontsource/ibm-plex-sans/latin-700.css'
import '@fontsource/ibm-plex-mono/latin-400.css'
import '@fontsource/ibm-plex-mono/latin-500.css'
// Styles: tokens first (colours, fonts), then base, then each area.
import './styles/tokens.css'
import './styles/base.css'
import './styles/cosmos.css'
import './styles/ui.css'
import './styles/layout.css'
import './styles/ruler.css'
import './styles/home.css'
import './styles/pages.css'
import './styles/features.css'

import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Navigate, Route, Routes, useLocation, useParams } from 'react-router-dom'
import { Layout } from './components/layout/Layout'
import {
  LazyContact,
  LazyExperience,
  LazyHobbyProjects,
  LazyNotFound,
  LazyProjectDetail,
  LazyProjects,
  LazyResume,
} from './lib/routes'
import { Home } from './pages/Home'

/** Keeps old /projects and /projects/:slug links working (the page is now /work). */
function LegacyProjectsRedirect() {
  const { slug } = useParams()
  const { search, hash } = useLocation()
  const pathname = slug ? `/work/${encodeURIComponent(slug)}` : '/work'
  return <Navigate to={{ pathname, search, hash }} replace />
}

// ROUTES: add a page by creating it in src/pages and adding a line here (and in content/navigation.ts).
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="work" element={<LazyProjects />} />
          <Route path="work/:slug" element={<LazyProjectDetail />} />
          <Route path="hobby-projects" element={<LazyHobbyProjects />} />
          <Route path="experience" element={<LazyExperience />} />
          <Route path="resume" element={<LazyResume />} />
          <Route path="contact" element={<LazyContact />} />
          <Route path="projects/:slug?" element={<LegacyProjectsRedirect />} />
          <Route path="about" element={<Navigate to="/" replace />} />
          <Route path="*" element={<LazyNotFound />} />
        </Route>
      </Routes>
    </BrowserRouter>
  </StrictMode>,
)
