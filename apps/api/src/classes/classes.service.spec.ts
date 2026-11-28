import { ForbiddenException, NotFoundException } from '@nestjs/common'
import { PrismaService } from '../prisma/prisma.service'
import { ClassesService } from './classes.service'

const storedClass = {
  id: 'class-1',
  name: 'Turma Teste',
  teacher: { user: { name: 'Prof', avatarUrl: null } },
  _count: { enrollments: 3 },
}

const serviceWith = (found: typeof storedClass | null, accessCount: number) =>
  new ClassesService({
    class: {
      findUnique: jest.fn().mockResolvedValue(found),
      count: jest.fn().mockResolvedValue(accessCount),
    },
  } as unknown as PrismaService)

describe('ClassesService.findById', () => {
  it('returns the class to the teacher or an enrolled student', async () => {
    const service = serviceWith(storedClass, 1)
    await expect(service.findById('class-1', 'member')).resolves.toMatchObject({
      id: 'class-1',
      studentsCount: 3,
    })
  })

  it('returns 403 to a user outside the class', async () => {
    const service = serviceWith(storedClass, 0)
    await expect(service.findById('class-1', 'outsider')).rejects.toThrow(ForbiddenException)
  })

  it('returns 404 when the class does not exist', async () => {
    const service = serviceWith(null, 0)
    await expect(service.findById('missing', 'anyone')).rejects.toThrow(NotFoundException)
  })
})
