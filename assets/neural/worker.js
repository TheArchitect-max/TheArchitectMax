// One local WebAssembly thread. All requests name static files in this directory.
import * as ort from './ort.wasm.min.mjs';
ort.env.wasm.numThreads = 1;
ort.env.wasm.proxy = false;
ort.env.wasm.wasmPaths = new URL('./',import.meta.url).href;
ort.env.logLevel = 'error';
const sampleRate = 22050;
// Number of model parts and the revision of the matching pronunciation data.
const editions = new Map([
  ['en-GB', ['en', 5, '55c2eeafb4']],
  ['nl-NL', ['nl', 4, 'f8dd6d25bd']],
  ['de-DE', ['de', 4, '087c78e0f4']],
  ['fr-FR', ['fr', 4, 'ab6a67575c']],
  ['es-ES', ['es', 5, '1ce3343a27']],
  ['it-IT', ['it', 4, 'd46b3a7df3']]
]);

async function asset(name) {
  const url = new URL(name,import.meta.url);
  const response = await fetch(url,{mode:'same-origin',credentials:'omit',redirect:'error'});
  if (!response.ok) throw Error('Unavailable voice data');
  return response;
}
async function loadParts(name,count) {
  const files = await Promise.all(Array.from({length:count},async (_,i) =>
    (await asset(name+'-'+i+'.bin')).arrayBuffer()));
  const bytes = new Uint8Array(files.reduce((n,f)=>n+f.byteLength,0));
  let offset = 0;
  for (const f of files) { bytes.set(new Uint8Array(f),offset); offset += f.byteLength; }
  return bytes;
}
// Decode block-scaled weights into a normal float32 ONNX graph in memory.
function unpack(bytes) {
  const input = new DataView(bytes.buffer);
  const u32 = at => input.getUint32(at,true);
  const size = u32(4), count = u32(8);
  if (u32(0)!==0x31525650 || size>80000000 || count>10000) throw Error('Invalid model');
  const output = new Uint8Array(size);
  const weights = new Int8Array(bytes.buffer);
  let pos = 12+count*8, written = 0;
  for (let i=0;i<count;i++) {
    const dst = u32(12+i*8), n = u32(16+i*8), blocks = Math.ceil(n/64);
    if (dst<written || n*4>size-dst) throw Error('Invalid weights');
    output.set(bytes.subarray(pos,pos+dst-written),written);
    pos += dst-written;
    const values = new Float32Array(blocks*64);
    let at = pos+blocks*4;
    for (let b=0;b<blocks;b++) {
      const scale = input.getFloat32(pos+b*4,true);
      for (let j=0;j<64;j++) values[b*64+j] = weights[at++]*scale;
    }
    output.set(new Uint8Array(values.buffer,0,n*4),dst);
    written = dst+n*4;
    pos = at;
  }
  if (size-written !== bytes.length-pos) throw Error('Incomplete model');
  output.set(bytes.subarray(pos),written);
  return output;
}
async function dictionary(code, revision) {
  const response = await asset(code+'.bin?v='+revision);
  return new Response(response.body.pipeThrough(new DecompressionStream('gzip'))).json();
}
async function openVoice([code, count, revision], profile) {
  const [wasm, model, lexicon] = await Promise.all([
    loadParts('ort',3), loadParts(profile,count), dictionary(code,revision)
  ]);
  ort.env.wasm.wasmBinary = wasm.buffer;
  const graph = unpack(model);
  // Release the compressed copy before allocating the runtime's model.
  model.buffer.transfer?.(0);
  const session = await ort.InferenceSession.create(graph, {
    executionProviders:['wasm'], graphOptimizationLevel:'all', enableCpuMemArena:false,
    enableMemPattern:false, extra:{session:{disable_prepacking:'1'}}
  });
  // The initialized WebAssembly session now owns the weights.
  graph.buffer.transfer?.(0);
  return {code,profile,session,lexicon};
}

