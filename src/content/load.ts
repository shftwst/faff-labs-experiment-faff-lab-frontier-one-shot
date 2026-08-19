import type { Category, Content, Run } from './schema'
import { validateContent } from './schema'

type JsonModule<T extends object> = { default: T } | T

const categoryModules = import.meta.glob<JsonModule<Category>>('../../data/categories/*.json', { eager: true })
const runModules = import.meta.glob<JsonModule<Run>>('../../data/runs/*.json', { eager: true })

function values<T extends object>(modules: Record<string, JsonModule<T>>) {
  return Object.values(modules).map((module) => ('default' in module ? module.default : module))
}

export const content: Content = validateContent(values(categoryModules), values(runModules))
