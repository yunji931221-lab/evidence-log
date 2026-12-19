// 휴대폰 안에서 음성을 글자로 바꾸는 작업자 (Whisper, 외부 전송 없음)
import {pipeline, env} from './lib/transformers.min.js';
env.allowLocalModels = false;
env.backends.onnx.wasm.wasmPaths = new URL('./lib/', self.location.href).href;
env.backends.onnx.wasm.numThreads = self.crossOriginIsolated ? Math.min(4, navigator.hardwareConcurrency || 2) : 1;
let asr = null, loaded = '';
async function load(model){
  if (asr && loaded === model) return;
  asr = null;
  asr = await pipeline('automatic-speech-recognition', model, {
    device: 'wasm', dtype: 'q8',
    progress_callback: p => { if (p.status === 'progress') postMessage({type:'load', file:p.file, loaded:p.loaded, total:p.total}); }
  });
  loaded = model;
}
self.onmessage = async e => {
  const {id, audio, model} = e.data;
  try {
    await load(model);
    postMessage({type:'ready', id});
    const out = await asr(audio, {language:'korean', task:'transcribe', return_timestamps:true, chunk_length_s:30, stride_length_s:5});
    postMessage({type:'done', id, chunks: out.chunks?.length ? out.chunks : [{timestamp:[0, audio.length/16000], text: out.text || ''}]});
  } catch (err) {
    postMessage({type:'error', id, msg: String(err?.message || err)});
  }
};
