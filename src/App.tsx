import { Route, Routes } from 'react-router'
import { Shell } from './components/Shell.tsx'
import { ArenaPage } from './pages/ArenaPage.tsx'
import { GlossaryPage } from './pages/GlossaryPage.tsx'
import { HomePage } from './pages/HomePage.tsx'
import { LessonPage, ReferencePage } from './pages/LessonPage.tsx'
import { MapPage } from './pages/MapPage.tsx'
import { ModulePage } from './pages/ModulePage.tsx'
import { QuizPage } from './pages/QuizPage.tsx'

export default function App() {
  return (
    <Routes>
      <Route element={<Shell />}>
        <Route index element={<HomePage />} />
        <Route path="map" element={<MapPage />} />
        <Route path="arena" element={<ArenaPage />} />
        <Route path="glossary" element={<GlossaryPage />} />
        <Route path="reference/:slug" element={<ReferencePage />} />
        <Route path="learn/:moduleId" element={<ModulePage />} />
        <Route path="learn/:moduleId/quiz" element={<QuizPage />} />
        <Route path="learn/:moduleId/:lessonId" element={<LessonPage />} />
        <Route path="*" element={<div className="page"><h1 className="serif">That page is not on Systemmaxxing.</h1></div>} />
      </Route>
    </Routes>
  )
}