function pcm(chunks,volume) {
  const gap = Math.round(sampleRate * .19);
  const frames = chunks.reduce((n,v) => n+v.length,0)+gap*(chunks.length-1);
  const wav = new ArrayBuffer(44+2*frames);
  const header = new DataView(wav);
  const u16 = (p,x)=>header.setUint16(p,x,true);
  const u32 = (p,x)=>header.setUint32(p,x,true);
  u32(0,0x46464952); u32(4,wav.byteLength-8); u32(8,0x45564157);
  u32(12,0x20746d66); u32(16,16); u16(20,1); u16(22,1);
  u32(24,sampleRate); u32(28,2*sampleRate); u16(32,2); u16(34,16);
  u32(36,0x61746164); u32(40,wav.byteLength-44);
  const out = new Int16Array(wav,44);
  let k=0;
  for (const x of chunks) {
    let peak = 0, power = 0;
    for (const v of x) { peak = Math.max(peak,Math.abs(v)); power += v*v; }
    if (!Number.isFinite(peak) || peak<1e-5) throw Error('Silent result');
    const gain = Math.min(.9/peak,volume/Math.sqrt(power/x.length))*32767;
    for (let j=0;j<x.length;j++) out[k++] = x[j]*gain*Math.min(1,j/100,(x.length-1-j)/100);
    k += gap;
  }
  return wav;
}
const scalar = n => new ort.Tensor('int64',BigInt64Array.of(BigInt(n)),[1]);
// The original lexicon remains available even if an update cannot load.
const revisions={"en":"94f3e11c062c","nl":"6cb3f349f454","de":"13966375292e","fr":"812b79d5f326","es":"1f9be4618f70","it":"662684dc515a"};
async function pronunciation(v,text) {
  if (Object.hasOwn(v.lexicon,text)) return v.lexicon[text];
  if (!Object.hasOwn(revisions,v.code)) throw Error('Unknown passage');
  if (!v.additional) {
    const file = v.code+'-extra.json?v='+revisions[v.code];
    const response = await asset(file);
    v.additional = await response.json();
  }
  if (Object.hasOwn(v.additional,text)) return v.additional[text];
  throw Error('Unknown passage');
}
let voice;
async function read({text,lang,role,rate,variant}) {
  const edition = editions.get(lang);
  const code = edition?.[0];
  if (!code || !Number.isFinite(rate) || rate<.8 || rate>1.3) throw Error('Invalid reading');
  // The Dutch narrators are separate single-speaker models. Fetch only
  // the selected one and keep at most one graph in memory.
  const profile = code === 'nl' ? (variant === 'deep' ? 'nl-alex' : 'nl-pim') : code;
  if (voice && voice.code === code && voice.profile !== profile) {
    await voice.session.release();
    voice = undefined;
  }
  if (!voice) voice = await openVoice(edition,profile);
  if (voice.code!==code) throw Error('Voice language changed');
  const phonemes=await pronunciation(voice,text);
  const question = role==='q';
  // Single-speaker models have no speaker input. Spanish uses distinct roles.
  let sid, length = question ? .97 : 1, noise = .5, width = .333;
  if (code === 'en') {
    [sid,length] = question ? [90,1.08] : variant==='warm' ? [95,1.19] : [10,1.15];
    length *= .9; noise = .333; width = .5;
  } else if (code === 'nl') {
    length *= profile === 'nl-alex' ? 1.10 : .92;
  } else if (code === 'es') {
    sid = question ? 1 : 0;
    length *= 1.08;
  } else if (code === 'it') {
    length *= 1.10;
  }
  const scales = new ort.Tensor('float32',Float32Array.of(noise,length/rate,width),[3]);
  const chunks = [];
  for (const part of phonemes) {
    const ids = BigInt64Array.from(atob(part),c=>BigInt(c.charCodeAt(0)));
    const input = new ort.Tensor('int64',ids,[1,ids.length]);
    const feeds = {input,input_lengths:scalar(ids.length),scales};
    if (sid !== undefined) feeds.sid = scalar(sid);
    const result = await voice.session.run(feeds);
    chunks.push(result.output.data);
  }
  return pcm(chunks,question?.095:.11);
}
let current = Promise.resolve();
self.onmessage = ({data}) => {
  current = current.then(async () => {
    try {
      const wav = await read(data);
      self.postMessage({id:data.id,wav},[wav]);
    } catch (e) { self.postMessage({id:data.id,error:String(e.message||e)}); }
  });
};
