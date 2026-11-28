import { ForbiddenException, NotFoundException } from '@nestjs/common'
import { PrismaService } from '../prisma/prisma.service'
import { UsersService } from './users.service'

const storedUser = { id: 'user-1', name: 'Aluno', email: 'aluno@kamble.test', role: 'STUDENT' }

const serviceWith = (found: typeof storedUser | null) => {
  const findUnique = jest.fn().mockResolvedValue(found)
  const service = new UsersService({ user: { findUnique } } as unknown as PrismaService)
  return { service, findUnique }
}

describe('UsersService.findForRequester', () => {
  it('returns the user to themself', async () => {
    const { service } = serviceWith(storedUser)
    await expect(
      service.findForRequester('user-1', { sub: 'user-1', role: 'STUDENT' }),
    ).resolves.toBe(storedUser)
  })

  it('returns any user to an ADMIN', async () => {
    const { service } = serviceWith(storedUser)
    await expect(
      service.findForRequester('user-1', { sub: 'admin-1', role: 'ADMIN' }),
    ).resolves.toBe(storedUser)
  })

  it('returns 403 to another user without querying the database', async () => {
    const { service, findUnique } = serviceWith(storedUser)
    await expect(
      service.findForRequester('user-1', { sub: 'user-2', role: 'TEACHER' }),
    ).rejects.toThrow(ForbiddenException)
    expect(findUnique).not.toHaveBeenCalled()
  })

  it('returns 404 when the user does not exist', async () => {
    const { service } = serviceWith(null)
    await expect(
      service.findForRequester('missing', { sub: 'admin-1', role: 'ADMIN' }),
    ).rejects.toThrow(NotFoundException)
  })
})
