import { ForbiddenException, NotFoundException } from '@nestjs/common'
import { PrismaService } from '../prisma/prisma.service'
import { SessionsService } from './sessions.service'

const storedSession = { id: 'session-1', classId: 'class-1', status: 'SCHEDULED' }
const storedSessions = [storedSession]

interface Stored {
  session?: typeof storedSession | null
  classExists?: boolean
  accessCount: number
}

const serviceWith = ({ session = null, classExists = true, accessCount }: Stored) =>
  new SessionsService({
    session: {
      findUnique: jest.fn().mockResolvedValue(session),
      findMany: jest.fn().mockResolvedValue(storedSessions),
    },
    class: {
      findUnique: jest.fn().mockResolvedValue(classExists ? { id: 'class-1' } : null),
      count: jest.fn().mockResolvedValue(accessCount),
    },
  } as unknown as PrismaService)

describe('SessionsService.findById', () => {
  it('returns the session to the teacher or an enrolled student', async () => {
    const service = serviceWith({ session: storedSession, accessCount: 1 })
    await expect(service.findById('session-1', 'member')).resolves.toBe(storedSession)
  })

  it('returns 403 to a user outside the class', async () => {
    const service = serviceWith({ session: storedSession, accessCount: 0 })
    await expect(service.findById('session-1', 'outsider')).rejects.toThrow(ForbiddenException)
  })

  it('returns 404 when the session does not exist', async () => {
    const service = serviceWith({ session: null, accessCount: 0 })
    await expect(service.findById('missing', 'anyone')).rejects.toThrow(NotFoundException)
  })
})

describe('SessionsService.findByClass', () => {
  it('lists the sessions to the teacher or an enrolled student', async () => {
    const service = serviceWith({ accessCount: 1 })
    await expect(service.findByClass('class-1', 'member')).resolves.toBe(storedSessions)
  })

  it('returns 403 to a user outside the class', async () => {
    const service = serviceWith({ accessCount: 0 })
    await expect(service.findByClass('class-1', 'outsider')).rejects.toThrow(ForbiddenException)
  })

  it('returns 404 when the class does not exist', async () => {
    const service = serviceWith({ classExists: false, accessCount: 0 })
    await expect(service.findByClass('missing', 'anyone')).rejects.toThrow(NotFoundException)
  })
})

describe('SessionsService.joinStatus', () => {
  const sessionFor = (status: string, teacherUserId: string, enrolled: boolean) => ({
    status,
    teacher: { userId: teacherUserId },
    class: { enrollments: enrolled ? [{ id: 'enrollment-1' }] : [] },
  })
  const serviceFinding = (found: unknown) =>
    new SessionsService({
      session: { findUnique: jest.fn().mockResolvedValue(found) },
    } as unknown as PrismaService)

  it('returns the status to the teacher of the session', async () => {
    const service = serviceFinding(sessionFor('LIVE', 'teacher', false))
    await expect(service.joinStatus('session-1', 'teacher')).resolves.toBe('LIVE')
  })

  it('returns the status to an enrolled student, also when the session ended', async () => {
    const service = serviceFinding(sessionFor('ENDED', 'teacher', true))
    await expect(service.joinStatus('session-1', 'student')).resolves.toBe('ENDED')
  })

  it('returns null to a user outside the class', async () => {
    const service = serviceFinding(sessionFor('LIVE', 'teacher', false))
    await expect(service.joinStatus('session-1', 'outsider')).resolves.toBeNull()
  })

  it('returns null for a cancelled or missing session', async () => {
    await expect(
      serviceFinding(sessionFor('CANCELLED', 'teacher', true)).joinStatus('session-1', 'teacher'),
    ).resolves.toBeNull()
    await expect(serviceFinding(null).joinStatus('missing', 'teacher')).resolves.toBeNull()
  })
})
