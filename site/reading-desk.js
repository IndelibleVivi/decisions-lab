/* User-authored reading documents. No transport; scenarios never change saved facts. */
(async () => {
  'use strict';
  const root = document.getElementById('reading-desk'), Core = globalThis.ReadingDeskCore;
  if (!root || !Core) return;
  const KEY = 'decisions-lab-reading-desk-v1';
  let storage=null;
  const channel=typeof BroadcastChannel==='function'?new BroadcastChannel(KEY):null;
  const states = {yes:'成立', no:'不成立', unknown:'未知'};
  const verdicts = {supported:'按条件可支持', blocked:'条件受阻', uncertain:'还缺依据', unconfigured:'尚未连接条件'};
  const marks = {supported:'●', blocked:'×', uncertain:'?', unconfigured:'○'};
  const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const clone = value => JSON.parse(JSON.stringify(value));
  const uid = () => 'r'+crypto.randomUUID().replaceAll('-','');
  const now = () => new Date().toISOString();
  function example() {
    return {id:uid(),title:'一份漂亮的摘要，够用了吗？',question:'同一份工具说明，能支持试用，也能支持完全托付吗？',createdAt:now(),updatedAt:now(),sources:[
      {id:'s1',title:'01 / 工具说明 · 原创合成材料',text:'这款阅读工具在本机处理可复制文字的 PDF，并为摘要保留原文页码。扫描件尚不支持。摘要可辅助初筛，正式引用前仍需回看原文。',url:''},
      {id:'s2',title:'02 / 试用记录 · 原创合成材料',text:'用 20 份中文文本 PDF 试用，18 份摘要覆盖了主要段落。另两份遗漏了表格里的适用条件。暂未检查不同版次之间的差异。',url:''}
    ],conditions:[
      {id:'c1',text:'这次材料是可复制文字的 PDF',state:'yes',sourceIds:['s1'],note:'当前材料由我确认；工具说明限定了输入类型。'},
      {id:'c2',text:'每条摘要都有可回看的原文位置',state:'yes',sourceIds:['s1'],note:'这里按工具说明记录，实际使用时可再核对。'},
      {id:'c3',text:'全部适用条件已被摘要保留',state:'unknown',sourceIds:['s2'],note:'已有遗漏表格条件的反例，尚不能确认当前材料完整。'},
      {id:'c4',text:'当前材料含有未被处理的扫描页',state:'no',sourceIds:['s1'],note:'试着把这一条改成「成立」，看看两个结论是否一起变化。'}
    ],conclusions:[
      {id:'k1',text:'可以用来初筛，再回原文核对',requires:['c1','c2'],defeaters:['c4'],note:'这一判断只支持有人回看的初筛。'},
      {id:'k2',text:'可以只凭摘要判断适用条件',requires:['c1','c2','c3'],defeaters:['c4'],note:'摘要好读，并不等于保留了这个问题需要的全部差异。'}
    ]};
  }
  let library, storedRaw = null, recoveryRaw = null, storageBlocked = false, conflict = false;
  let readingMode = true, hasUnsaved = false;
  let overrides = {}, selected = null, undo = [], saveMessage = '示例尚未保存 · 编辑后保存在当前浏览器', message = '';
  try {
    storage=await ReadingDeskStorage.open();
    storedRaw=await storage.read();
    if (storedRaw) { library = Core.parseWorkspace(JSON.parse(storedRaw)); saveMessage='已从当前浏览器恢复'; }
  } catch (error) { storageBlocked=true; recoveryRaw=storedRaw; saveMessage='本地保存不可用，请导出备份。'+error.message; }
  if (!library) { const d=example(); library={format:'decisions-lab-reading-desk-library',version:1,activeId:d.id,documents:[d]}; }
  const doc = () => library.documents.find(d => d.id===library.activeId);
  let saveQueue=Promise.resolve(), saveGeneration=0;
  function saveHtml(){return `<span>${esc(saveMessage)}</span>${conflict?'<button type="button" data-action="reload">重新载入</button>':''}${recoveryRaw?'<button type="button" data-action="recover">导出原始存储</button>':''}<button type="button" class="text-button" data-action="delete-document">移除这份阅读</button>`;}
  function refreshSave(){const el=root.querySelector('.desk-save');if(el)el.innerHTML=saveHtml();}
  function persist() {
    hasUnsaved=true;
    if(storageBlocked||conflict||!storage){
      saveMessage=conflict?'另一标签页已修改资料；本页停止保存。请先导出，再重新载入。':'尚未保存到浏览器，请导出备份';
      refreshSave();return;
    }
    const value=JSON.stringify(Core.parseWorkspace(library)), generation=++saveGeneration;
    saveMessage='正在保存…';refreshSave();
    saveQueue=saveQueue.then(async()=>{
      if(conflict)throw Object.assign(Error('另一标签页已修改资料；本页停止保存。请先导出，再重新载入。'),{name:'ReadingConflictError'});
      await storage.write(storedRaw,value);storedRaw=value;
      if(generation===saveGeneration){hasUnsaved=false;saveMessage='已保存到当前浏览器';}
      channel?.postMessage('saved');
    }).catch(error=>{hasUnsaved=true;if(error.name==='ReadingConflictError')conflict=true;saveMessage=conflict?error.message:'保存失败，请导出备份：'+error.message;}).finally(refreshSave);
  }
  function commit(fn) {
    const previous=clone(library), candidate=clone(library);
    fn(candidate, candidate.documents.find(d=>d.id===candidate.activeId));
    library=Core.parseWorkspace(candidate); undo.push(previous); if(undo.length>30)undo.shift();
    overrides={}; selected=null; persist(); render();
  }
  function notice(text) { message=text; const el=root.querySelector('.desk-notice'); if(el){el.textContent=text;el.hidden=!text;} }
  function download(text, name, type='application/json') {
    const url=URL.createObjectURL(new Blob([text],{type})), a=document.createElement('a'); a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
  }
  function sourceLinks(condition) {
    if(!condition.sourceIds.length)return '<span class="desk-no-source">尚未附出处 · 人工判断</span>';
    return condition.sourceIds.map(id=>`<button type="button" class="desk-link" data-action="source" data-id="${esc(id)}">↖ ${esc(doc().sources.find(s=>s.id===id).title||'未命名材料')}</button>`).join('');
  }
  function render(focusKey) {
    const d=doc(), comparison=Core.compare(d,overrides), n=Object.keys(overrides).length;
    root.innerHTML=`<div class="desk-library"><label>我的阅读<select id="desk-document" aria-label="选择阅读">${library.documents.map(x=>`<option value="${esc(x.id)}"${x.id===d.id?' selected':''}>${esc(x.title||'未命名阅读')}</option>`).join('')}</select></label><button type="button" data-action="new">＋ 新阅读</button><button type="button" data-action="example" class="text-button">装入示例</button><div class="desk-file-tools"><button type="button" data-action="import" class="text-button">导入</button><button type="button" data-action="export" class="text-button">导出 JSON ↗</button><button type="button" data-action="undo" class="text-button"${undo.length?'':' disabled'}>撤回编辑 ↶</button></div></div>
    <div class="desk-document-heading"><div><p class="eyebrow">READING DESK / ${String(d.sources.length).padStart(2,'0')} MATERIALS</p><h3>${esc(d.title||'未命名阅读')}</h3><p>${esc(d.question||'先放入一段材料，再写下你想判断的事。')}</p></div><button type="button" class="text-button" data-action="meta">编辑题目 ↗</button></div>
    <div class="desk-save">${saveHtml()}</div>
    <p class="desk-notice" role="status"${message?'':' hidden'}>${esc(message)}</p>
    <div class="desk-scenario-bar"><div><span class="desk-scenario-light${n?' active':''}"></span><b>${n?'假设推演中':'从一个「假如」开始'}</b><span>${n?`临时改变 ${n} 个条件 · ${comparison.changedIds.length} 个结论改变状态`:'点选条件状态，原判断会留在旁边。'}</span></div>${n?'<button type="button" data-action="reset">回到当前判断 ↶</button>':`<button type="button" data-action="try"${d.conditions.length?'':' disabled'}>试改一个条件 ↓</button>`}</div>
    <div class="desk-grid"><section class="desk-materials" aria-labelledby="desk-materials-title"><div class="desk-column-heading"><h4 id="desk-materials-title">01 <span>材料</span></h4><button type="button" class="text-button" data-action="add-source">＋ 添加</button></div><div class="desk-source-list">${d.sources.map((s,i)=>`<article class="desk-source${selected&&d.conditions.find(c=>c.id===selected)?.sourceIds.includes(s.id)?' is-linked':''}" id="desk-source-${esc(s.id)}" tabindex="-1"><div class="desk-source-top"><span>［${String(i+1).padStart(2,'0')}］</span><button type="button" class="text-button" data-action="edit-source" data-id="${esc(s.id)}" aria-label="编辑材料 ${esc(s.title)}">编辑 ↗</button></div><h5>${esc(s.title||'未命名材料')}</h5><blockquote>${esc(s.text||'还没有原文片段。')}</blockquote>${s.url?`<a href="${esc(s.url)}" target="_blank" rel="noopener noreferrer">打开来源 ↗</a>`:''}<button type="button" class="desk-source-condition" data-action="source-condition" data-id="${esc(s.id)}">从这段材料写条件 ↗</button></article>`).join('')||'<div class="desk-empty"><span>“ ”</span><p>放入你正在读的一段话。<br>原文会一直留在这里。</p><button type="button" data-action="add-source">放入第一段材料</button></div>'}</div></section>
    <section class="desk-conditions" aria-labelledby="desk-conditions-title"><div class="desk-column-heading"><h4 id="desk-conditions-title">02 <span>条件</span></h4><button type="button" class="text-button" data-action="add-condition">＋ 添加</button></div><p class="desk-column-hint">临时改变条件。编辑按钮修改保存的判断。</p>${d.conditions.map((c,i)=>`<article class="desk-condition${Object.hasOwn(overrides,c.id)?' is-changed':''}${selected===c.id?' is-selected':''}" id="desk-condition-${esc(c.id)}"><div class="desk-condition-top"><span>C${i+1}</span><button type="button" class="text-button" data-action="edit-condition" data-id="${esc(c.id)}" aria-label="编辑条件 ${esc(c.text)}">编辑 ↗</button></div><h5>${esc(c.text||'未命名条件')}</h5><div class="desk-switch" role="group" aria-label="假设：${esc(c.text)}">${Object.entries(states).map(([value,label])=>`<button type="button" data-action="toggle" data-id="${esc(c.id)}" data-state="${value}" aria-pressed="${(overrides[c.id]??c.state)===value}" data-focus="${esc(c.id)}-${value}">${label}</button>`).join('')}</div><div class="desk-baseline">当前判断 <b>${states[c.state]}</b>${Object.hasOwn(overrides,c.id)?`<span>→ 假设${states[overrides[c.id]]}</span>`:''}</div><div class="desk-mobile-result">${d.conclusions.map((k,j)=>[...k.requires,...k.defeaters].includes(c.id)?`<button type="button" data-action="result" data-id="${esc(k.id)}">K${j+1} ${verdicts[comparison.scenario[j].status]} ↓</button>`:'').join('')}</div><div class="desk-citations">${sourceLinks(c)}</div>${c.note?`<details><summary>判断备注</summary><p>${esc(c.note)}</p></details>`:''}</article>`).join('')||'<div class="desk-empty"><span>?</span><p>从材料里写出一个条件，<br>未知也可以留下来。</p><button type="button" data-action="add-condition">写下第一个条件</button></div>'}</section>
    <section class="desk-results" aria-labelledby="desk-results-title"><div class="desk-column-heading"><h4 id="desk-results-title">03 <span>结论会怎样</span></h4><button type="button" class="text-button" data-action="add-conclusion">＋ 添加</button></div><p class="desk-column-hint">由你写下的必要条件和推翻条件共同决定。</p><div id="desk-comparison" aria-live="polite">${d.conclusions.map((c,i)=>{
      const a=comparison.baseline[i], b=comparison.scenario[i], changed=a.status!==b.status;
      const reason=b.status==='blocked'?'这些条件阻止了支持':b.status==='uncertain'?'还需要弄清楚':b.status==='unconfigured'?'先连接至少一个必要条件':'所有必要条件成立，推翻条件均不成立';
      const ids=b.status==='blocked'?b.blockedBy:b.status==='uncertain'?b.missing:[];
      return `<article id="desk-result-${esc(c.id)}" class="desk-result${changed?' has-shift':''}" data-verdict="${b.status}"><div class="desk-result-top"><span>K${i+1}${changed?' / CHANGED':''}</span><button type="button" class="text-button" data-action="edit-conclusion" data-id="${esc(c.id)}" aria-label="编辑结论 ${esc(c.text)}">编辑 ↗</button></div><h5>${esc(c.text||'未命名结论')}</h5><div class="desk-verdict-pair"><div><small>当前</small><strong data-status="${a.status}">${marks[a.status]} ${verdicts[a.status]}</strong></div><span aria-hidden="true">→</span><div><small>${n?'假如如此':'推演'}</small><strong data-status="${b.status}">${marks[b.status]} ${verdicts[b.status]}</strong></div></div><p class="desk-reason">${reason}</p>${ids.map(id=>`<button type="button" class="desk-reason-link" data-action="condition" data-id="${esc(id)}">${esc(d.conditions.find(x=>x.id===id).text||'未命名条件')} ↗</button>`).join('')}<div class="desk-connections">${c.requires.map(id=>`<button type="button" data-action="condition" data-id="${esc(id)}">需要 C${d.conditions.findIndex(x=>x.id===id)+1}</button>`).join('')}${c.defeaters.map(id=>`<button type="button" data-action="condition" data-id="${esc(id)}">推翻 C${d.conditions.findIndex(x=>x.id===id)+1}</button>`).join('')}</div>${c.note?`<p class="desk-result-note">${esc(c.note)}</p>`:''}</article>`;
    }).join('')||'<div class="desk-empty"><span>∴</span><p>写下一个你想检视的结论，<br>把它与条件连接起来。</p><button type="button" data-action="add-conclusion">写下第一个结论</button></div>'}</div></section></div>
    <div class="desk-foot"><p>材料与判断由你录入；推演只计算这些条件的关系，不自动判定原文真伪。假设不写回当前判断，刷新后归零。</p><button type="button" data-action="report">导出这次推演 .md ↗</button></div><details class="desk-help"><summary>怎样用 · 保存与隐私</summary><p>先贴原文，再写条件并附出处，最后为结论勾选「必须成立」和「一旦成立就推翻」。所有必要条件都成立、所有推翻条件都不成立时，结论才显示可支持；任一关键项未知便保留缺口。这里不自动检查是否漏列了其他条件。</p><p>编辑保存到当前浏览器的这个网站地址，无上传、无模型请求。换浏览器、换端口或清除站点数据不会携带资料，请用 JSON 导出备份；导入总是新增一份，不覆盖已有阅读。推演 Markdown 包含临时假设及比较，JSON 只保存原判断。撤回保留本次打开期间最近 30 次编辑。</p><a href="docs/studio.html#阅读桌">完整用法 ↗</a></details><input type="file" id="desk-file" accept=".json,application/json" hidden>`;
    root.hidden=!readingMode;
    if(focusKey)root.querySelector(`[data-focus="${CSS.escape(focusKey)}"]`)?.focus({preventScroll:true});
  }
  const dialog=document.createElement('dialog'); dialog.className='desk-dialog';dialog.setAttribute('aria-labelledby','desk-dialog-title'); document.getElementById('research-studio').append(dialog);
  let editing=null;
  function editor(kind,id=null,seed={}) {
    const d=doc(), plural={source:'sources',condition:'conditions',conclusion:'conclusions'}[kind], item=id?d[plural].find(x=>x.id===id):seed;
    editing={kind,id};
    const field=(name,label,value,max=5000,rows=1)=>`<label>${label}${rows>1?`<textarea name="${name}" rows="${rows}" maxlength="${max}">${esc(value||'')}</textarea>`:`<input name="${name}" value="${esc(value||'')}" maxlength="${max}">`}</label>`;
    const checklist=(name,items,checked=[])=>items.length?items.map(x=>`<label class="desk-check"><input type="checkbox" name="${name}" value="${esc(x.id)}"${checked.includes(x.id)?' checked':''}><span>${esc(x.text||x.title||'未命名')}</span></label>`).join(''):'<p class="desk-muted">先添加条件或材料，再回来连接。</p>';
    let fields='';
    if(kind==='meta')fields=field('title','阅读名称',d.title,300)+field('question','这次想弄清楚什么？',d.question,5000,3);
    if(kind==='source')fields=field('title','材料名称 / 页码 / 版本',item.title,300)+field('text','原文片段',item.text,100000,8)+field('url','来源链接（可留空，http / https）',item.url,2000);
    if(kind==='condition')fields=field('text','一个可以判断的条件',item.text,5000,2)+`<label>当前判断<select name="state">${Object.entries(states).map(([k,v])=>`<option value="${k}"${(item.state||'unknown')===k?' selected':''}>${v}</option>`).join('')}</select></label><fieldset><legend>依据哪些材料？</legend>${checklist('sourceIds',d.sources,item.sourceIds)}</fieldset>`+field('note','判断备注 / 为什么仍未知',item.note,10000,3);
    if(kind==='conclusion')fields=field('text','想检视的结论',item.text,5000,2)+`<fieldset><legend>必须全部成立</legend>${checklist('requires',d.conditions,item.requires)}</fieldset><fieldset><legend>其中任一成立，就不支持此结论</legend>${checklist('defeaters',d.conditions,item.defeaters)}</fieldset>`+field('note','适用范围 / 补充说明',item.note,10000,3);
    dialog.innerHTML=`<form id="desk-edit-form"><p class="eyebrow">EDIT THE BASIS / 修改当前判断</p><h3 id="desk-dialog-title">${{meta:'这一页，为了什么？',source:'把原文留下来',condition:'这件事，现在成立吗？',conclusion:'它依赖什么？'}[kind]}</h3>${fields}<p class="desk-dialog-error" role="alert" hidden></p><div class="desk-dialog-actions"><button type="submit" class="primary">保存${Object.keys(overrides).length?'并结束假设':''}</button><button type="button" data-close>取消</button>${id?'<button type="button" class="text-button" data-delete>移除</button>':''}</div><p class="desk-muted">保存会修改原判断，并清空临时假设。可用「撤回编辑」恢复。</p></form>`;
    dialog.showModal();dialog.querySelector('input,textarea')?.focus();
  }
  dialog.addEventListener('click',event=>{
    if(event.target.closest('[data-close]'))dialog.close();
    if(event.target.closest('[data-delete]')){
      const {kind,id}=editing, d=doc();
      try {
        if(kind==='source'&&d.conditions.some(c=>c.sourceIds.includes(id)))throw Error('这份材料仍被条件引用，请先编辑条件解除关联。');
        if(kind==='condition'&&d.conclusions.some(c=>[...c.requires,...c.defeaters].includes(id)))throw Error('这个条件仍被结论引用，请先编辑结论解除关联。');
        commit((lib,current)=>{const key={source:'sources',condition:'conditions',conclusion:'conclusions'}[kind];current[key]=current[key].filter(x=>x.id!==id);current.updatedAt=now();});dialog.close();
      } catch(error){dialogError(error.message);}
    }
  });
  function dialogError(text){const el=dialog.querySelector('.desk-dialog-error');el.textContent=text;el.hidden=false;}
  dialog.addEventListener('submit',event=>{
    event.preventDefault();const data=new FormData(event.target), {kind,id}=editing, savedId=id||uid();
    try {
      commit((lib,d)=>{
        if(kind==='meta'){d.title=String(data.get('title'));d.question=String(data.get('question'));}
        else {
          let item={id:savedId};
          if(kind==='source')Object.assign(item,{title:String(data.get('title')),text:String(data.get('text')),url:String(data.get('url')).trim()});
          if(kind==='condition')Object.assign(item,{text:String(data.get('text')),state:data.get('state'),sourceIds:data.getAll('sourceIds'),note:String(data.get('note'))});
          if(kind==='conclusion')Object.assign(item,{text:String(data.get('text')),requires:data.getAll('requires'),defeaters:data.getAll('defeaters'),note:String(data.get('note'))});
          const key={source:'sources',condition:'conditions',conclusion:'conclusions'}[kind]; if(id)d[key][d[key].findIndex(x=>x.id===id)]=item;else d[key].push(item);
        }d.updatedAt=now();
      });dialog.close();
      root.querySelector(kind==='meta'?'[data-action="meta"]':`[data-action="edit-${kind}"][data-id="${savedId}"]`)?.focus();
    }catch(error){dialogError(error.message);}
  });
  function report() {
    const d=doc(),c=Core.compare(d,overrides), lines=[`# ${d.title}`,'',d.question,'','> 人工录入的条件推演，不是事实认证。','',`导出时间：${now()}`,'','## 条件（当前 → 假设）',''];
    for(const x of d.conditions)lines.push(`- ${x.text}：${states[x.state]} → ${states[overrides[x.id]??x.state]}`,`  - 来源：${x.sourceIds.map(id=>d.sources.find(s=>s.id===id).title).join('；')||'人工判断 / 未附来源'}`,`  - 备注：${x.note}`);
    lines.push('','## 结论','');d.conclusions.forEach((x,i)=>{const r=c.scenario[i];lines.push(`### ${x.text}`,'',`${verdicts[c.baseline[i].status]} → ${verdicts[r.status]}`,`必要条件：${x.requires.map(id=>d.conditions.find(y=>y.id===id).text).join('；')||'未配置'}`,`推翻条件：${x.defeaters.map(id=>d.conditions.find(y=>y.id===id).text).join('；')||'未列出'}`,`尚未知：${r.missing.map(id=>d.conditions.find(y=>y.id===id).text).join('；')||'无'}`,`阻止支持：${r.blockedBy.map(id=>d.conditions.find(y=>y.id===id).text).join('；')||'无'}`,x.note,'');});
    lines.push('## 材料','');for(const s of d.sources)lines.push(`### ${s.title}`,'',s.text,'',s.url,'');
    download(lines.join('\n'),'reading-comparison.md','text/markdown;charset=utf-8');
  }
  root.addEventListener('click',event=>{
    const b=event.target.closest('[data-action]');if(!b)return;const action=b.dataset.action,id=b.dataset.id;
    try {
      if(action==='toggle'){const state=b.dataset.state;if(state===doc().conditions.find(c=>c.id===id).state)delete overrides[id];else overrides[id]=state;selected=id;render(`${id}-${state}`);}
      else if(action==='try'){const c=doc().conditions.find(x=>x.state==='unknown')||doc().conditions[0];if(c){selected=c.id;render();const el=document.getElementById('desk-condition-'+c.id);el.scrollIntoView({block:'center',behavior:'instant'});el.querySelector('[data-state="yes"]').focus({preventScroll:true});}}
      else if(action==='reset'){overrides={};selected=null;render();root.querySelector('[data-action="try"]')?.focus({preventScroll:true});}
      else if(action==='meta')editor('meta');
      else if(action.startsWith('add-')||action.startsWith('edit-'))editor(action.split('-')[1],id);
      else if(action==='new'||action==='example'){commit(lib=>{const d=action==='new'?Core.blankDocument(uid(),now()):example();lib.documents.push(d);lib.activeId=d.id;});if(action==='new')editor('meta');}
      else if(action==='undo'&&undo.length){library=undo.pop();overrides={};selected=null;persist();render();root.querySelector('[data-action="undo"]')?.focus({preventScroll:true});}
      else if(action==='export')download(Core.exportDocument(doc()),'reading-desk.json');
      else if(action==='report')report();
      else if(action==='import')root.querySelector('#desk-file').click();
      else if(action==='recover')download(recoveryRaw,'reading-desk-recovery.txt','text/plain');
      else if(action==='reload'){if(confirm('重新载入另一标签页的版本？本页未保存内容请先导出。'))location.reload();}
      else if(action==='delete-document'){if(confirm('移除这份阅读？可在本次打开期间撤回，重要内容请先导出。'))commit(lib=>{lib.documents=lib.documents.filter(d=>d.id!==lib.activeId);if(!lib.documents.length)lib.documents=[Core.blankDocument(uid(),now())];lib.activeId=lib.documents[0].id;});}
      else if(action==='source-condition'){const selection=window.getSelection(), excerpt=document.querySelector('#desk-source-'+CSS.escape(id)+' blockquote');const text=selection&&excerpt?.contains(selection.anchorNode)?selection.toString().slice(0,5000):'';editor('condition',null,{text,state:'unknown',sourceIds:[id],note:''});}
      else if(action==='source'){const el=document.getElementById('desk-source-'+id);el?.scrollIntoView({block:'nearest',behavior:'instant'});el?.focus({preventScroll:true});}
      else if(action==='result'){const el=document.getElementById('desk-result-'+id);el?.scrollIntoView({block:'center',behavior:'instant'});el?.querySelector('button')?.focus({preventScroll:true});}
      else if(action==='condition'){selected=id;render();const el=document.getElementById('desk-condition-'+id);el?.scrollIntoView({block:'nearest',behavior:'instant'});el?.querySelector('button[data-action="toggle"]')?.focus({preventScroll:true});}
    }catch(error){notice(error.message);}
  });
  root.addEventListener('change',async event=>{
    if(event.target.id==='desk-document'){library.activeId=event.target.value;overrides={};selected=null;persist();render();root.querySelector('#desk-document').focus({preventScroll:true});}
    if(event.target.id==='desk-file'){
      const file=event.target.files?.[0]; if(!file)return;
      try {if(file.size>2*1024*1024)throw Error('文件超过 2 MB，未导入。');const imported=Core.importDocument(await file.text(),uid(),now());commit(lib=>{lib.documents.push(imported);lib.activeId=imported.id;});notice('已作为新阅读导入，原有资料保持不变。');}
      catch(error){notice('导入失败，原有资料保持不变：'+error.message);event.target.value='';}
    }
  });
  window.addEventListener('beforeunload',event=>{if(hasUnsaved){event.preventDefault();event.returnValue='';}});
  async function checkExternalChange(){if(!storage||storageBlocked)return;await saveQueue;try{if(await storage.read()!==storedRaw){conflict=true;persist();}}catch(error){saveMessage='读取本地资料失败，请导出备份：'+error.message;hasUnsaved=true;refreshSave();}}
  if(channel)channel.onmessage=checkExternalChange;
  window.addEventListener('focus',checkExternalChange);
  function mode(reading,changeHash=false){
    readingMode=reading;
    root.hidden=!reading;document.getElementById('studio-research-panel').hidden=reading;
    document.getElementById('desk-mode-reading').setAttribute('aria-pressed',String(reading));document.getElementById('desk-mode-research').setAttribute('aria-pressed',String(!reading));
    if(changeHash)history.replaceState(null,'',reading?'#reading-desk':'#research-studio');
  }
  document.getElementById('desk-mode-reading').addEventListener('click',()=>mode(true,true));
  document.getElementById('desk-mode-research').addEventListener('click',()=>mode(false,true));
  window.addEventListener('hashchange',()=>{if(location.hash.startsWith('#study-')||location.hash==='#research-studio')mode(false);if(location.hash==='#reading-desk')mode(true);});
  render();mode(!(location.hash.startsWith('#study-')||location.hash==='#research-studio'));
})();
