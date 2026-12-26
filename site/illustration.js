// Gradients share the drawing's own coordinate space.
window.hairline=({mount,range})=>{
 const stage=document.getElementById('plate');
 HL.inject(document);
 const backup=stage.firstElementChild;
 const svg=HL.mk('svg',{viewBox:'0 0 400 320','aria-hidden':'true'},stage);
 const defs=HL.mk('defs',{},svg);
 function metal(id,colors,y2='75%'){
   const grad=HL.mk('linearGradient',{id,x2:'100%',y2},defs);
   colors.forEach((color,i)=>HL.mk('stop',{offset:i/(colors.length-1),'stop-color':color},grad));
 }
 metal('titanium',['#2d333e','#56616e','#353d49','#242a34','#444b56']);
 metal('shadow-metal',['#3b424c','#171b22','#202731','#101319'],'10%');
 metal('reflection',['#35231e','#563326','#bd562b','#6e3828','#241f20'],'0%');
 metal('rim',['#c14f29','#ff9c66','#ffd494','#ff7138','#ff5525'],'0%');
 mount({stage,svg,read:{}},range[1]);
 backup.remove();
};
