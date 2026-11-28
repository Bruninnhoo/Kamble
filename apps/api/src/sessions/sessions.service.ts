import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  BadRequestException,
} from '@nestjs/common'
import { SessionStatus } from '@prisma/client'
import { PrismaService } from '../prisma/prisma.service'
import { CreateSessionDto } from './dto/session.dto'

@Injectable()
export class SessionsService {
  constructor(private prisma: PrismaService) {}

  // ── Create ────────────────────────────────────────────────────────────────

  async create(teacherUserId: string, dto: CreateSessionDto) {
    // Resolve teacher record from userId
    const teacher = await this.prisma.teacher.findUnique({
      where: { userId: teacherUserId },
    })
    if (!teacher) throw new ForbiddenException('Apenas professores podem criar sessões')

    // Validate class belongs to teacher
    const cls = await this.prisma.class.findFirst({
      where: { id: dto.classId, teacherId: teacher.id },
    })
    if (!cls) throw new NotFoundException('Turma não encontrada ou não pertence a este professor')

    return this.prisma.session.create({
      data: {
        classId: dto.classId,
        teacherId: teacher.id,
        scheduledAt: new Date(dto.scheduledAt),
        status: 'SCHEDULED',
      },
    })
  }

  // ── Read ──────────────────────────────────────────────────────────────────

  async findById(sessionId: string, userId: string) {
    const session = await this.prisma.session.findUnique({
      where: { id: sessionId },
      include: {
        class: { select: { id: true, name: true, level: true } },
        teacher: { select: { id: true, user: { select: { name: true, avatarUrl: true } } } },
      },
    })
    if (!session) throw new NotFoundException('Sessão não encontrada')
    await this.assertClassMember(session.classId, userId)
    return session
  }

  async findByClass(classId: string, userId: string) {
    const cls = await this.prisma.class.findUnique({ where: { id: classId }, select: { id: true } })
    if (!cls) throw new NotFoundException('Turma não encontrada')
    await this.assertClassMember(classId, userId)
    return this.prisma.session.findMany({
      where: { classId },
      orderBy: { scheduledAt: 'asc' },
      include: {
        teacher: { select: { user: { select: { name: true, avatarUrl: true } } } },
      },
    })
  }

  // ── Start / End ───────────────────────────────────────────────────────────

  async start(sessionId: string, teacherUserId: string) {
    const session = await this._getSessionForTeacher(sessionId, teacherUserId)

    if (session.status === 'LIVE') return session
    if (session.status !== 'SCHEDULED') {
      throw new BadRequestException('Sessão não pode ser iniciada neste estado')
    }

    return this.prisma.session.update({
      where: { id: sessionId },
      data: { status: 'LIVE', startedAt: new Date() },
    })
  }

  async end(sessionId: string, teacherUserId: string) {
    const session = await this._getSessionForTeacher(sessionId, teacherUserId)

    if (session.status === 'ENDED') return session
    if (session.status !== 'LIVE') {
      throw new BadRequestException('Sessão não está ao vivo')
    }

    return this.prisma.session.update({
      where: { id: sessionId },
      data: { status: 'ENDED', endedAt: new Date() },
    })
  }

  // ── Auth helper ───────────────────────────────────────────────────────────

  /**
   * Status of the session for a user about to join, or null if they may not:
   * only the session's teacher or an enrolled student, and never a cancelled session.
   * An ENDED session is returned so the room can tell the user it is over.
   */
  async joinStatus(sessionId: string, userId: string): Promise<SessionStatus | null> {
    const session = await this.prisma.session.findUnique({
      where: { id: sessionId },
      include: {
        teacher: { select: { userId: true } },
        class: {
          include: {
            enrollments: {
              where: {
                student: { userId },
                active: true,
              },
            },
          },
        },
      },
    })
    if (!session || session.status === 'CANCELLED') return null

    const isTeacher = session.teacher.userId === userId
    const isEnrolledStudent = session.class.enrollments.length > 0
    return isTeacher || isEnrolledStudent ? session.status : null
  }

  /** Returns the session's classId if the book belongs to that class, else null. */
  async bookClassId(sessionId: string, bookId: string): Promise<string | null> {
    const book = await this.prisma.book.findFirst({
      where: { id: bookId, class: { sessions: { some: { id: sessionId } } } },
      select: { classId: true },
    })
    return book?.classId ?? null
  }

  // ── Private ───────────────────────────────────────────────────────────────

  /** Teacher of the class or actively enrolled student, else 403. */
  private async assertClassMember(classId: string, userId: string) {
    const count = await this.prisma.class.count({
      where: {
        id: classId,
        OR: [
          { teacher: { userId } },
          { enrollments: { some: { active: true, student: { userId } } } },
        ],
      },
    })
    if (count === 0) throw new ForbiddenException('Você não tem acesso a esta turma')
  }

  private async _getSessionForTeacher(sessionId: string, teacherUserId: string) {
    const session = await this.prisma.session.findUnique({
      where: { id: sessionId },
      include: { teacher: { select: { userId: true } } },
    })
    if (!session) throw new NotFoundException('Sessão não encontrada')
    if (session.teacher.userId !== teacherUserId) {
      throw new ForbiddenException('Apenas o professor desta turma pode fazer esta ação')
    }
    return session
  }
}
