'use strict';
const byId=id=>document.getElementById(id);
const all=selector=>document.querySelectorAll(selector);
const make=(tag,text,cls='')=>Object.assign(document.createElement(tag),{textContent:text,className:cls});
all('dialog').forEach(d=>{
  d.querySelector('.close').onclick=()=>d.close();
  d.addEventListener('click',e=>{
    const r=d.getBoundingClientRect();
    if(e.target===d&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))d.close();
  });
});

// Keep the PDF as a direct fallback if scripting is unavailable.
byId('view-resume').onclick=e=>{
 if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
 e.preventDefault();
 byId('resume').showModal();
 byId('resume').scrollTop=0;
};
// Old application links all open the same profile.
function followLink(){
 const key=location.hash.slice(1);
 for(const d of all('dialog[open]'))if(d.id!==key)d.close();
 if(['infra','cloud','sysadmin'].includes(key)){
  history.replaceState(null,'',location.pathname+location.search);
  window.scrollTo(0,0);
 }
 if(['match','lab','resume'].includes(key)){
  const dialog=byId(key);
  if(!dialog.open)dialog.showModal();
 }
}
followLink();
window.addEventListener('hashchange',followLink);

// 3D resources load on demand. Skill buttons remain usable without WebGL.
function script(path){
 return new Promise((resolve,reject)=>{
   const s=document.createElement('script');
   s.src=path;s.onload=resolve;s.onerror=reject;document.head.appendChild(s);
 });
}
let loading;
async function openRack(){
 const d=byId('rack-dialog');
 if(!loading)loading=script('vendor/three.min.js').catch(()=>{}).then(()=>script('rack.js'));
 try{
  await loading;
  if(!byId('units').children.length)throw new Error();
  if(d.open)d.dispatchEvent(new Event('startRack'));
 }catch{
  byId('stage').hidden=true;
  byId('d-text').textContent='The interactive rack is unavailable. See Experience and Personal projects for the tools I use.';
 }
}
all('[data-open]').forEach(b=>b.onclick=()=>{
 const d=byId(b.dataset.open);
 d.showModal();
 if(d.id==='rack-dialog')openRack();
});
byId('copy-email').onclick=async ()=>{
 const msg=byId('copied');
 try{
  await navigator.clipboard.writeText('Lnxsam.patel106@gmail.com');
  msg.textContent='Email copied';
 }catch{
  const range=document.createRange();
  range.selectNodeContents(document.querySelector('footer a'));
  const selection=getSelection();
  selection.removeAllRanges();
  selection.addRange(range);
  msg.textContent='Email selected. Use Copy.';
 }
 setTimeout(()=>msg.textContent='',3500);
};
const form=byId('match').querySelector('form'),input=byId('jd'),results=byId('results');
function compare(){
 const {hits,gaps}=window.matchRole(input.value);
 results.replaceChildren();
 if(!hits.length&&!gaps.length)results.append(make('p','No tool names recognized. Try specific terms like Windows Server, Azure or VMware.'));
 if(hits.length){
  const title=make('h3','Relevant experience');
  const copy=make('button','Copy summary','link');
  const status=make('span','','copy-status');
  status.setAttribute('role','status');
  // Only curated evidence is included. Never send or echo a job posting.
  const notes=['Samarth Patel | Chicago, IL','Lnxsam.patel106@gmail.com | 803-386-5624','',
   ...hits.map(h=>h.label+' ('+h.where+') — '+h.ev)];
  if(gaps.length)notes.push('','Ask about '+gaps.map(g=>g.label).join(', '));
  copy.onclick=async()=>{
   try{
    await navigator.clipboard.writeText(notes.join('\n'));
    status.textContent='Summary copied';
   }catch{
    const text=make('textarea','');
    text.readOnly=true;
    text.setAttribute('aria-label','Select and copy summary');
    text.value=notes.join('\n');
    copy.replaceWith(text);
    text.select();
    status.textContent='Use Copy to save the selected text.';
   }
  };
  results.append(title,copy,status);
 }
 for(const hit of hits){
  const item=document.createElement('article');
  item.append(make('b',hit.label),make('p',hit.ev),make('small',hit.where));
  results.append(item);
 }
 if(gaps.length)results.append(make('h3','Areas to ask about'),make('p',gaps.map(g=>g.label).join(' · ')));
 results.tabIndex=-1;
 results.focus({preventScroll:true});
 results.scrollIntoView({block:'start'});
}
form.onsubmit=e=>{e.preventDefault();compare()};
input.oninput=form.onreset=()=>results.replaceChildren();
byId('sample').onclick=()=>{
 input.value='Sample posting — Support VMware, Azure and Windows Server. Use Ansible for patching. Terraform and AWS experience preferred.';
 compare();
};
for(const key of ['match','lab','resume'])byId(key).addEventListener('close',()=>{
 if(location.hash==='#'+key)history.replaceState(null,'',location.pathname+location.search);
});
