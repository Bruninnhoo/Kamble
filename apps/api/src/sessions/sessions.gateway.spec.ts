import { ConfigService } from '@nestjs/config'
import { JwtService } from '@nestjs/jwt'
import { WsException } from '@nestjs/websockets'
import { Namespace } from 'socket.io'
import { SessionsGateway } from './sessions.gateway'
import { SessionsService } from './sessions.service'

type FakeSocket = { id: string; userId: string; role: string; rooms: Set<string>; emit: jest.Mock }

const socket = (id: string, rooms: string[]): FakeSocket => ({
  id,
  userId: `user-${id}`,
  role: 'STUDENT',
  rooms: new Set([id, ...rooms]),
  emit: jest.fn(),
})

const setup = () => {
  const gateway = new SessionsGateway(
    {} as JwtService,
    {} as ConfigService,
    {} as SessionsService,
  )
  const inRoom = socket('a', ['session-1'])
  const peer = socket('b', ['session-1'])
  const outsider = socket('c', ['session-2'])
  const roomEmit = jest.fn()
  const toRoom = jest.fn(() => ({ emit: roomEmit }))
  gateway.server = {
    sockets: new Map([inRoom, peer, outsider].map((s) => [s.id, s])),
    to: toRoom,
  } as unknown as Namespace
  return { gateway, inRoom, peer, outsider, roomEmit, toRoom }
}

type Client = Parameters<SessionsGateway['handleOffer']>[0]
const asClient = (s: FakeSocket) => s as unknown as Client

describe('SessionsGateway signals', () => {
  const signal = { type: 'offer', sdp: 'x' }

  it('relays a signal between two sockets in the same room', () => {
    const { gateway, inRoom, peer } = setup()
    gateway.handleOffer(asClient(inRoom), { sessionId: 'session-1', to: 'b', signal })
    expect(peer.emit).toHaveBeenCalledWith('offer', { from: 'a', signal })
  })

  it('refuses a sender outside the room', () => {
    const { gateway, outsider, peer } = setup()
    expect(() =>
      gateway.handleAnswer(asClient(outsider), { sessionId: 'session-1', to: 'b', signal }),
    ).toThrow(WsException)
    expect(peer.emit).not.toHaveBeenCalled()
  })

  it('refuses a recipient outside the room', () => {
    const { gateway, inRoom, outsider } = setup()
    expect(() =>
      gateway.handleIceCandidate(asClient(inRoom), { sessionId: 'session-1', to: 'c', signal }),
    ).toThrow(WsException)
    expect(outsider.emit).not.toHaveBeenCalled()
  })

  it('refuses a recipient that is not connected', () => {
    const { gateway, inRoom } = setup()
    expect(() =>
      gateway.handleOffer(asClient(inRoom), { sessionId: 'session-1', to: 'gone', signal }),
    ).toThrow(WsException)
  })
})

describe('SessionsGateway chat', () => {
  it('sends a message from a socket in the room', () => {
    const { gateway, inRoom, roomEmit, toRoom } = setup()
    gateway.handleChatMessage(asClient(inRoom), { sessionId: 'session-1', message: 'hi' })
    expect(toRoom).toHaveBeenCalledWith('session-1')
    expect(roomEmit).toHaveBeenCalledWith(
      'chat-message',
      expect.objectContaining({ from: 'a', message: 'hi' }),
    )
  })

  it('refuses a sender outside the room', () => {
    const { gateway, outsider, roomEmit } = setup()
    expect(() =>
      gateway.handleChatMessage(asClient(outsider), { sessionId: 'session-1', message: 'hi' }),
    ).toThrow(WsException)
    expect(roomEmit).not.toHaveBeenCalled()
  })
})
