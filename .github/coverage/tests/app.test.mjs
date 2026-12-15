import test from 'node:test';
import assert from 'node:assert/strict';
import {registerHooks} from 'node:module';
class El {
 listeners={};dataset={};attrs={};style={};open=false;scrollTop=0;value='';
 addEventListener(k,f){this.listeners[k]=f;}
 emit(k,patch={}){return this.listeners[k]?.({target:this,currentTarget:this,preventDefault(){},...patch});}
 matches(s){return s.split(',').includes(this.tag);}
 showModal(){this.open=true;}
 close(){this.open=false;}
}
class Root extends El{
 nodes=[];
 set innerHTML(s){
  this.markup=s;
  this.nodes=Array.from(s.matchAll(/<(button|select|input|div|details|dialog)(\s[^>]*)?>/g),m=>{
   const e=new El();e.tag=m[1];for(const a of (m[2]??'').matchAll(/([\w-]+)="([^"]*)"/g)){
    e.attrs[a[1]]=a[2];if(a[1].startsWith('data-'))e.dataset[a[1].slice(5)]=a[2];
   }e.disabled=/\bdisabled\s*$/.test(m[2]??'');e.open=/\bopen\s*$/.test(m[2]??'');return e;
  });
 }
 get innerHTML(){return this.markup;}
 querySelectorAll(s){
  if(s.startsWith('#'))return this.nodes.filter(e=>e.attrs.id===s.slice(1));
  if(s.startsWith('.'))return this.nodes.filter(e=>e.attrs.class?.split(' ').includes(s.slice(1)));
  if(s==='dialog[open]')return this.nodes.filter(e=>e.tag==='dialog'&&e.open);
  return this.nodes.filter(e=>s.slice(1,-1) in e.attrs);
 }
 querySelector(s){return this.querySelectorAll(s)[0];}
}
const root=new Root(),doc=new El();doc.querySelector=()=>root;
const running=new Map();let interval=0,value=null,blocked=false;
Object.assign(globalThis,{document:doc,HTMLElement:El,localStorage:{getItem(){return value;},setItem(k,v){assert.equal(k,'copperline-v1');if(blocked)throw Error('denied');value=v;}},setInterval:(fn,ms)=>{running.set(++interval,{fn,ms});return interval;},clearInterval:id=>running.delete(id),requestAnimationFrame:fn=>fn()});
registerHooks({resolve(s,c,next){if(s==='./style.css'&&c.parentURL?.endsWith('/src/main.ts'))return next('data:text/javascript,export {}',c);return next(s,c);}});
const get=s=>{const e=root.querySelector(s);assert.ok(e,s);return e;};
const by=(attr,v)=>{const e=root.querySelectorAll(`[data-${attr}]`).find(x=>x.dataset[attr]===v);assert.ok(e,attr+':'+v);return e;};
const click=s=>get(s).emit('click'),add=op=>by('add',op).emit('click');
const key=(k,code=k)=>doc.emit('keydown',{code,key:k,target:new El()});
const persist=()=>JSON.parse(value);
test('real dispatch editor certifies a route, unlocks next desk and retains program labels',async()=>{
 await import('../../../src/main.ts');
 assert.match(root.innerHTML,/First post/);assert.equal(by('level','1').disabled,true);
 click('#certify');assert.match(root.innerHTML,/Batch 1/);
 add('INBOX');add('OUTBOX');add('JUMP');
 assert.deepEqual(persist().programs.relay.map(x=>[x.op,x.arg]),[['INBOX',0],['OUTBOX',0],['JUMP','L1']]);
 by('down','L1').emit('click');assert.equal(persist().programs.relay[0].id,'L2');
 by('up','L1').emit('click');assert.equal(persist().programs.relay[0].id,'L1');
 const draggable=()=>root.querySelectorAll('[draggable]');
 let dragover=false;
 draggable()[0].emit('dragover',{preventDefault(){dragover=true;}});
 assert.equal(dragover,true);
 draggable()[0].emit('drop');
 assert.deepEqual(persist().programs.relay.map(x=>x.id),['L1','L2','L3']);
 // The disabled up control also guards a dispatched boundary event.
 by('up','L1').emit('click');
 assert.deepEqual(persist().programs.relay.map(x=>x.id),['L1','L2','L3']);
 draggable()[1].emit('dragstart',{dataTransfer:{setData:(type,data)=>assert.deepEqual([type,data],['text/plain','L2'])}});
 draggable()[0].emit('drop');assert.equal(persist().programs.relay[0].id,'L2');
 by('up','L1').emit('click');
 key('s');assert.match(root.innerHTML,/Courier carrying 4/);key('s');assert.match(root.innerHTML,/box delivered">4/);
 key(' ','Space');assert.equal(running.size,1);
 const speed=get('#speed');speed.value='6';speed.emit('change');assert.equal([...running.values()][0].ms,1000/6);
 [...running.values()][0].fn();key(' ','Space');assert.equal(running.size,0);
 click('#manual');assert.equal(get('#guide').open,true);click('#close-guide');assert.equal(get('#guide').open,false);
 const batch=get('#batch');batch.value='1';batch.emit('change');assert.match(root.innerHTML,/No boxes/);
 key('r');click('#certify');assert.match(root.innerHTML,/Desk unlocked/);assert.deepEqual(persist().completed,['relay']);
 click('#certify');assert.deepEqual(persist().completed,['relay']);
 assert.equal(by('level','1').disabled,false);click('#next');assert.match(root.innerHTML,/Carbon copies/);
 add('INBOX');add('COPYTO');const arg=by('arg','L2');arg.value='2';arg.emit('change');assert.equal(persist().programs.echo[1].arg,2);
 by('remove','L2').emit('click');assert.equal(persist().programs.echo.length,1);
 // An invalid edit must stop execution, but repairing the label resumes normally.
 add('JUMP');const jumpArg=by('arg','L2');jumpArg.value='';jumpArg.emit('change');
 click('#run');assert.equal(running.size,1);
 [...running.values()][0].fn();
 assert.equal(running.size,0);assert.match(root.innerHTML,/existing jump label/);
 const targetInput=by('arg','L2');targetInput.value='L1';targetInput.emit('change');
 click('#step');assert.match(root.innerHTML,/Courier carrying/);
 const op=by('op','L2');op.value='COPYTO';op.emit('change');
 assert.deepEqual(persist().programs.echo[1],{id:'L2',op:'COPYTO',arg:0});
 click('#manual');key(' ','Space');assert.equal(running.size,0);click('#close-guide');
 const ignored=new El();ignored.tag='input';
 doc.emit('keydown',{code:'Space',key:' ',target:ignored});assert.equal(running.size,0);
 click('#clear');add('OUTBOX');click('#step');assert.match(root.innerHTML,/empty hands/);
 click('#run');assert.equal(running.size,1);click('#run');assert.equal(running.size,0);
 click('#clear');add('INBOX');
 const inactiveSpeed=get('#speed');inactiveSpeed.value='5';inactiveSpeed.emit('change');
 assert.equal(running.size,0);
 get('.hint').open=true;
 click('#step');
 assert.equal(get('.hint').open,true);
 click('#reset');
 assert.match(root.innerHTML,/Courier carrying nothing/);
 by('level','0').emit('click');
 assert.equal(persist().selected,'relay');
 by('level','1').emit('click');
 assert.equal(persist().selected,'echo');
 add('COPYTO');click('#step');click('#step');
 assert.match(root.innerHTML,/tile visited/);
 assert.match(root.innerHTML,/Floor 0: [1-9]/);
 click('#clear');add('JUMP');
 assert.equal(persist().programs.echo[0].arg,'L1');
 click('#clear');add('INBOX');
 for(let i=1;i<128;i++)add('INBOX');
 assert.equal(persist().programs.echo.length,128);
 add('INBOX');
 assert.equal(persist().programs.echo.length,128);
 click('#clear');add('INBOX');
 blocked=true;click('#clear');assert.match(root.innerHTML,/Storage unavailable/);assert.equal(persist().programs.echo.length,1);
});
