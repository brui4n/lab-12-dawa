import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

// GET - Búsqueda de libros con filtros, ordenamiento y paginación
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)

    // Obtener y parsear parámetros de búsqueda
    const search = searchParams.get('search') || undefined
    const genre = searchParams.get('genre') || undefined
    const authorName = searchParams.get('authorName') || undefined

    // Paginación
    const pageParam = parseInt(searchParams.get('page') || '1', 10)
    const page = isNaN(pageParam) || pageParam < 1 ? 1 : pageParam

    const limitParam = parseInt(searchParams.get('limit') || '10', 10)
    let limit = isNaN(limitParam) || limitParam < 1 ? 10 : limitParam
    if (limit > 50) limit = 50 // Límite máximo de 50

    // Ordenamiento
    const sortBy = searchParams.get('sortBy') || 'createdAt'
    const order = searchParams.get('order') || 'desc'

    const allowedSortFields = ['title', 'publishedYear', 'createdAt']
    const sortField = allowedSortFields.includes(sortBy) ? sortBy : 'createdAt'
    const sortOrder = order === 'asc' ? 'asc' : 'desc'

    // Construir filtro where
    const where: any = {}

    if (search) {
      where.title = {
        contains: search,
        mode: 'insensitive'
      }
    }

    if (genre) {
      where.genre = {
        equals: genre,
        mode: 'insensitive'
      }
    }

    if (authorName) {
      where.author = {
        name: {
          contains: authorName,
          mode: 'insensitive'
        }
      }
    }

    // Calcular skip
    const skip = (page - 1) * limit

    // Ejecutar consultas en paralelo para optimizar rendimiento
    const [books, total] = await Promise.all([
      prisma.book.findMany({
        where,
        include: {
          author: {
            select: {
              id: true,
              name: true,
              email: true
            }
          }
        },
        orderBy: {
          [sortField]: sortOrder
        },
        skip,
        take: limit
      }),
      prisma.book.count({ where })
    ])

    const totalPages = Math.ceil(total / limit)
    const hasNext = page < totalPages
    const hasPrev = page > 1

    return NextResponse.json({
      data: books,
      pagination: {
        page,
        limit,
        total,
        totalPages,
        hasNext,
        hasPrev
      }
    })
  } catch (error) {
    console.error('Error en búsqueda de libros:', error)
    return NextResponse.json(
      { error: 'Error al buscar libros' },
      { status: 500 }
    )
  }
}
