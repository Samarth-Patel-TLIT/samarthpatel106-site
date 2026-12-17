'use strict';
const byId=id=>document.getElementById(id);
const all=selector=>document.querySelectorAll(selector);
const make=(tag,text,cls='')=>Object.assign(document.createElement(tag),{textContent:text,className:cls});
const menu=document.querySelector('.menu');
function showMenu(open){
  menu.setAttribute('aria-expanded',String(open));
  byId('nav').classList.toggle('open',open);
}
menu.onclick=()=>showMenu(!byId('nav').classList.contains('open'));
document.addEventListener('click',e=>{if(!menu.contains(e.target))showMenu(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&byId('nav').classList.contains('open')){showMenu(false);menu.focus()}});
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
const cases={
 storage:['powerstore','What had to stay online','Production workloads needed to keep running as they moved to a new Dell PowerStore 500T array.',
 'I agreed on maintenance windows with application and server owners, configured SAN zoning and created datastores. I then moved the workloads using live storage migration.',
 'I migrated 45 TB of production workloads without service disruption.'],
 vmware:['vsphere','The constraint','The eight-host cluster ran 180+ virtual machines. They needed to stay online during the move from ESXi 7.0.3 to 8.x.',
 'I ran pre-checks, used vMotion to move workloads off one host at a time and placed that host in maintenance mode. I validated each change before moving on.',
 'I upgraded the production ESXi cluster and vCenter Server to 8.x.'],
 linux:['fleet','The environment','I supported more than 15,000 Unix and Linux servers at Verizon, including RHEL, CentOS, Solaris and AIX.',
 'I used Red Hat Satellite and Kickstart for repeatable RHEL builds on virtual and physical servers. I wrote Ansible playbooks and Bash scripts for patching, user management and health checks.',
 'The team spent less time on manual steps and built RHEL servers more consistently.']
};
const stories=Array.from(all('[data-story]'));
const storyModal=byId('story'), video=byId('case-video'), videoStatus=byId('video-status');
const videoInfo=videoStatus.textContent;
// Repeat each caption below the player where in-frame text gets small.
const captions = {
  storage: ['I needed to move production workloads to Dell PowerStore 500T.', 'I scheduled the move with application and server owners.', 'I configured SAN zoning and created the new datastores.', 'I used live migration to move data between the two arrays.', 'I moved the workloads to PowerStore while services stayed online.'],
  vmware: ['I upgraded ESXi and vCenter from version 7 to 8.', 'After pre-checks, I used vMotion to move VMs off one host.', 'I put that host into maintenance mode and upgraded ESXi.', 'I checked each host before repeating the process on the next.', 'The ESXi hosts and vCenter were running version 8.x.'],
  linux: ['I supported a 24/7 Unix and Linux fleet at Verizon.', 'I used Red Hat Satellite and Kickstart to build RHEL servers.', 'I automated patching and configuration with Ansible and Bash.', 'My scripts also handled user management and routine health checks.', 'Automation reduced the manual work behind RHEL deployments.']
};
const caption=make('p','','mobile-caption');
video.after(caption);
video.addEventListener('timeupdate',()=>{
 const lines=captions[video.dataset.case];
 if(!lines)return;
 const next=lines[Math.min(4, Math.floor(video.currentTime/4.8))];
 if(caption.textContent!==next)caption.textContent=next;
});

// Native dialog close covers the button, backdrop and Escape.
storyModal.addEventListener('close',()=>{
 if(storyModal.open)return;
 video.pause();
 video.removeAttribute('src');
 video.load();
});
video.addEventListener('playing',()=>videoStatus.textContent=videoInfo);
video.addEventListener('error',()=>videoStatus.textContent='Video unavailable');

function showCase(button){
 const [key,heading,context,method,result]=cases[button.dataset.story];
 byId('case-kicker').textContent=button.querySelector('.kicker').textContent;
 byId('case-title').textContent=button.querySelector('strong').textContent;
 byId('case-diagram').open=false;
 byId('case-figure').replaceChildren(byId('figure-'+key).content.cloneNode(true));
 byId('case-copy').replaceChildren(make('h3',heading),make('p',context),
  make('h3','What I did'),make('p',method),make('p',result,'outcome'));
 byId('next').onclick=()=>showCase(stories[(stories.indexOf(button)+1)%stories.length]);

 videoStatus.textContent=videoInfo;
 const link=byId('video-link');
 link.href=button.dataset.video;
 video.poster=button.querySelector('img').getAttribute('src');
 if(!storyModal.open)storyModal.showModal();
 byId('case-title').focus({preventScroll:true});
 storyModal.scrollTop=0;

 // Keep play inside the click and let a new source replace the previous clip.
 video.dataset.case=button.dataset.story;
 caption.textContent=captions[button.dataset.story][0];
 video.muted=true;
 video.src=link.href;
 video.play().catch(error=>{
  if(error.name==='NotAllowedError')videoStatus.textContent='Press play to start';
 });
}
stories.forEach(b=>b.onclick=()=>showCase(b));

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
 if(byId('nav').classList.contains('open')){showMenu(false);menu.focus()}
 const d=byId(b.dataset.open);
 d.showModal();
 if(d.id==='rack-dialog')openRack();
});
// Preserve a keyboard route back to navigation on small screens.
byId('nav').addEventListener('focusout',event=>{
 if(event.relatedTarget && !byId('nav').contains(event.relatedTarget) && event.relatedTarget!==menu)showMenu(false);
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
