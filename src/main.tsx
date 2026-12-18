import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Route, Routes } from 'react-router'
import './index.css'
import Layout, { ScrollToTop } from '@/components/Layout'
import VersionSwitcher from '@/components/VersionSwitcher'
import Home from '@/pages/Home'
import ProjectPage from '@/pages/ProjectPage'
import LabFrequency from '@/pages/LabFrequency'
import HomeV3 from '@/pages/HomeV3'
import HomeV4 from '@/pages/HomeV4'
import HomeV5 from '@/pages/HomeV5'
import HomeV6 from '@/pages/HomeV6'
import HomeV7 from '@/pages/HomeV7'
import HomeV8 from '@/pages/HomeV8'
import CaseV8 from '@/pages/CaseV8'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter basename={import.meta.env.BASE_URL.replace(/\/$/, '')}>
      <ScrollToTop />
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="project/:slug" element={<ProjectPage />} />
        </Route>
        <Route path="lab" element={<LabFrequency />} />
        <Route path="v3" element={<HomeV3 />} />
        <Route path="v4" element={<HomeV4 />} />
        <Route path="v5" element={<HomeV5 />} />
        <Route path="v6" element={<HomeV6 />} />
        <Route path="v7" element={<HomeV7 />} />
        <Route path="v8" element={<HomeV8 />} />
        <Route path="v8/work/:slug" element={<CaseV8 />} />
      </Routes>
      <VersionSwitcher />
    </BrowserRouter>
  </StrictMode>,
)
