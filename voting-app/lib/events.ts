import { EventEmitter } from 'events'

declare global {
  // eslint-disable-next-line no-var
  var votingEmitter: EventEmitter | undefined
}

const emitter = globalThis.votingEmitter ?? new EventEmitter()
globalThis.votingEmitter = emitter
emitter.setMaxListeners(200)

export default emitter
