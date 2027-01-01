// A single on-demand worker per open reader. Do not retain reading history.
let thread, sequence = 0;
const pending = new Map();

export function dispose() {
  thread?.terminate();
  thread = null;
  for (const {reject} of pending.values()) reject(new Error('Voice stopped'));
  pending.clear();
}

export function synthesize({text, lang, rate, role, variant = 'base'}) {
  if (!thread) {
    const current = thread = new Worker(new URL('./worker.js?v=82d0507b42e0',import.meta.url), {type:'module'});
    current.onmessage = ({data}) => {
      const job = pending.get(data.id);
      if (!job || thread !== current) return;
      pending.delete(data.id);
      if (data.wav) job.resolve(data.wav);
      else {
        job.reject(new Error(data.error));
        dispose();
      }
    };
    current.onerror = current.onmessageerror = () => { if (thread === current) dispose(); };
  }
  return new Promise((resolve,reject) => {
    const id = ++sequence;
    pending.set(id,{resolve,reject});
    thread.postMessage({id, text, lang, rate, role, variant});
  });
}
