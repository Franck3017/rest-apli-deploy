const z = require('zod')

const movieSchema = z.object({
  title: z.string(),
  year: z.number().int().min(1888).max(new Date().getFullYear()),
  director: z.string(),
  plot: z.string().optional(),
  posterUrl: z.url(),
  backdropUrl: z.url(),
  rating: z.number().min(0).max(10),
  runtime: z.number().int(),
  genre: z.array(
    z.enum(['Horror', 'Science Fiction', 'Action', 'Fantasy', 'Comedy', 'Adventure', 'Drama', 'Bigraphy', 'Romance', 'Animation'])
  )
})

function generateSchama (object) {
  return movieSchema.safeParse(object)
}

function validatePartialMovie (object) {
  return movieSchema.partial().safeParse(object)
}
module.exports = {
  generateSchama,
  validatePartialMovie
}
