import { PrismaClient } from '@prisma/client'
import { PrismaPg } from '@prisma/adapter-pg'
import pg from 'pg'
import 'dotenv/config'

async function main() {
  const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL })
  const adapter = new PrismaPg(pool)
  const prisma = new PrismaClient({ adapter })

  console.log('Limpiando base de datos...')
  await prisma.book.deleteMany({})
  await prisma.author.deleteMany({})

  console.log('Sembrando autores...')
  
  // 1. Gabriel García Márquez
  const gabo = await prisma.author.create({
    data: {
      name: 'Gabriel García Márquez',
      email: 'gabriel@macondo.com',
      bio: 'Escritor y periodista colombiano. Uno de los grandes exponentes del realismo mágico y premio Nobel de Literatura en 1982.',
      nationality: 'Colombiano',
      birthYear: 1927
    }
  })

  // 2. Isabel Allende
  const isabel = await prisma.author.create({
    data: {
      name: 'Isabel Allende',
      email: 'isabel@allende.cl',
      bio: 'Escritora chilena, ganadora del Premio Nacional de Literatura de su país en 2010. Es una de las autoras más leídas del mundo.',
      nationality: 'Chilena',
      birthYear: 1942
    }
  })

  // 3. Jorge Luis Borges
  const borges = await prisma.author.create({
    data: {
      name: 'Jorge Luis Borges',
      email: 'jorge@borges.ar',
      bio: 'Escritor, poeta y ensayista argentino, considerado una de las grandes figuras de la literatura en español del siglo XX.',
      nationality: 'Argentino',
      birthYear: 1899
    }
  })

  // 4. Julio Cortázar
  const cortazar = await prisma.author.create({
    data: {
      name: 'Julio Cortázar',
      email: 'julio@cortazar.ar',
      bio: 'Escritor e intelectual argentino, uno de los autores más innovadores y originales de su tiempo, maestro del relato corto y la novela.',
      nationality: 'Argentino',
      birthYear: 1914
    }
  })

  console.log('Sembrando libros...')

  // Libros de Gabo
  await prisma.book.createMany({
    data: [
      {
        title: 'Cien años de soledad',
        description: 'La célebre historia de la familia Buendía en el pueblo mítico de Macondo, obra cumbre del realismo mágico.',
        isbn: '978-0307474728',
        publishedYear: 1967,
        genre: 'Novela',
        pages: 417,
        authorId: gabo.id
      },
      {
        title: 'El amor en los tiempos del cólera',
        description: 'El relato de la perseverancia y pasión amorosa de Florentino Ariza por Fermina Daza a lo largo de más de medio siglo.',
        isbn: '978-0307387264',
        publishedYear: 1985,
        genre: 'Novela',
        pages: 368,
        authorId: gabo.id
      },
      {
        title: 'Crónica de una muerte anunciada',
        description: 'Novela corta que narra en forma de reconstrucción periodística el anunciado asesinato de Santiago Nasar a manos de los hermanos Vicario.',
        isbn: '978-1400034956',
        publishedYear: 1981,
        genre: 'Novela',
        pages: 120,
        authorId: gabo.id
      }
    ]
  })

  // Libros de Isabel Allende
  await prisma.book.createMany({
    data: [
      {
        title: 'La casa de los espíritus',
        description: 'Narra la saga de cuatro generaciones de la familia Trueba en un país sudamericano durante un siglo de violentos cambios.',
        isbn: '978-0307897282',
        publishedYear: 1982,
        genre: 'Novela',
        pages: 448,
        authorId: isabel.id
      },
      {
        title: 'Eva Luna',
        description: 'La historia de una huérfana de nacimiento que tiene el maravilloso don de contar cuentos y moldear el destino de las personas con ellos.',
        isbn: '978-0060855260',
        publishedYear: 1987,
        genre: 'Novela',
        pages: 320,
        authorId: isabel.id
      }
    ]
  })

  // Libros de Borges
  await prisma.book.createMany({
    data: [
      {
        title: 'Ficciones',
        description: 'Obra fundamental que agrupa varios de los cuentos más famosos del autor sobre laberintos, libros infinitos y espejos.',
        isbn: '978-1400031177',
        publishedYear: 1944,
        genre: 'Cuento',
        pages: 176,
        authorId: borges.id
      },
      {
        title: 'El Aleph',
        description: 'Antología de cuentos fantásticos cuyo relato principal describe un punto del espacio que contiene todos los puntos del universo.',
        isbn: '978-1400031160',
        publishedYear: 1949,
        genre: 'Cuento',
        pages: 200,
        authorId: borges.id
      }
    ]
  })

  // Libros de Cortázar
  await prisma.book.createMany({
    data: [
      {
        title: 'Rayuela',
        description: 'Novela contranovela que narra la historia de Horacio Oliveira y la Maga en París y Buenos Aires, y propone múltiples formas de lectura.',
        isbn: '978-0307474735',
        publishedYear: 1963,
        genre: 'Novela',
        pages: 600,
        authorId: cortazar.id
      }
    ]
  })

  console.log('Datos sembrados con éxito.');
  await pool.end()
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
