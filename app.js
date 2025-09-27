const express = require('express')
const cors = require('cors')

const movies = require('./movies.json')
const app = express()
const { generateSchama, validatePartialMovie } = require('./schema/movies.js')
app.disable('x-powered-by')
app.use(express.json())
app.use(cors({
  origin: (origin, callback) => {
    const ACCEPTED_ORIGIN = [
      'http://localhost:8080',
      'http://localhost:3000'
    ]

    if (ACCEPTED_ORIGIN.includes(origin)) {
      return callback(null, true)
    }

    if (!origin) {
      return callback(null, true)
    }

    return callback(new Error('Hubo un error'))
  }
}))

app.get('/', (req, res) => {
  res.send({ message: 'Hello World' })
})

app.get('/movies', (req, res) => {
  // const origin = req.header('origin')

  // if (ACCEPTED_ORIGIN.includes(origin) || !origin) {
  //   res.header('Access-Control-Allow-Origin', origin)
  // }

  const { genre } = req.query

  if (genre) {
    const filteredMovies = movies.filter(
      movie => movie.genre.some(g => g.toLowerCase() === genre.toLowerCase())
      // movie => movie.genre.includes(genre)
    )
    return res.json(filteredMovies)
  }

  res.json(movies)
})

app.get('/movies/:id', (req, res) => {
  const { id } = req.params
  const movie = movies.find((movie) => movie.id === id)

  if (movie) return res.json(movie)

  res.status(404).json({ message: 'Movie not found' })
})

app.post('/movies', (req, res) => {
  const result = generateSchama(req.body)

  if (result.error) {
    return res.status(422).json({ error: JSON.parse(result.error.message) })
  }

  const newMovie = {
    id: crypto.randomUUID(),
    ...result.data
  }

  movies.push(newMovie)
  res.status(201).json(newMovie)
})

app.patch('/movies/:id', (req, res) => {
  const result = validatePartialMovie(req.body)

  if (!result.success) {
    return res.status(404).json({ error: JSON.parse(result.data.error) })
  }

  const { id } = req.params

  const findMovieByIndex = movies.findIndex(movie => movie.id === id)

  if (findMovieByIndex === -1) {
    return res.status(404).json({ error: `La pelicula con el ${id} no se ha encontrado` })
  }

  const updateMovies = {
    ...movies[findMovieByIndex],
    ...result.data
  }

  movies[findMovieByIndex] = updateMovies

  return res.json(updateMovies)
})

app.delete('/movies/:id', (req, res) => {
  // const origin = req.header('origin')

  // if (ACCEPTED_ORIGIN.includes(origin) || !origin) {
  //   res.header('Access-Control-Allow-Origin', origin)
  // }

  const { id } = req.params

  const findMovieByIndex = movies.findIndex(movie => movie.id === id)

  if (findMovieByIndex === -1) {
    return res.status(204).json({ error: movies.message.error })
  }

  movies.splice(findMovieByIndex, 1)

  return res.json({ message: 'Movie deleted' })
})

// app.options('/movies/:id', (req, res) => {
//   const origin = req.header('origin')

//   if (ACCEPTED_ORIGIN.includes(origin) || !origin) {
//     res.header('Access-Control-Allow-Origin', origin)
//     res.header('Access-Control-Allow-Methods', 'GET, POST, PATCH, DELETE')
//   }

//   res.send(200)
// })

app.use((req, res) => {
  res.status(404).json({ message: 'Not found' })
})

const PORT = process.env.PORT ?? 3000

app.listen(PORT, () => {
  console.log(`Server started at http://localhost:${PORT}`)
})
