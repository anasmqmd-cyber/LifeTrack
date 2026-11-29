import { Route, Routes } from 'react-router-dom'
import { Shell } from './components/Shell'
import { Gate } from './features/AuthGate'
import Home from './pages/Home'
import { Folder, Notes } from './pages/Notes'
import DiseasePage from './pages/Disease'
import { DrugPage, DrugsList } from './pages/Drugs'
import Labs from './pages/Labs'
import Search from './pages/Search'
import NewNote from './pages/NewNote'
import { DiseasesList, History, NotFound, Reminders, Review, Settings } from './pages/Misc'

export default function App() {
  return (
    <Gate>
    <Routes>
      <Route element={<Shell />}>
        <Route index element={<Home />} />
        <Route path="drugs" element={<DrugsList />} />
        <Route path="drugs/:id" element={<DrugPage />} />
        <Route path="notes" element={<Notes />} />
        <Route path="notes/:folder" element={<Folder />} />
        <Route path="labs" element={<Labs />} />
        <Route path="diseases" element={<DiseasesList />} />
        <Route path="diseases/:id" element={<DiseasePage />} />
        <Route path="history" element={<History />} />
        <Route path="reminders" element={<Reminders />} />
        <Route path="review" element={<Review />} />
        <Route path="search" element={<Search />} />
        <Route path="settings" element={<Settings />} />
        <Route path="new" element={<NewNote />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
    </Gate>
  )
}
