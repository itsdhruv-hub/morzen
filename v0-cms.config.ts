import { defineCollection, defineConfig } from 'v0-cms/config'
import { z } from 'zod'

const specification = z.object({
  name: z.string().min(1),
  detail: z.string().min(1),
  use: z.string().min(1),
})

export default defineConfig({
  collections: {
    products: defineCollection({
      label: 'Product divisions',
      body: false,
      titleField: 'title',
      schema: z.object({
        title: z.string().min(1),
        description: z.string().min(1),
        category: z.enum(['fasteners', 'fittings', 'connectors', 'frp']),
        order: z.number().int().min(1).max(4),
        label: z.string().min(1),
        image: z.string().min(1),
        standards: z.string().min(1),
        materials: z.string().min(1),
        specifications: z.array(specification).min(1),
        status: z.enum(['draft', 'published']).default('published'),
      }),
    }),
  },
})
