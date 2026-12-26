// Write encoded founders into the engine and start their world. Another seed gives a new world.
export function found(core,c,seed=c.seed){
 const genes=[...c.first,...c.second].flat()
 const at=core.genes() // The first call can grow memory, so read the buffer after it.
 new Int32Array(core.memory.buffer,at,65536).set(genes)
 core.found(seed,c.mask,c.flags,c.first.length,c.second.length)
}
