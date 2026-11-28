import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common'
import { PrismaService } from '../prisma/prisma.service'
import { JwtPayload } from '../auth/decorators/current-user.decorator'

@Injectable()
export class UsersService {
  constructor(private prisma: PrismaService) {}

  /** The user themself or an ADMIN, else 403. */
  async findForRequester(id: string, requester: JwtPayload) {
    if (requester.sub !== id && requester.role !== 'ADMIN') {
      throw new ForbiddenException('Você não tem acesso a este usuário')
    }
    const user = await this.findById(id)
    if (!user) throw new NotFoundException('Usuário não encontrado')
    return user
  }

  async findById(id: string) {
    const user = await this.prisma.user.findUnique({
      where: { id },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        avatarUrl: true,
        createdAt: true,
        student: { select: { id: true, level: true } },
        teacher: { select: { id: true, status: true, bio: true } },
      },
    })
    return user
  }

  async findAll() {
    return this.prisma.user.findMany({
      select: { id: true, name: true, email: true, role: true, createdAt: true },
    })
  }
}
