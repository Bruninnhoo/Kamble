import { ConfigService } from '@nestjs/config'
import { JwtService } from '@nestjs/jwt'
import * as bcrypt from 'bcryptjs'
import { PrismaService } from '../prisma/prisma.service'
import { AuthService } from './auth.service'

describe('AuthService refresh tokens', () => {
  afterEach(() => {
    jest.useRealTimers()
  })

  it('gives two logins of the same user in the same second different refresh tokens', async () => {
    const user = {
      id: 'user-1',
      email: 'aluno@kamble.test',
      password: await bcrypt.hash('senha1234', 4),
      role: 'STUDENT',
    }
    const create = jest.fn().mockResolvedValue({})
    const prisma = {
      user: { findUnique: jest.fn().mockResolvedValue(user) },
      refreshToken: { create },
    } as unknown as PrismaService
    const config = { get: (key: string) => `${key}-test` } as ConfigService
    const service = new AuthService(prisma, new JwtService(), config)

    // Freeze the clock so both tokens get the same iat, as in the reported bug
    jest.useFakeTimers({ now: new Date('2026-11-28T12:00:00Z'), doNotFake: ['nextTick', 'setImmediate'] })
    const dto = { email: user.email, password: 'senha1234' }
    const first = await service.login(dto)
    const second = await service.login(dto)

    expect(first.refreshToken).not.toBe(second.refreshToken)
    const stored = create.mock.calls.map(([arg]: [{ data: { token: string } }]) => arg.data.token)
    expect(new Set(stored).size).toBe(2)
  })
})
