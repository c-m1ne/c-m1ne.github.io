import { HashRouter, Route, Routes } from 'react-router-dom'
import { Shell } from './components/Shell'
import { DocPage } from './pages/DocPage'
import { Home } from './pages/Home'
import { NotFound } from './pages/NotFound'
import { Pipeline } from './pages/Pipeline'
import { Resume } from './pages/Resume'

// GitHub Pages는 새로고침할 때 서버가 /pipeline 같은 주소를 모르기 때문에 해시 주소(#/pipeline)를 쓴다
export default function App() {
  return (
    <HashRouter>
      <Routes>
        <Route element={<Shell />}>
          <Route index element={<Home />} />
          <Route path="pipeline" element={<Pipeline />} />
          <Route path="resume" element={<Resume />} />
          <Route path="doc/:id" element={<DocPage />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </HashRouter>
  )
}
