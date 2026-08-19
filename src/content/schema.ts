import { z } from 'zod'

const CriterionSchema = z.object({
  id: z.string().min(1),
  label: z.string().min(1),
  description: z.string().min(1),
})

const BriefVersionSchema = z.object({
  version: z.string().regex(/^v\d+\.\d+\.\d+$/),
  publishedAt: z.string().datetime({ offset: true }),
  title: z.string().min(1),
  summary: z.string().min(1),
  brief: z.array(z.string().min(1)).min(1),
  acceptanceCriteria: z.array(CriterionSchema).min(1),
})

export const CategorySchema = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/),
  tabLabel: z.string().min(1),
  eyebrow: z.string().min(1),
  description: z.string().min(1),
  provenance: z.enum(['illustrative', 'recorded']),
  briefVersions: z.array(BriefVersionSchema).min(1),
})

const ModelSchema = z.object({
  role: z.string().min(1),
  name: z.string().min(1),
})

const HttpUrlSchema = z.string().url().refine((value) => {
  const protocol = new URL(value).protocol
  return protocol === 'http:' || protocol === 'https:'
}, 'URL must use HTTP or HTTPS')

const CostSchema = z.discriminatedUnion('kind', [
  z.object({ kind: z.literal('known'), amount: z.number().nonnegative(), currency: z.string().regex(/^[A-Z]{3}$/) }),
  z.object({ kind: z.literal('unknown') }),
])

const ThumbnailSchema = z.object({
  alt: z.string().min(1),
  surface: z.string().regex(/^#[0-9a-fA-F]{6}$/),
  ink: z.string().regex(/^#[0-9a-fA-F]{6}$/),
  accent: z.string().regex(/^#[0-9a-fA-F]{6}$/),
  motif: z.enum(['maze', 'routes', 'blocks']),
  label: z.string().min(1),
})

const ResultSchema = z.object({
  criterionId: z.string().min(1),
  status: z.enum(['pass', 'fail']),
  note: z.string().min(1),
})

const FaffSchema = z.object({
  version: z.string().min(1),
  config: z.string().min(1),
})

export const RunSchema = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/),
  name: z.string().min(1),
  categoryId: z.string().min(1),
  briefVersion: z.string().min(1),
  completedAt: z.string().datetime({ offset: true }),
  mode: z.enum(['faff', 'one-shot']),
  pairId: z.string().min(1).optional(),
  models: z.array(ModelSchema).min(1),
  harness: z.string().min(1),
  cost: CostSchema,
  thumbnail: ThumbnailSchema,
  repositoryUrl: HttpUrlSchema,
  artifactUrl: HttpUrlSchema.optional(),
  faff: FaffSchema.optional(),
  results: z.array(ResultSchema).min(1),
  provenance: z.enum(['illustrative', 'recorded']),
})

export type Criterion = z.infer<typeof CriterionSchema>
export type BriefVersion = z.infer<typeof BriefVersionSchema>
export type Category = z.infer<typeof CategorySchema>
export type Run = z.infer<typeof RunSchema>
export type RunMode = Run['mode']

export interface Content {
  categories: Category[]
  runs: Run[]
}

function duplicates(values: string[]) {
  return [...new Set(values.filter((value, index) => values.indexOf(value) !== index))]
}

export function validateContent(categoryInput: unknown[], runInput: unknown[]): Content {
  const categories = categoryInput.map((item) => CategorySchema.parse(item))
  const runs = runInput.map((item) => RunSchema.parse(item))
  const errors: string[] = []

  if (!categories.length) errors.push('At least one category is required')

  const duplicateCategoryIds = duplicates(categories.map((category) => category.id))
  const duplicateRunIds = duplicates(runs.map((run) => run.id))
  if (duplicateCategoryIds.length) errors.push(`Duplicate category IDs: ${duplicateCategoryIds.join(', ')}`)
  if (duplicateRunIds.length) errors.push(`Duplicate run IDs: ${duplicateRunIds.join(', ')}`)

  for (const category of categories) {
    const duplicateVersions = duplicates(category.briefVersions.map((brief) => brief.version))
    if (duplicateVersions.length) errors.push(`${category.id} repeats brief versions: ${duplicateVersions.join(', ')}`)

    for (const brief of category.briefVersions) {
      const duplicateCriteria = duplicates(brief.acceptanceCriteria.map((criterion) => criterion.id))
      if (duplicateCriteria.length) errors.push(`${category.id} ${brief.version} repeats criteria: ${duplicateCriteria.join(', ')}`)
    }
  }

  for (const run of runs) {
    const category = categories.find((candidate) => candidate.id === run.categoryId)
    const brief = category?.briefVersions.find((candidate) => candidate.version === run.briefVersion)

    if (!category) {
      errors.push(`${run.id} references missing category ${run.categoryId}`)
      continue
    }
    if (!brief) {
      errors.push(`${run.id} references missing brief ${run.categoryId}/${run.briefVersion}`)
      continue
    }

    if (run.mode === 'faff' && !run.faff) errors.push(`${run.id} is a faff run without faff details`)
    if (run.mode === 'one-shot' && run.faff) errors.push(`${run.id} is a one-shot with faff details`)

    const expected = brief.acceptanceCriteria.map((criterion) => criterion.id).sort()
    const actual = run.results.map((result) => result.criterionId).sort()
    if (new Set(actual).size !== actual.length || JSON.stringify(expected) !== JSON.stringify(actual)) {
      errors.push(`${run.id} results do not exactly cover ${run.categoryId}/${run.briefVersion}`)
    }
  }

  const pairs = new Map<string, Run[]>()
  for (const run of runs) {
    if (!run.pairId) continue
    pairs.set(run.pairId, [...(pairs.get(run.pairId) ?? []), run])
  }
  for (const [pairId, members] of pairs) {
    const modes = members.map((member) => member.mode).sort().join(',')
    const categoriesInPair = new Set(members.map((member) => member.categoryId))
    const versionsInPair = new Set(members.map((member) => member.briefVersion))
    const provenanceInPair = new Set(members.map((member) => member.provenance))
    if (members.length !== 2 || modes !== 'faff,one-shot') {
      errors.push(`${pairId} must contain exactly one faff run and one one-shot run`)
    }
    if (categoriesInPair.size !== 1 || versionsInPair.size !== 1) {
      errors.push(`${pairId} members must share a category and brief version`)
    }
    if (provenanceInPair.size !== 1) errors.push(`${pairId} members must share provenance`)
  }

  if (errors.length) throw new Error(`Invalid faff-lab content:\n${errors.join('\n')}`)

  return {
    categories: categories.sort((a, b) => a.tabLabel.localeCompare(b.tabLabel)),
    runs: sortRunsNewestFirst(runs),
  }
}

export function sortRunsNewestFirst(runs: Run[]) {
  return [...runs].sort((a, b) => {
    const dateDifference = Date.parse(b.completedAt) - Date.parse(a.completedAt)
    return dateDifference || a.id.localeCompare(b.id)
  })
}

export function getBrief(category: Category, version: string) {
  const brief = category.briefVersions.find((candidate) => candidate.version === version)
  if (!brief) throw new Error(`Missing brief ${category.id}/${version}`)
  return brief
}
