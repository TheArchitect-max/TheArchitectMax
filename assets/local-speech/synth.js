/*
 * Standalone local speech client. SPDX-License-Identifier: GPL-3.0-only
 * The unmodified worker and language modules are from meSpeak 2.0.7.
 * See License.txt and NOTICE.txt in this directory.
 */
let engine = null;
let sequence = 0;

export function dispose() {
  if (engine) engine.close(new Error('Speech worker closed'));
}

function launch() {
  const script = new URL('mespeak-core.js', import.meta.url);
  if (script.origin !== location.origin) throw new Error('Speech requires a local worker');
  const worker = new Worker(script);
  const pending = new Map(), voices = new Map();
  function close(reason) {
    if (engine?.close === close) engine = null;
    worker.terminate();
    for (const task of pending.values()) {
      clearTimeout(task.timer);
      task.reject(reason);
    }
    pending.clear();
    voices.clear();
  }
  function call(job, args) {
    const jobId = ++sequence;
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => close(new Error('Local speech timed out')), 20000);
      pending.set(jobId,{timer,resolve,reject});
      worker.postMessage({job,jobId,args});
    });
  }
  worker.onerror = worker.onmessageerror = () => close(new Error('Local speech worker failed'));
  worker.onmessage = ({data}) => {
    const task = pending.get(data.jobId);
    if (!task) return;
    clearTimeout(task.timer);
    pending.delete(data.jobId);
    if (data.rsp === 'wav' && data.audiodata instanceof ArrayBuffer && data.audiodata.byteLength > 44) {
      task.resolve(data.audiodata);
    } else if (data.rsp === 'voiceLoaded' && data.success) {
      task.resolve(data.message);
    } else {
      task.reject(new Error('Local speech unavailable'));
      close(new Error('Local speech worker stopped'));
    }
  };
  worker.postMessage({job:'useTransferables'});
  function load(language) {
    if (!voices.has(language)) {
      // Text is never included in the URL or sent off this device.
      voices.set(language, call('loadVoice',[new URL(language + '.json',script).href]));
    }
    return voices.get(language);
  }
  return {close,load,call};
}

export async function synthesize({text,lang,role,rate=1,pitch=1}) {
  const language = String(lang).toLowerCase().split(/[-_]/)[0];
  if (!['nl','en'].includes(language)) throw new Error('Unsupported speech language');
  if (typeof text !== 'string' || !text.trim() || text.length > 512) throw new Error('Invalid speech segment');
  const instance = engine || (engine = launch());
  const voice = await instance.load(language);
  if (engine !== instance) throw new Error('Speech cancelled');
  const question = role === 'q' || role === 'interviewer';
  const wpm = Math.round(169 * Math.min(1.6,Math.max(0.65,Number(rate)||1)));
  const tone = Math.round((question ? 53 : 46) * Math.min(1.35,Math.max(0.7,Number(pitch)||1)));
  // UTF-8 bytes for eSpeak's byte-oriented argv. A leading space protects initial hyphens.
  const bytes = new TextEncoder().encode(' ' + text.replaceAll('\u0000',' '));
  const args = ['-w','wav.wav','-a','95','-g','0','-p',String(tone),'-s',String(wpm),
    '-b','1','-v',voice + (question ? '+f2' : ''),'--path=/espeak',String.fromCharCode(...bytes)];
  return instance.call('speak',args);
}
