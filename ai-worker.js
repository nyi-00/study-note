// v18: selectable WebLLM/WebGPU or Transformers.js/ONNX Runtime WASM (CPU).
// Only one engine is resident in each worker. CPU models are explicit choices.
const CPU_MODELS = Object.freeze({
  'ONNX-Qwen2.5-0.5B-Instruct-q4-WASM': 'onnx-community/Qwen2.5-0.5B-Instruct',
  'ONNX-Qwen2.5-1.5B-Instruct-q4-WASM': 'onnx-community/Qwen2.5-1.5B-Instruct'
});
let engine = null, cpu = null;
let queue = Promise.resolve();
const report = value => self.postMessage({type:'progress',value});
async function loadCPU(id) {
  const T = await import('https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.8.1');
  T.env.allowLocalModels = false;
  T.env.useBrowserCache = true;
  // GitHub Pages need not provide cross-origin isolation for single-thread WASM.
  T.env.backends.onnx.wasm.numThreads = 1;
  T.env.backends.onnx.wasm.proxy = false;
  const progress_callback = p => report({phase:'chat',text:'CPUモデル準備中：'+String(p.file||p.name||p.status||'')+' '+(Number.isFinite(p.progress)?Math.round(p.progress)+'%':'')});
  const repo = CPU_MODELS[id];
  const tokenizer = await T.AutoTokenizer.from_pretrained(repo,{progress_callback});
  const model = await T.AutoModelForCausalLM.from_pretrained(repo,{device:'wasm',dtype:'q4',progress_callback});
  cpu = {tokenizer,model};
}
function cpuResult(ids, inputLength, max, eosIds, decode) {
  const tail=Array.from(ids.slice(inputLength),Number);
  if (!tail.length || tail.length>max) throw new Error('CPU: 出力トークン数が不正です');
  const eos = new Set(eosIds.map(Number));
  const at=tail.findIndex(x=>eos.has(x));
  // A missing EOS at the limit is a continuation, never a completed note.
  const reason=at>=0?'stop':tail.length===max?'length':null;
  if(!reason)throw new Error('CPU: 終了理由を判定できません');
  const content=decode(at>=0?tail.slice(0,at):tail);
  return {choices:[{message:{content},finish_reason:reason}],usage:{prompt_tokens:inputLength,completion_tokens:tail.length}};
}
async function chatCPU(req) {
  const {tokenizer,model}=cpu;
  const max=Number(req.max_tokens);
  if(!Number.isSafeInteger(max)||max<1)throw new Error('CPU: 出力上限が不正です');
  const prompt=tokenizer.apply_chat_template(req.messages,{tokenize:false,add_generation_prompt:true});
  const inputs=tokenizer(prompt,{add_special_tokens:false});
  let output;
  try {
    const n=inputs.input_ids.dims.at(-1);
    const eosValue=model.generation_config?.eos_token_id??model.config?.eos_token_id??tokenizer.eos_token_id;
    const eos=Array.isArray(eosValue)?eosValue:[eosValue];
    if(eos.some(x=>!Number.isSafeInteger(Number(x))||x==null))throw new Error('CPU: EOS設定を確認できません');
    report({phase:'chat',text:'CPUで生成中（入力 '+n+' トークン／最大 '+max+' トークン）…'});
    // Greedy generation for this experimental backend. Existing JSON callers
    // still validate JSON themselves; no grammar-constrained decoding here.
    output=await model.generate({...inputs,max_new_tokens:max,do_sample:false,eos_token_id:eosValue,return_dict_in_generate:false});
    return cpuResult(output.data,n,max,eos,ids=>tokenizer.decode(ids,{skip_special_tokens:true,clean_up_tokenization_spaces:false}));
  } finally {
    try{output?.dispose?.();}catch(_){}
    for(const t of Object.values(inputs))try{t?.dispose?.();}catch(_){}
  }
}
self.onmessage = ({data:m}) => {
  const run = async () => {
    let stage = m.op, chunks = 0;
    try {
      let value;
      if (m.op === 'load') {
        if(engine||cpu)throw new Error('AI worker: 既にモデルが読み込まれています');
        if(Object.hasOwn(CPU_MODELS,m.payload.id)) {
          stage='CPUモデル読み込み'; await loadCPU(m.payload.id);
        } else {
          if (!navigator.gpu) throw new Error('AI worker: WebGPUが利用できません');
          const w = await import('https://cdn.jsdelivr.net/npm/@mlc-ai/web-llm@0.2.79/+esm');
          const config = {initProgressCallback: r => report(r)};
          engine = await w.CreateMLCEngine(m.payload.id, config, m.payload.context ? {context_window_size:m.payload.context} : undefined);
        }
        value = true;
      } else if (m.op === 'unload') {
        if (engine) { const e=engine;engine=null;await e.unload(); }
        if (cpu) {const c=cpu;cpu=null;await c.model.dispose();}
        value=true;
      } else if (m.op === 'chat') {
        if (!engine&&!cpu) throw new Error('Model not loaded');
        if(cpu){stage='CPU一括生成';value=await chatCPU(m.payload);}
        else {
          const progress = text => report({phase:'chat',text});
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
        }
      } else throw new Error('Unknown AI worker operation');
      self.postMessage({id:m.id,ok:true,value});
    } catch (e) { self.postMessage({id:m.id,ok:false,error:String(e?.message||e)+' ［段階：'+stage+'／ストリーム断片 '+chunks+'］'}); }
  };
  queue = queue.then(run,run);
};
