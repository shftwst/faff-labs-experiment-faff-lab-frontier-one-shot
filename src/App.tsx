import { Navigate, Route, Routes } from 'react-router-dom'
import { Shell } from './components/Shell'
import { content } from './content/load'
import { CategoryView } from './views/CategoryView'
import { CompareView } from './views/CompareView'

export function App() {
  return (
    <Shell>
      <Routes>
        <Route path="/" element={<Navigate to={`/category/${content.categories[0].id}`} replace />} />
        <Route path="/category/:categoryId" element={<CategoryView content={content} />} />
        <Route path="/compare/:pairId" element={<CompareView content={content} />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Shell>
  )
}
