import { NavLink } from 'react-router-dom'
import type { Category } from '../content/schema'

export function CategoryTabs({ categories }: { categories: Category[] }) {
  return (
    <nav className="category-tabs" aria-label="Task categories">
      {categories.map((category) => (
        <NavLink key={category.id} to={`/category/${category.id}`} className={({ isActive }) => isActive ? 'active' : undefined}>
          <span>{category.tabLabel}</span>
          <small>{category.briefVersions.length} brief {category.briefVersions.length === 1 ? 'version' : 'versions'}</small>
        </NavLink>
      ))}
    </nav>
  )
}
