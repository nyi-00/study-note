// v16: use ordinary non-streaming completion by default. WebLLM owns conversation reset.
let engine = null;
let queue = Promise.resolve();
self.onmessage = ({data:m}) => {
  const run = async () => {
    let stage = m.op, chunks = 0;
    try {
      let value;
      if (m.op === 'load') {
        if (!navigator.gpu) throw new Error('AI worker: WebGPUが利用できません');
        const w = await import('https://cdn.jsdelivr.net/npm/@mlc-ai/web-llm@0.2.79/+esm');
        const config = {initProgressCallback: r => self.postMessage({type:'progress',value:r})};
        engine = await w.CreateMLCEngine(m.payload.id, config, m.payload.context ? {context_window_size:m.payload.context} : undefined);
        value = true;
      } else if (m.op === 'unload') {
        if (engine) { const e=engine;engine=null;await e.unload(); }
        value=true;
      } else if (m.op === 'chat') {
        if (!engine) throw new Error('Model not loaded');
        const progress = text => self.postMessage({type:'progress',value:{phase:'chat',text}});
        stage = '一括生成（入力・出力の区別不可）'; progress(stage+'…');
        if (m.payload.stream === true && !m.payload.response_format) {
          stage='ストリーミング入力・最初の出力待ち';
          const stream = await engine.chat.completions.create(m.payload);
          let content='', finish_reason=null;
          for await (const part of stream) {
            const choice=part.choices?.[0];
            if (choice?.delta?.content) {content+=choice.delta.content; chunks++; stage='出力生成中';}
            if (choice?.finish_reason) finish_reason=choice.finish_reason;
          }
          if (!finish_reason) throw new Error('AI worker: 出力が正常終了しませんでした');
          value={choices:[{message:{content},finish_reason}]};
        } else {
          value=await engine.chat.completions.create({...m.payload,stream:false});
        }
      } else throw new Error('Unknown AI worker operation');
      self.postMessage({id:m.id,ok:true,value});
    } catch (e) { self.postMessage({id:m.id,ok:false,error:String(e?.message||e)+' ［段階：'+stage+'／ストリーム断片 '+chunks+'］'}); }
  };
  queue = queue.then(run,run);
};
