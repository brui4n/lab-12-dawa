"use client"

import { use, useEffect, useState, useCallback } from 'react'
import Link from 'next/link'

interface Book {
  id: string
  title: string
  description: string | null
  isbn: string | null
  publishedYear: number | null
  genre: string | null
  pages: number | null
}

interface Author {
  id: string
  name: string
  email: string
  bio: string | null
  nationality: string | null
  birthYear: number | null
  books: Book[]
}

interface AuthorStats {
  authorId: string
  authorName: string
  totalBooks: number
  firstBook: { title: string; year: number } | null
  latestBook: { title: string; year: number } | null
  averagePages: number
  genres: string[]
  longestBook: { title: string; pages: number } | null
  shortestBook: { title: string; pages: number } | null
}

export default function AuthorDetailPage({
  params
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = use(params)

  const [author, setAuthor] = useState<Author | null>(null)
  const [stats, setStats] = useState<AuthorStats | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Edit Author State
  const [isEditing, setIsEditing] = useState(false)
  const [editName, setEditName] = useState('')
  const [editEmail, setEditEmail] = useState('')
  const [editBio, setEditBio] = useState('')
  const [editNationality, setEditNationality] = useState('')
  const [editBirthYear, setEditBirthYear] = useState('')
  const [updatingAuthor, setUpdatingAuthor] = useState(false)
  const [editError, setEditError] = useState<string | null>(null)

  // Add Book State
  const [showAddBook, setShowAddBook] = useState(false)
  const [bookTitle, setBookTitle] = useState('')
  const [bookDesc, setBookDesc] = useState('')
  const [bookIsbn, setBookIsbn] = useState('')
  const [bookGenre, setBookGenre] = useState('')
  const [bookPages, setBookPages] = useState('')
  const [bookYear, setBookYear] = useState('')
  const [addingBook, setAddingBook] = useState(false)
  const [bookError, setBookError] = useState<string | null>(null)

  // Fetch Author Details and Stats (Memoized to prevent unnecessary re-renders)
  const loadData = useCallback(async () => {
    try {
      setLoading(true)
      const [authorRes, statsRes] = await Promise.all([
        fetch(`/api/authors/${id}`),
        fetch(`/api/authors/${id}/stats`)
      ])

      if (!authorRes.ok) {
        if (authorRes.status === 404) throw new Error('Autor no encontrado')
        throw new Error('Error al cargar datos del autor')
      }

      const authorData = await authorRes.json()
      setAuthor(authorData)

      // Initialize edit form
      setEditName(authorData.name)
      setEditEmail(authorData.email)
      setEditBio(authorData.bio || '')
      setEditNationality(authorData.nationality || '')
      setEditBirthYear(authorData.birthYear?.toString() || '')

      if (statsRes.ok) {
        const statsData = await statsRes.json()
        setStats(statsData)
      }
      
      setError(null)
    } catch (err: any) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [id])

  useEffect(() => {
    loadData()
  }, [loadData])

  // Handle Edit Author Submission
  const handleEditAuthor = async (e: React.FormEvent) => {
    e.preventDefault()
    setUpdatingAuthor(true)
    setEditError(null)

    if (!editName || !editEmail) {
      setEditError('Nombre y email son requeridos')
      setUpdatingAuthor(false)
      return
    }

    try {
      const res = await fetch(`/api/authors/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: editName,
          email: editEmail,
          bio: editBio || null,
          nationality: editNationality || null,
          birthYear: editBirthYear ? parseInt(editBirthYear, 10) : null
        })
      })

      const result = await res.json()
      if (!res.ok) throw new Error(result.error || 'Error al actualizar autor')

      setIsEditing(false)
      await loadData()
    } catch (err: any) {
      setEditError(err.message)
    } finally {
      setUpdatingAuthor(false)
    }
  }

  // Handle Add Book Submission
  const handleAddBook = async (e: React.FormEvent) => {
    e.preventDefault()
    setAddingBook(true)
    setBookError(null)

    if (!bookTitle) {
      setBookError('El título del libro es requerido')
      setAddingBook(false)
      return
    }

    try {
      const res = await fetch('/api/books', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: bookTitle,
          description: bookDesc || null,
          isbn: bookIsbn || null,
          genre: bookGenre || null,
          pages: bookPages ? bookPages.toString() : null,
          publishedYear: bookYear ? bookYear.toString() : null,
          authorId: id
        })
      })

      const result = await res.json()
      if (!res.ok) throw new Error(result.error || 'Error al agregar libro')

      // Reset book form
      setBookTitle('')
      setBookDesc('')
      setBookIsbn('')
      setBookGenre('')
      setBookPages('')
      setBookYear('')
      setShowAddBook(false)

      // Refresh Data
      await loadData()
    } catch (err: any) {
      setBookError(err.message)
    } finally {
      setAddingBook(false)
    }
  }

  // Handle Delete Book
  const handleDeleteBook = async (bookId: string) => {
    if (!confirm('¿Estás seguro de eliminar este libro?')) return

    try {
      const res = await fetch(`/api/books/${bookId}`, { method: 'DELETE' })
      const result = await res.json()
      if (!res.ok) throw new Error(result.error || 'Error al eliminar libro')
      
      await loadData()
    } catch (err: any) {
      alert(`Error: ${err.message}`)
    }
  }

  if (loading && !author) {
    return (
      <div className="flex flex-col flex-1 items-center justify-center py-20 space-y-4">
        <div className="h-12 w-12 rounded-full border-4 border-indigo-600 border-t-transparent animate-spin"></div>
        <p className="text-slate-400 text-sm font-mono animate-pulse">Cargando perfil del autor...</p>
      </div>
    )
  }

  if (error || !author) {
    return (
      <div className="rounded-2xl border border-red-500/20 bg-red-500/10 p-8 text-center space-y-4 max-w-xl mx-auto my-12">
        <h2 className="text-xl font-bold text-red-400">⚠️ Error al cargar información</h2>
        <p className="text-slate-400 text-sm">{error || 'El autor no existe.'}</p>
        <Link href="/" className="inline-flex rounded-xl bg-slate-900 border border-slate-800 hover:text-white px-4 py-2 text-xs font-bold text-slate-400 transition-colors">
          Volver al Dashboard
        </Link>
      </div>
    )
  }

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Navigation breadcrumb */}
      <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
        <Link href="/" className="hover:text-white transition-colors">Dashboard</Link>
        <span>/</span>
        <span className="text-slate-300">Detalle de Autor</span>
      </div>

      {/* Profile Header */}
      <div className="rounded-3xl border border-slate-800 bg-slate-900/20 p-8 sm:p-10 shadow-2xl backdrop-blur-xl relative overflow-hidden">
        <div className="absolute -right-16 -top-16 h-48 w-48 rounded-full bg-indigo-500/5 blur-3xl"></div>
        
        {!isEditing ? (
          <div className="flex flex-col sm:flex-row justify-between items-start gap-6">
            <div className="space-y-4 max-w-3xl">
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-3">
                  <h1 className="text-3xl sm:text-4xl font-black text-white">{author.name}</h1>
                  {(author.nationality || author.birthYear) && (
                    <span className="text-xs font-black uppercase tracking-wider text-indigo-400 bg-indigo-400/10 border border-indigo-400/20 px-3 py-1 rounded-full">
                      {author.nationality} {author.birthYear ? `(${author.birthYear})` : ''}
                    </span>
                  )}
                </div>
                <p className="text-sm font-semibold text-slate-400">{author.email}</p>
              </div>

              {author.bio ? (
                <p className="text-slate-300 text-sm sm:text-base leading-relaxed">{author.bio}</p>
              ) : (
                <p className="text-slate-500 text-xs italic">Sin biografía disponible.</p>
              )}
            </div>

            <button
              onClick={() => setIsEditing(true)}
              className="rounded-xl border border-slate-700 hover:border-white px-4 py-2.5 text-xs font-bold text-slate-300 hover:text-white transition-all self-start sm:self-auto shrink-0"
            >
              Editar Perfil
            </button>
          </div>
        ) : (
          <form onSubmit={handleEditAuthor} className="space-y-6">
            <h2 className="text-lg font-bold text-white">Editar Información Personal</h2>
            
            {editError && (
              <div className="rounded-xl bg-red-500/10 border border-red-500/20 p-3 text-xs font-semibold text-red-400">
                ⚠️ {editError}
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">Nombre Completo</label>
                <input
                  type="text"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="w-full rounded-xl border border-slate-800 bg-slate-950 p-3 text-sm text-white focus:border-indigo-500 focus:outline-none"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">Email</label>
                <input
                  type="email"
                  value={editEmail}
                  onChange={(e) => setEditEmail(e.target.value)}
                  className="w-full rounded-xl border border-slate-800 bg-slate-950 p-3 text-sm text-white focus:border-indigo-500 focus:outline-none"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">Biografía</label>
              <textarea
                value={editBio}
                onChange={(e) => setEditBio(e.target.value)}
                rows={3}
                className="w-full rounded-xl border border-slate-800 bg-slate-950 p-3 text-sm text-white focus:border-indigo-500 focus:outline-none resize-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">Nacionalidad</label>
                <input
                  type="text"
                  value={editNationality}
                  onChange={(e) => setEditNationality(e.target.value)}
                  className="w-full rounded-xl border border-slate-800 bg-slate-950 p-3 text-sm text-white focus:border-indigo-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">Año de Nacimiento</label>
                <input
                  type="number"
                  value={editBirthYear}
                  onChange={(e) => setEditBirthYear(e.target.value)}
                  className="w-full rounded-xl border border-slate-800 bg-slate-950 p-3 text-sm text-white focus:border-indigo-500 focus:outline-none"
                />
              </div>
            </div>

            <div className="flex gap-3 pt-2">
              <button
                type="submit"
                disabled={updatingAuthor}
                className="rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-5 py-2.5 text-xs font-bold text-white shadow-lg shadow-indigo-500/20 hover:brightness-110 disabled:opacity-50"
              >
                {updatingAuthor ? 'Guardando...' : 'Guardar Cambios'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsEditing(false)
                  setEditError(null)
                }}
                className="rounded-xl border border-slate-800 bg-slate-950 px-4 py-2.5 text-xs font-bold text-slate-400 hover:text-white"
              >
                Cancelar
              </button>
            </div>
          </form>
        )}
      </div>

      {/* Statistics Section */}
      {stats && (
        <div className="space-y-4">
          <h2 className="text-xl font-extrabold text-white">Estadísticas del Autor</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Total Libros */}
            <div className="rounded-2xl border border-slate-800 bg-slate-900/30 p-5 backdrop-blur-md">
              <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Libros Publicados</p>
              <p className="mt-1 text-3xl font-black text-white">{stats.totalBooks}</p>
            </div>

            {/* Promedio Páginas */}
            <div className="rounded-2xl border border-slate-800 bg-slate-900/30 p-5 backdrop-blur-md">
              <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Promedio de Páginas</p>
              <p className="mt-1 text-3xl font-black text-white">{stats.averagePages} <span className="text-xs font-medium text-slate-500">págs</span></p>
            </div>

            {/* Primer Libro */}
            <div className="rounded-2xl border border-slate-800 bg-slate-900/30 p-5 backdrop-blur-md">
              <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Primer Libro</p>
              {stats.firstBook ? (
                <div className="mt-1">
                  <p className="text-sm font-bold text-white line-clamp-1">{stats.firstBook.title}</p>
                  <p className="text-[10px] font-bold font-mono text-indigo-400 mt-0.5">Año: {stats.firstBook.year}</p>
                </div>
              ) : (
                <p className="mt-2 text-sm text-slate-600 italic">No disponible</p>
              )}
            </div>

            {/* Último Libro */}
            <div className="rounded-2xl border border-slate-800 bg-slate-900/30 p-5 backdrop-blur-md">
              <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Último Libro</p>
              {stats.latestBook ? (
                <div className="mt-1">
                  <p className="text-sm font-bold text-white line-clamp-1">{stats.latestBook.title}</p>
                  <p className="text-[10px] font-bold font-mono text-indigo-400 mt-0.5">Año: {stats.latestBook.year}</p>
                </div>
              ) : (
                <p className="mt-2 text-sm text-slate-600 italic">No disponible</p>
              )}
            </div>

            {/* Libro Más Largo */}
            <div className="rounded-2xl border border-slate-800 bg-slate-900/30 p-5 backdrop-blur-md md:col-span-2">
              <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Libro Más Extenso</p>
              {stats.longestBook ? (
                <div className="mt-1 flex justify-between items-baseline">
                  <p className="text-sm font-bold text-white line-clamp-1">{stats.longestBook.title}</p>
                  <span className="shrink-0 text-xs font-bold text-indigo-400 font-mono">{stats.longestBook.pages} páginas</span>
                </div>
              ) : (
                <p className="mt-2 text-sm text-slate-600 italic">No disponible</p>
              )}
            </div>

            {/* Libro Más Corto */}
            <div className="rounded-2xl border border-slate-800 bg-slate-900/30 p-5 backdrop-blur-md md:col-span-2">
              <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Libro Más Corto</p>
              {stats.shortestBook ? (
                <div className="mt-1 flex justify-between items-baseline">
                  <p className="text-sm font-bold text-white line-clamp-1">{stats.shortestBook.title}</p>
                  <span className="shrink-0 text-xs font-bold text-indigo-400 font-mono">{stats.shortestBook.pages} páginas</span>
                </div>
              ) : (
                <p className="mt-2 text-sm text-slate-600 italic">No disponible</p>
              )}
            </div>
          </div>

          {/* Genres List */}
          {stats.genres.length > 0 && (
            <div className="rounded-2xl border border-slate-800 bg-slate-900/10 p-5 flex flex-wrap items-center gap-3">
              <span className="text-[10px] font-black uppercase tracking-wider text-slate-500">Géneros escritos:</span>
              {stats.genres.map((genre) => (
                <span key={genre} className="text-xs font-bold text-slate-300 bg-slate-900 px-3 py-1 rounded-full border border-slate-800">
                  {genre}
                </span>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Books Section */}
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <h2 className="text-xl font-extrabold text-white">Libros de este Autor</h2>
          <button
            onClick={() => setShowAddBook(!showAddBook)}
            className="rounded-xl bg-indigo-600 px-4 py-2.5 text-xs font-bold text-white shadow-lg shadow-indigo-500/20 hover:bg-indigo-500 active:scale-[0.98] transition-all"
          >
            {showAddBook ? 'Ocultar Formulario' : '➕ Agregar Libro'}
          </button>
        </div>

        {/* Add Book Inline Form */}
        {showAddBook && (
          <div className="rounded-2xl border border-slate-800 bg-slate-900/30 p-6 shadow-xl backdrop-blur-md max-w-2xl">
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400 mb-4">Nuevo libro para {author.name}</h3>
            
            {bookError && (
              <div className="mb-4 rounded-xl bg-red-500/10 border border-red-500/20 p-3 text-xs font-semibold text-red-400">
                ⚠️ {bookError}
              </div>
            )}

            <form onSubmit={handleAddBook} className="space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">Título del Libro *</label>
                <input
                  type="text"
                  value={bookTitle}
                  onChange={(e) => setBookTitle(e.target.value)}
                  placeholder="El amor en los tiempos del cólera"
                  className="w-full rounded-xl border border-slate-800 bg-slate-950 p-3 text-sm text-white focus:border-indigo-500 focus:outline-none"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">Descripción</label>
                <textarea
                  value={bookDesc}
                  onChange={(e) => setBookDesc(e.target.value)}
                  placeholder="Detalles o sinopsis del libro..."
                  rows={2}
                  className="w-full rounded-xl border border-slate-800 bg-slate-950 p-3 text-sm text-white focus:border-indigo-500 focus:outline-none resize-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">Género</label>
                  <input
                    type="text"
                    value={bookGenre}
                    onChange={(e) => setBookGenre(e.target.value)}
                    placeholder="Novela"
                    className="w-full rounded-xl border border-slate-800 bg-slate-950 p-3 text-sm text-white focus:border-indigo-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">ISBN</label>
                  <input
                    type="text"
                    value={bookIsbn}
                    onChange={(e) => setBookIsbn(e.target.value)}
                    placeholder="978-0-307..."
                    className="w-full rounded-xl border border-slate-800 bg-slate-950 p-3 text-sm text-white focus:border-indigo-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">Páginas</label>
                  <input
                    type="number"
                    value={bookPages}
                    onChange={(e) => setBookPages(e.target.value)}
                    placeholder="350"
                    className="w-full rounded-xl border border-slate-800 bg-slate-950 p-3 text-sm text-white focus:border-indigo-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">Año Publicación</label>
                  <input
                    type="number"
                    value={bookYear}
                    onChange={(e) => setBookYear(e.target.value)}
                    placeholder="1985"
                    className="w-full rounded-xl border border-slate-800 bg-slate-950 p-3 text-sm text-white focus:border-indigo-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="submit"
                  disabled={addingBook}
                  className="rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-5 py-2.5 text-xs font-bold text-white shadow-lg shadow-indigo-500/20 hover:brightness-110 disabled:opacity-50"
                >
                  {addingBook ? 'Registrando...' : 'Registrar Libro'}
                </button>
                <button
                  type="button"
                  onClick={() => setShowAddBook(false)}
                  className="rounded-xl border border-slate-800 bg-slate-950 px-4 py-2.5 text-xs font-bold text-slate-400 hover:text-white"
                >
                  Cancelar
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Books List Grid */}
        {author.books.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-800 p-12 text-center text-slate-500 bg-slate-900/10">
            Este autor no tiene libros registrados todavía. ¡Usa el botón de arriba para agregar uno!
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {author.books.map((book) => (
              <div
                key={book.id}
                className="group rounded-2xl border border-slate-800/80 bg-slate-900/30 p-5 hover:bg-slate-900/60 hover:border-slate-700/80 transition-all duration-300 flex flex-col justify-between gap-4"
              >
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <h4 className="font-bold text-white group-hover:text-indigo-400 transition-colors text-base line-clamp-1">
                      {book.title}
                    </h4>
                    {book.genre && (
                      <span className="shrink-0 text-[9px] font-black uppercase tracking-wider text-slate-400 bg-slate-950 px-2 py-0.5 rounded border border-slate-800">
                        {book.genre}
                      </span>
                    )}
                  </div>
                  
                  {book.description && (
                    <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed">
                      {book.description}
                    </p>
                  )}
                  
                  <div className="flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-slate-500 pt-2 font-mono">
                    {book.publishedYear && <span>📅 Año: {book.publishedYear}</span>}
                    {book.pages && <span>📄 {book.pages} págs</span>}
                    {book.isbn && <span>🔑 ISBN: {book.isbn}</span>}
                  </div>
                </div>

                <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-900">
                  <button
                    onClick={() => handleDeleteBook(book.id)}
                    className="rounded-lg bg-red-500/10 border border-red-500/20 px-2.5 py-1 text-xs font-bold text-red-400 hover:bg-red-500 hover:text-white transition-all"
                  >
                    Eliminar
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
