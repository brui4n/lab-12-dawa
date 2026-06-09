"use client"

import { useEffect, useState, useCallback } from 'react'
import Link from 'next/link'

interface Author {
  id: string
  name: string
  email: string
}

interface Book {
  id: string
  title: string
  description: string | null
  isbn: string | null
  publishedYear: number | null
  genre: string | null
  pages: number | null
  authorId: string
  createdAt: string
  author: {
    id: string
    name: string
    email: string
  }
}

const GENRES = [
  'Novela',
  'Cuento',
  'Poesía',
  'Drama',
  'Ensayo',
  'Ciencia Ficción',
  'Fantasía',
  'Terror',
  'Historia',
  'Biografía',
  'Periodismo',
  'Misterio',
  'Policial',
  'Otros'
]

export default function BooksDirectory() {
  // Books List and Pagination State
  const [books, setBooks] = useState<Book[]>([])
  const [loading, setLoading] = useState(true)
  const [totalResults, setTotalResults] = useState(0)
  const [totalPages, setTotalPages] = useState(1)

  // Authors List (for selectors)
  const [authors, setAuthors] = useState<Author[]>([])

  // Search & Filter State
  const [search, setSearch] = useState('')
  const [selectedGenre, setSelectedGenre] = useState('')
  const [selectedAuthorId, setSelectedAuthorId] = useState('')
  const [sortBy, setSortBy] = useState('createdAt')
  const [order, setOrder] = useState('desc')
  const [page, setPage] = useState(1)

  // Form State (for Create/Edit)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [isbn, setIsbn] = useState('')
  const [publishedYear, setPublishedYear] = useState('')
  const [genre, setGenre] = useState('')
  const [pages, setPages] = useState('')
  const [authorId, setAuthorId] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)

  // Fetch Authors list
  const fetchAuthors = async () => {
    try {
      const res = await fetch('/api/authors')
      if (res.ok) {
        const data = await res.json()
        setAuthors(data)
      }
    } catch (err) {
      console.error('Error al cargar autores:', err)
    }
  }

  // Fetch Books with Search and Filters (Memoized to prevent unnecessary re-renders)
  const fetchBooks = useCallback(async () => {
    try {
      setLoading(true)
      
      const queryParams = new URLSearchParams()
      if (search.trim()) queryParams.append('search', search)
      if (selectedGenre) queryParams.append('genre', selectedGenre)
      
      if (selectedAuthorId) {
        // Resolve author name to filter by authorName
        const authorObj = authors.find(a => a.id === selectedAuthorId)
        if (authorObj) queryParams.append('authorName', authorObj.name)
      }
      
      queryParams.append('sortBy', sortBy)
      queryParams.append('order', order)
      queryParams.append('page', page.toString())
      queryParams.append('limit', '8')

      const res = await fetch(`/api/books/search?${queryParams.toString()}`)
      if (!res.ok) throw new Error('Error al buscar libros')
      const data = await res.json()
      
      setBooks(data.data)
      setTotalResults(data.pagination.total)
      setTotalPages(data.pagination.totalPages)
    } catch (err) {
      console.error('Error al buscar libros:', err)
    } finally {
      setLoading(false)
    }
  }, [search, selectedGenre, selectedAuthorId, sortBy, order, page, authors])

  // Load Authors on mount
  useEffect(() => {
    fetchAuthors()
  }, [])

  // Load Books when filters change
  useEffect(() => {
    fetchBooks()
  }, [fetchBooks])

  // Handle Search Input Debounce (reset to page 1)
  const handleFilterChange = () => {
    setPage(1)
  }

  // Handle Form Submit (Create or Edit)
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitting(true)
    setFormError(null)

    if (!title || !authorId) {
      setFormError('El título y el autor son requeridos')
      setSubmitting(false)
      return
    }

    const payload = {
      title,
      description: description || null,
      isbn: isbn || null,
      publishedYear: publishedYear ? publishedYear.toString() : null,
      genre: genre || null,
      pages: pages ? pages.toString() : null,
      authorId
    }

    try {
      let url = '/api/books'
      let method = 'POST'

      if (editingId) {
        url = `/api/books/${editingId}`
        method = 'PUT'
      }

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      })

      const result = await res.json()

      if (!res.ok) {
        throw new Error(result.error || 'Error al guardar libro')
      }

      resetForm()
      await fetchBooks()
    } catch (err: any) {
      setFormError(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  // Handle Delete Book
  const handleDelete = async (id: string) => {
    if (!confirm('¿Estás seguro de eliminar este libro?')) return

    try {
      const res = await fetch(`/api/books/${id}`, {
        method: 'DELETE'
      })
      const result = await res.json()

      if (!res.ok) {
        throw new Error(result.error || 'Error al eliminar libro')
      }

      await fetchBooks()
      if (editingId === id) resetForm()
    } catch (err: any) {
      alert(`Error: ${err.message}`)
    }
  }

  // Set Book for Editing
  const startEdit = (book: Book) => {
    setEditingId(book.id)
    setTitle(book.title)
    setDescription(book.description || '')
    setIsbn(book.isbn || '')
    setPublishedYear(book.publishedYear?.toString() || '')
    setGenre(book.genre || '')
    setPages(book.pages?.toString() || '')
    setAuthorId(book.authorId)
    setFormError(null)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const resetForm = () => {
    setEditingId(null)
    setTitle('')
    setDescription('')
    setIsbn('')
    setPublishedYear('')
    setGenre('')
    setPages('')
    setAuthorId('')
    setFormError(null)
  }

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-slate-900 via-violet-950 to-slate-900 border border-slate-800/80 p-8 sm:p-12 shadow-2xl">
        <div className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-violet-500/10 blur-3xl"></div>
        <div className="absolute -left-10 -bottom-10 h-40 w-40 rounded-full bg-indigo-500/10 blur-3xl"></div>
        <div className="relative z-10 max-w-2xl space-y-4">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-violet-400/10 px-3 py-1 text-xs font-bold text-violet-400 border border-violet-400/20">
            Catálogo & Buscador
          </span>
          <h1 className="text-4xl sm:text-5xl font-black tracking-tight text-white">
            Buscador de <span className="bg-gradient-to-r from-indigo-400 via-violet-400 to-fuchsia-400 bg-clip-text text-transparent">Libros</span>
          </h1>
          <p className="text-slate-400 text-sm sm:text-base leading-relaxed">
            Busca libros en tiempo real, filtra por autor o género exacto, y ordena los resultados por fecha de creación, título o año de publicación.
          </p>
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-3 items-start">
        {/* Form Column */}
        <div className="lg:sticky lg:top-24">
          <div className="rounded-2xl border border-slate-800 bg-slate-900/30 p-6 shadow-xl backdrop-blur-md">
            <h2 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
              {editingId ? '✏️ Editar Libro' : '📖 Registrar Libro'}
            </h2>

            {formError && (
              <div className="mb-4 rounded-xl bg-red-500/10 border border-red-500/20 p-3 text-xs font-semibold text-red-400">
                ⚠️ {formError}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">Título del Libro *</label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Cien años de soledad"
                  className="w-full rounded-xl border border-slate-800 bg-slate-950 p-3 text-sm text-white focus:border-violet-500 focus:outline-none transition-colors"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">Autor *</label>
                <select
                  value={authorId}
                  onChange={(e) => setAuthorId(e.target.value)}
                  className="w-full rounded-xl border border-slate-800 bg-slate-950 p-3 text-sm text-slate-300 focus:border-violet-500 focus:outline-none transition-colors"
                  required
                >
                  <option value="">Selecciona un autor</option>
                  {authors.map((auth) => (
                    <option key={auth.id} value={auth.id}>
                      {auth.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">Descripción</label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Sinopsis o detalles del libro..."
                  rows={2}
                  className="w-full rounded-xl border border-slate-800 bg-slate-950 p-3 text-sm text-white focus:border-violet-500 focus:outline-none transition-colors resize-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">Género</label>
                  <select
                    value={genre}
                    onChange={(e) => setGenre(e.target.value)}
                    className="w-full rounded-xl border border-slate-800 bg-slate-950 p-3 text-sm text-slate-300 focus:border-violet-500 focus:outline-none transition-colors"
                  >
                    <option value="">Selecciona género</option>
                    {GENRES.map((g) => (
                      <option key={g} value={g}>
                        {g}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">ISBN</label>
                  <input
                    type="text"
                    value={isbn}
                    onChange={(e) => setIsbn(e.target.value)}
                    placeholder="978-3-16..."
                    className="w-full rounded-xl border border-slate-800 bg-slate-950 p-3 text-sm text-white focus:border-violet-500 focus:outline-none transition-colors"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">Páginas</label>
                  <input
                    type="number"
                    value={pages}
                    onChange={(e) => setPages(e.target.value)}
                    placeholder="350"
                    className="w-full rounded-xl border border-slate-800 bg-slate-950 p-3 text-sm text-white focus:border-violet-500 focus:outline-none transition-colors"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">Año Publicación</label>
                  <input
                    type="number"
                    value={publishedYear}
                    onChange={(e) => setPublishedYear(e.target.value)}
                    placeholder="1967"
                    className="w-full rounded-xl border border-slate-800 bg-slate-950 p-3 text-sm text-white focus:border-violet-500 focus:outline-none transition-colors"
                  />
                </div>
              </div>

              <div className="pt-2 flex gap-3">
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex-1 rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-600 p-3 text-sm font-bold text-white shadow-lg shadow-violet-500/20 hover:brightness-110 active:scale-[0.98] transition-all disabled:opacity-50"
                >
                  {submitting ? 'Guardando...' : editingId ? 'Actualizar' : 'Registrar'}
                </button>
                {editingId && (
                  <button
                    type="button"
                    onClick={resetForm}
                    className="rounded-xl border border-slate-800 bg-slate-950 px-4 text-sm font-semibold text-slate-400 hover:text-white transition-colors"
                  >
                    Cancelar
                  </button>
                )}
              </div>
            </form>
          </div>
        </div>

        {/* Directory/Search Column */}
        <div className="lg:col-span-2 space-y-6">
          {/* Filters Control Panel */}
          <div className="rounded-2xl border border-slate-800 bg-slate-900/30 p-6 shadow-xl backdrop-blur-md space-y-4">
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400">Filtros de búsqueda</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">Buscar por Título</label>
                <input
                  type="text"
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value)
                    handleFilterChange()
                  }}
                  placeholder="Ingresa título..."
                  className="w-full rounded-xl border border-slate-800 bg-slate-950 p-3 text-xs text-white focus:border-violet-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">Filtrar por Autor</label>
                <select
                  value={selectedAuthorId}
                  onChange={(e) => {
                    setSelectedAuthorId(e.target.value)
                    handleFilterChange()
                  }}
                  className="w-full rounded-xl border border-slate-800 bg-slate-950 p-3 text-xs text-slate-300 focus:border-violet-500 focus:outline-none"
                >
                  <option value="">Todos los autores</option>
                  {authors.map((auth) => (
                    <option key={auth.id} value={auth.id}>
                      {auth.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">Filtrar por Género</label>
                <select
                  value={selectedGenre}
                  onChange={(e) => {
                    setSelectedGenre(e.target.value)
                    handleFilterChange()
                  }}
                  className="w-full rounded-xl border border-slate-800 bg-slate-950 p-3 text-xs text-slate-300 focus:border-violet-500 focus:outline-none"
                >
                  <option value="">Todos los géneros</option>
                  {GENRES.map((g) => (
                    <option key={g} value={g}>
                      {g}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">Ordenar por</label>
                <select
                  value={sortBy}
                  onChange={(e) => {
                    setSortBy(e.target.value)
                    handleFilterChange()
                  }}
                  className="w-full rounded-xl border border-slate-800 bg-slate-950 p-3 text-xs text-slate-300 focus:border-violet-500 focus:outline-none"
                >
                  <option value="createdAt">Fecha Registro</option>
                  <option value="title">Título</option>
                  <option value="publishedYear">Año Publicación</option>
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">Orden</label>
                <select
                  value={order}
                  onChange={(e) => {
                    setOrder(e.target.value)
                    handleFilterChange()
                  }}
                  className="w-full rounded-xl border border-slate-800 bg-slate-950 p-3 text-xs text-slate-300 focus:border-violet-500 focus:outline-none"
                >
                  <option value="desc">Descendente</option>
                  <option value="asc">Ascendente</option>
                </select>
              </div>
            </div>
          </div>

          {/* Results Summary */}
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-400">
              Resultados encontrados: <span className="font-bold text-white">{totalResults}</span>
            </p>
          </div>

          {/* Books List / Loading States */}
          {loading && books.length === 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {[1, 2, 4, 5].map((n) => (
                <div key={n} className="h-44 rounded-2xl bg-slate-900/60 animate-pulse border border-slate-800/50"></div>
              ))}
            </div>
          ) : books.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-800 p-12 text-center text-slate-500 bg-slate-900/10">
              No se encontraron libros que coincidan con la búsqueda.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {books.map((book) => (
                <div
                  key={book.id}
                  className="group rounded-2xl border border-slate-800/80 bg-slate-900/30 p-5 hover:bg-slate-900/60 hover:border-slate-700/80 transition-all duration-300 flex flex-col justify-between gap-4"
                >
                  <div className="space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <h4 className="font-bold text-white group-hover:text-violet-400 transition-colors text-base line-clamp-1">
                        {book.title}
                      </h4>
                      {book.genre && (
                        <span className="shrink-0 text-[9px] font-black uppercase tracking-wider text-slate-400 bg-slate-950 px-2 py-0.5 rounded border border-slate-800">
                          {book.genre}
                        </span>
                      )}
                    </div>
                    
                    <p className="text-xs text-slate-400 font-semibold">
                      Autor: <Link href={`/authors/${book.author?.id || book.authorId}`} className="text-indigo-400 hover:underline">{book.author?.name || 'Cargando...'}</Link>
                    </p>
                    
                    {book.description && (
                      <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed pt-1">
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
                      onClick={() => startEdit(book)}
                      className="rounded-lg bg-amber-500/10 border border-amber-500/20 px-2.5 py-1 text-xs font-bold text-amber-400 hover:bg-amber-500 hover:text-black transition-all"
                    >
                      Editar
                    </button>
                    <button
                      onClick={() => handleDelete(book.id)}
                      className="rounded-lg bg-red-500/10 border border-red-500/20 px-2.5 py-1 text-xs font-bold text-red-400 hover:bg-red-500 hover:text-white transition-all"
                    >
                      Eliminar
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Pagination Controls */}
          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-4 pt-4">
              <button
                onClick={() => setPage(p => Math.max(p - 1, 1))}
                disabled={page === 1 || loading}
                className="rounded-xl border border-slate-800 bg-slate-950 px-4 py-2 text-xs font-bold text-slate-400 hover:text-white disabled:opacity-30 disabled:hover:text-slate-400 transition-colors"
              >
                ← Anterior
              </button>
              
              <span className="text-xs text-slate-400 font-mono">
                Página <span className="text-white font-bold">{page}</span> de <span className="text-white font-bold">{totalPages}</span>
              </span>

              <button
                onClick={() => setPage(p => Math.min(p + 1, totalPages))}
                disabled={page === totalPages || loading}
                className="rounded-xl border border-slate-800 bg-slate-950 px-4 py-2 text-xs font-bold text-slate-400 hover:text-white disabled:opacity-30 disabled:hover:text-slate-400 transition-colors"
              >
                Siguiente →
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
