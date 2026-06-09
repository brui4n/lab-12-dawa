"use client"

import { useEffect, useState } from 'react'
import Link from 'next/link'

interface Author {
  id: string
  name: string
  email: string
  bio: string | null
  nationality: string | null
  birthYear: number | null
  books?: any[]
  _count?: {
    books: number
  }
}

export default function AuthorDashboard() {
  const [authors, setAuthors] = useState<Author[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Form State
  const [editingId, setEditingId] = useState<string | null>(null)
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [bio, setBio] = useState('')
  const [nationality, setNationality] = useState('')
  const [birthYear, setBirthYear] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)

  // General Library Stats
  const [stats, setStats] = useState({
    totalAuthors: 0,
    totalBooks: 0,
    avgBooksPerAuthor: '0.0'
  })

  // Fetch Authors
  const fetchAuthors = async () => {
    try {
      setLoading(true)
      const res = await fetch('/api/authors')
      if (!res.ok) throw new Error('Error al cargar autores')
      const data = await res.json()
      setAuthors(data)
      calculateStats(data)
      setError(null)
    } catch (err: any) {
      setError(err.message || 'Error de conexión')
    } finally {
      setLoading(false)
    }
  }

  // Calculate Stats based on Authors data
  const calculateStats = (authorList: Author[]) => {
    const totalAuthors = authorList.length
    let totalBooks = 0
    authorList.forEach((author) => {
      totalBooks += author.books?.length || author._count?.books || 0
    })
    const avg = totalAuthors > 0 ? (totalBooks / totalAuthors).toFixed(1) : '0.0'

    setStats({
      totalAuthors,
      totalBooks,
      avgBooksPerAuthor: avg
    })
  }

  useEffect(() => {
    fetchAuthors()
  }, [])

  // Handle Form Submit (Create or Edit)
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitting(true)
    setFormError(null)

    if (!name || !email) {
      setFormError('Nombre y email son requeridos')
      setSubmitting(false)
      return
    }

    const payload = {
      name,
      email,
      bio: bio || null,
      nationality: nationality || null,
      birthYear: birthYear ? parseInt(birthYear, 10) : null
    }

    try {
      let url = '/api/authors'
      let method = 'POST'

      if (editingId) {
        url = `/api/authors/${editingId}`
        method = 'PUT'
      }

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      })

      const result = await res.json()

      if (!res.ok) {
        throw new Error(result.error || 'Error al guardar autor')
      }

      // Reset Form
      resetForm()
      // Refresh Data
      await fetchAuthors()
    } catch (err: any) {
      setFormError(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  // Handle Delete Author
  const handleDelete = async (id: string) => {
    if (!confirm('¿Estás seguro de eliminar este autor? Todos sus libros asociados también se eliminarán.')) {
      return
    }

    try {
      const res = await fetch(`/api/authors/${id}`, {
        method: 'DELETE'
      })
      const result = await res.json()

      if (!res.ok) {
        throw new Error(result.error || 'Error al eliminar autor')
      }

      await fetchAuthors()
      if (editingId === id) resetForm()
    } catch (err: any) {
      alert(`Error: ${err.message}`)
    }
  }

  // Set Author for Editing
  const startEdit = (author: Author) => {
    setEditingId(author.id)
    setName(author.name)
    setEmail(author.email)
    setBio(author.bio || '')
    setNationality(author.nationality || '')
    setBirthYear(author.birthYear?.toString() || '')
    setFormError(null)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const resetForm = () => {
    setEditingId(null)
    setName('')
    setEmail('')
    setBio('')
    setNationality('')
    setBirthYear('')
    setFormError(null)
  }

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Title & Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 border border-slate-800/80 p-8 sm:p-12 shadow-2xl">
        <div className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-indigo-500/10 blur-3xl"></div>
        <div className="absolute -left-10 -bottom-10 h-40 w-40 rounded-full bg-violet-500/10 blur-3xl"></div>
        <div className="relative z-10 max-w-2xl space-y-4">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-400/10 px-3 py-1 text-xs font-bold text-indigo-400 border border-indigo-400/20">
            Panel de Administración
          </span>
          <h1 className="text-4xl sm:text-5xl font-black tracking-tight text-white">
            Gestión de <span className="bg-gradient-to-r from-violet-400 via-fuchsia-400 to-indigo-400 bg-clip-text text-transparent">Autores</span>
          </h1>
          <p className="text-slate-400 text-sm sm:text-base leading-relaxed">
            Bienvenido a LIBRA. Agrega y gestiona autores, visualiza las estadísticas completas de sus publicaciones y accede al buscador avanzado de libros.
          </p>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
        <div className="relative overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/50 p-6 backdrop-blur-xl">
          <div className="absolute right-4 top-4 text-3xl opacity-20">✍️</div>
          <p className="text-sm font-bold text-slate-500 uppercase tracking-wider">Total Autores</p>
          <p className="mt-2 text-4xl font-extrabold text-white">{loading ? '...' : stats.totalAuthors}</p>
        </div>

        <div className="relative overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/50 p-6 backdrop-blur-xl">
          <div className="absolute right-4 top-4 text-3xl opacity-20">📖</div>
          <p className="text-sm font-bold text-slate-500 uppercase tracking-wider">Total Libros</p>
          <p className="mt-2 text-4xl font-extrabold text-white">{loading ? '...' : stats.totalBooks}</p>
        </div>

        <div className="relative overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/50 p-6 backdrop-blur-xl">
          <div className="absolute right-4 top-4 text-3xl opacity-20">📊</div>
          <p className="text-sm font-bold text-slate-500 uppercase tracking-wider">Libros por Autor</p>
          <p className="mt-2 text-4xl font-extrabold text-white">{loading ? '...' : stats.avgBooksPerAuthor}</p>
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-3 items-start">
        {/* Form Column */}
        <div className="lg:sticky lg:top-24">
          <div className="rounded-2xl border border-slate-800 bg-slate-900/30 p-6 shadow-xl backdrop-blur-md">
            <h2 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
              {editingId ? '✏️ Editar Autor' : '👤 Agregar Autor'}
            </h2>

            {formError && (
              <div className="mb-4 rounded-xl bg-red-500/10 border border-red-500/20 p-3 text-xs font-semibold text-red-400">
                ⚠️ {formError}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">Nombre Completo *</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Gabriel García Márquez"
                  className="w-full rounded-xl border border-slate-800 bg-slate-950 p-3 text-sm text-white focus:border-indigo-500 focus:outline-none transition-colors"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">Correo Electrónico *</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="gabriel@macondo.com"
                  className="w-full rounded-xl border border-slate-800 bg-slate-950 p-3 text-sm text-white focus:border-indigo-500 focus:outline-none transition-colors"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">Biografía</label>
                <textarea
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  placeholder="Escritor colombiano, premio Nobel de Literatura en 1982..."
                  rows={3}
                  className="w-full rounded-xl border border-slate-800 bg-slate-950 p-3 text-sm text-white focus:border-indigo-500 focus:outline-none transition-colors resize-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">Nacionalidad</label>
                  <input
                    type="text"
                    value={nationality}
                    onChange={(e) => setNationality(e.target.value)}
                    placeholder="Colombiano"
                    className="w-full rounded-xl border border-slate-800 bg-slate-950 p-3 text-sm text-white focus:border-indigo-500 focus:outline-none transition-colors"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">Año Nacimiento</label>
                  <input
                    type="number"
                    value={birthYear}
                    onChange={(e) => setBirthYear(e.target.value)}
                    placeholder="1927"
                    className="w-full rounded-xl border border-slate-800 bg-slate-950 p-3 text-sm text-white focus:border-indigo-500 focus:outline-none transition-colors"
                  />
                </div>
              </div>

              <div className="pt-2 flex gap-3">
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex-1 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 p-3 text-sm font-bold text-white shadow-lg shadow-indigo-500/20 hover:brightness-110 active:scale-[0.98] transition-all disabled:opacity-50"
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

        {/* Authors List Column */}
        <div className="lg:col-span-2">
          <div className="rounded-2xl border border-slate-800 bg-slate-900/30 p-6 shadow-xl backdrop-blur-md">
            <h2 className="text-xl font-bold text-white mb-6">Listado de Autores</h2>

            {error && (
              <div className="rounded-xl bg-red-500/10 border border-red-500/20 p-4 text-sm text-red-400">
                ❌ Error: {error}
              </div>
            )}

            {loading && authors.length === 0 ? (
              <div className="space-y-4">
                {[1, 2, 3].map((n) => (
                  <div key={n} className="h-24 rounded-xl bg-slate-900/60 animate-pulse border border-slate-800/50"></div>
                ))}
              </div>
            ) : authors.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-800 p-8 text-center text-slate-500">
                No hay autores registrados. ¡Crea el primero usando el formulario lateral!
              </div>
            ) : (
              <div className="space-y-4">
                {authors.map((author) => (
                  <div
                    key={author.id}
                    className="group relative rounded-xl border border-slate-800/80 bg-slate-900/40 p-5 hover:bg-slate-900/80 hover:border-slate-700/80 transition-all duration-300"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <h3 className="font-bold text-lg text-white group-hover:text-indigo-400 transition-colors">
                            {author.name}
                          </h3>
                          {(author.nationality || author.birthYear) && (
                            <span className="text-[10px] font-bold text-slate-500 bg-slate-950 px-2 py-0.5 rounded-full border border-slate-800">
                              {author.nationality} {author.birthYear ? `(${author.birthYear})` : ''}
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-slate-400">{author.email}</p>
                        {author.bio && (
                          <p className="text-xs text-slate-500 line-clamp-2 max-w-xl pt-1 leading-relaxed">
                            {author.bio}
                          </p>
                        )}
                      </div>

                      <div className="flex items-center gap-2 sm:self-center self-end">
                        <span className="text-xs font-bold text-slate-400 bg-slate-950/80 px-3 py-1.5 rounded-lg border border-slate-800 mr-2">
                          📚 {author.books?.length || author._count?.books || 0} libros
                        </span>
                        
                        <Link
                          href={`/authors/${author.id}`}
                          className="rounded-lg bg-indigo-600/10 border border-indigo-500/20 px-3 py-1.5 text-xs font-bold text-indigo-400 hover:bg-indigo-600 hover:text-white transition-all"
                        >
                          Ver Perfil
                        </Link>
                        
                        <button
                          onClick={() => startEdit(author)}
                          className="rounded-lg bg-amber-500/10 border border-amber-500/20 px-3 py-1.5 text-xs font-bold text-amber-400 hover:bg-amber-500 hover:text-black transition-all"
                        >
                          Editar
                        </button>
                        
                        <button
                          onClick={() => handleDelete(author.id)}
                          className="rounded-lg bg-red-500/10 border border-red-500/20 px-3 py-1.5 text-xs font-bold text-red-400 hover:bg-red-500 hover:text-white transition-all"
                        >
                          Eliminar
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
