// Exercise the board's event handlers with a minimal DOM and storage double.
const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const source = fs.readFileSync('board.js','utf8');
const html = fs.readFileSync('index.html','utf8');
const storage = new Map();
function boot(){
  function node(){
    return {value:'',children:[],classList:{toggle(){},remove(){},add(){}},
      append(...children){this.children.push(...children)},replaceChildren(){this.children=[]},
      scrollIntoView(){},setAttribute(){},add(){},showModal(){},close(){},focus(){}};
  }
  const ids = Object.fromEntries([...html.matchAll(/id="([^"]+)"/g)].map(m=>[m[1],node()]));
  const document = {body:node(),getElementById:id=>ids[id],createElement:node,addEventListener(){}};
  const localStorage = {getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v)};
  vm.runInNewContext(source,{document,localStorage,Option:function(){},clearTimeout(){},setTimeout(){}});
  return ids;
}
let ui = boot();
const event = {preventDefault(){}};
const state = ()=>JSON.parse(storage.get('orbit.v1'));
ui.newIssue.onclick();
ui.title.value='Check deployment';
ui.form.onsubmit(event);
assert.equal(state().issues.length,10);
ui = boot();
ui.search.value='deployment';
ui.search.oninput();
const lane = i=>ui.board.children[i];
assert.equal(lane(0).children[1].children[0].className,'card');
lane(0).children[1].children[0].onclick();
assert.equal(ui.title.value,'Check deployment');
ui.priority.value='High';
ui.form.onsubmit(event);
assert.equal(state().issues.at(-1).priority,'High');
lane(3).ondrop({...event,dataTransfer:{getData:()=> '110'}});
assert.equal(state().issues.at(-1).stage,3);
ui.filter.value='High';
ui.filter.onchange();
assert.equal(lane(3).children.length,3);
lane(3).children.at(-1).children[0].onclick();
ui.remove.onclick();
assert.equal(state().issues.length,9);
ui.undo.onclick();
assert.equal(state().issues.at(-1).id,110);
console.log('Passed create, reload, search, edit, move, filter, delete and undo');
ui.forward.onclick();
assert.equal(state().issues.length,9);
ui.back.onclick();
ui.clear.onclick();
const task = lane(0).children[1].children[1].children[2].children[0];
task.checked=true;
task.onchange();
assert.equal(state().issues[0].tasks[1].done,true);
assert.equal(ui.forward.disabled,true);
lane(0).children[1].children[0].onkeydown({...event,altKey:true,key:'ArrowRight'});
assert.equal(state().issues[0].stage,1);
ui.commands.onclick();
ui.find.value='ORB-110';
ui.find.oninput();
assert.equal(ui.choices.children.length,1);
ui.choices.children[0].onclick();
assert.equal(ui.title.value,'Check deployment');
storage.set('orbit.v1','{"issues":null}');
ui=boot();
assert.match(ui.storage.textContent,/Session only/);
ui.newIssue.onclick();
ui.title.value='Temporary';
ui.form.onsubmit(event);
assert.equal(storage.get('orbit.v1'),'{"issues":null}');
console.log('Passed redo, checklist, history branching, keyboard move, command lookup and invalid data recovery');
