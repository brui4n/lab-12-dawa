import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

// GET - Obtener estadísticas completas de un autor por ID
export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params

    const author = await prisma.author.findUnique({
      where: { id },
      include: {
        books: true
      }
    })

    if (!author) {
      return NextResponse.json(
        { error: 'Autor no encontrado' },
        { status: 404 }
      )
    }

    const books = author.books
    const totalBooks = books.length

    // Filtrar libros con año publicado válido
    const booksWithYear = books.filter(
      (b) => b.publishedYear !== null && b.publishedYear !== undefined
    )
    
    let firstBook = null
    let latestBook = null

    if (booksWithYear.length > 0) {
      // Ordenar por año de publicación de forma ascendente
      const sortedByYear = [...booksWithYear].sort(
        (a, b) => (a.publishedYear || 0) - (b.publishedYear || 0)
      )
      
      const first = sortedByYear[0]
      const latest = sortedByYear[sortedByYear.length - 1]

      firstBook = {
        title: first.title,
        year: first.publishedYear
      }
      latestBook = {
        title: latest.title,
        year: latest.publishedYear
      }
    }

    // Filtrar libros con páginas válidas
    const booksWithPages = books.filter(
      (b) => b.pages !== null && b.pages !== undefined && b.pages > 0
    )

    let averagePages = 0
    let longestBook = null
    let shortestBook = null

    if (booksWithPages.length > 0) {
      const sumPages = booksWithPages.reduce((acc, b) => acc + (b.pages || 0), 0)
      averagePages = Math.round(sumPages / booksWithPages.length)

      // Libro con más páginas
      const longest = booksWithPages.reduce(
        (max, b) => ((b.pages || 0) > (max.pages || 0) ? b : max),
        booksWithPages[0]
      )
      longestBook = {
        title: longest.title,
        pages: longest.pages
      }

      // Libro con menos páginas
      const shortest = booksWithPages.reduce(
        (min, b) => ((b.pages || 0) < (min.pages || 0) ? b : min),
        booksWithPages[0]
      )
      shortestBook = {
        title: shortest.title,
        pages: shortest.pages
      }
    }

    // Obtener lista de géneros únicos
    const genres = Array.from(
      new Set(books.map((b) => b.genre).filter((g): g is string => !!g))
    )

    return NextResponse.json({
      authorId: author.id,
      authorName: author.name,
      totalBooks,
      firstBook,
      latestBook,
      averagePages,
      genres,
      longestBook,
      shortestBook
    })
  } catch (error) {
    console.error('Error al obtener estadísticas del autor:', error)
    return NextResponse.json(
      { error: 'Error al obtener estadísticas del autor' },
      { status: 500 }
    )
  }
}
