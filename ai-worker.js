// v10: run WebLLM in an isolated worker; the page terminates this worker after fatal errors.
let engine = null;
let queue = Promise.resolve();
self.onmessage = ({data:m}) => {
  const run = async () => {
    try {
      let value;
      if (m.op === 'load') {
        if (!navigator.gpu) throw new Error('AI worker: WebGPUが利用できません');
        const w = await import('https://cdn.jsdelivr.net/npm/@mlc-ai/web-llm@0.2.79/+esm');
        const config = {initProgressCallback: r => self.postMessage({type:'progress',value:r})};
        engine = await w.CreateMLCEngine(m.payload.id, config, m.payload.context ? {context_window_size:m.payload.context} : undefined);
        value = true;
      } else if (m.op === 'chat') {
        if (!engine) throw new Error('Model not loaded');
        value = await engine.chat.completions.create(m.payload);
      } else throw new Error('Unknown AI worker operation');
      self.postMessage({id:m.id,ok:true,value});
    } catch (e) { self.postMessage({id:m.id,ok:false,error:String(e?.message||e)}); }
  };
  queue = queue.then(run,run);
};
