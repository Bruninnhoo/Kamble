import { ExecutionContext, INestApplication } from '@nestjs/common'
import { APP_GUARD } from '@nestjs/core'
import { Test } from '@nestjs/testing'
import { ThrottlerModule } from '@nestjs/throttler'
import { AuthController } from '../auth/auth.controller'
import { AuthService } from '../auth/auth.service'
import { HealthController } from '../health/health.controller'
import { PrismaService } from '../prisma/prisma.service'
import { AUTH_THROTTLE, DEFAULT_THROTTLE, HttpThrottlerGuard } from './http-throttler.guard'

describe('HttpThrottlerGuard', () => {
  let app: INestApplication
  let baseUrl: string

  beforeEach(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [ThrottlerModule.forRoot([DEFAULT_THROTTLE])],
      controllers: [AuthController, HealthController],
      providers: [
        { provide: APP_GUARD, useClass: HttpThrottlerGuard },
        { provide: AuthService, useValue: { login: jest.fn().mockResolvedValue({}) } },
        { provide: PrismaService, useValue: { $queryRaw: jest.fn().mockResolvedValue([]) } },
      ],
    }).compile()

    app = moduleRef.createNestApplication()
    await app.listen(0, '127.0.0.1')
    baseUrl = await app.getUrl()
  })

  afterEach(async () => {
    await app.close()
  })

  const login = () => fetch(`${baseUrl}/auth/login`, { method: 'POST' })
  const health = () => fetch(`${baseUrl}/health`)

  it('returns 429 after the auth limit is reached', async () => {
    const limit = AUTH_THROTTLE.default.limit
    for (let i = 0; i < limit; i++) {
      expect((await login()).status).toBe(200)
    }
    expect((await login()).status).toBe(429)
  })

  it('never limits the health check', async () => {
    for (let i = 0; i <= DEFAULT_THROTTLE.limit; i++) {
      expect((await health()).status).toBe(200)
    }
  })

  it('lets socket events through', async () => {
    const guard = new (HttpThrottlerGuard as unknown as new () => HttpThrottlerGuard)()
    const wsContext = { getType: () => 'ws' } as unknown as ExecutionContext
    await expect(guard.canActivate(wsContext)).resolves.toBe(true)
  })
})
