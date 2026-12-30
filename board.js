'use strict';
const $ = id => document.getElementById(id);
const stages = ['To do','In progress','In review','Done'];
const tags = ['Design','Feature','Bug','Research'];
const key = 'orbit.v1';
const examples = [
  ['Design the onboarding checklist',0,'High',0,'Mia Park'],
  ['Interview first-time users',0,'Medium',3,'Ari Roy'],
  ['Add a workspace invite link',0,'Low',1,'Nish'],
  ['Build the command palette',1,'High',1,'Nish'],
  ['Fix sidebar overflow on mobile',1,'Medium',2,'Sam Jain'],
  ['Review empty state illustrations',2,'Low',0,'Mia Park'],
  ['Test keyboard navigation',2,'Medium',3,'Ari Roy'],
  ['Create the color system',3,'Medium',0,'Mia Park'],
  ['Connect the feedback form',3,'High',1,'Sam Jain']
];
let state = {next:110, issues:examples.map(([title,stage,priority,tag,owner],i) =>
  ({id:101+i,title,stage,priority,tag,owner,notes:''}))};
state.issues[0].tasks = [{text:'Sketch welcome flow',done:true},{text:'Review copy',done:false}];
state.issues[3].tasks = [{text:'Search issues',done:true},{text:'Add shortcuts',done:true},{text:'Test focus',done:false}];
let editing, timer, listMode = false, readOnly = false;
const past = [], future = [];
const openTasks = new Set();
function valid(data){
  if(!Number.isSafeInteger(data?.next) || data.next<1 || !Array.isArray(data.issues)) return false;
  const ids = new Set();
  return data.issues.every(i=>{
    if(!Number.isSafeInteger(i?.id) || i.id<1 || i.id>=data.next || ids.has(i.id)) return false;
    ids.add(i.id);
    return ['title','notes','owner'].every(k=>typeof i[k]==='string') &&
      i.title.trim() && Number.isInteger(i.stage) && stages[i.stage] &&
      Number.isInteger(i.tag) && tags[i.tag] && ['High','Medium','Low'].includes(i.priority) &&
      (i.tasks===undefined || (Array.isArray(i.tasks) &&
        i.tasks.every(t=>typeof t?.text==='string' && typeof t.done==='boolean')));
  });
}
try {
  const saved = localStorage.getItem(key);
  if(saved!==null){
    const data = JSON.parse(saved);
    if(!valid(data)) throw Error('Invalid board');
    state = data;
  }
  listMode = localStorage.getItem('orbit.view')==='list';
  document.body.classList.toggle('dark',localStorage.getItem('orbit.theme')==='dark');
  $('storage').textContent = 'Local workspace';
} catch {
  readOnly = true;
  $('storage').textContent = 'Session only · saved data unavailable';
}
let current = JSON.stringify(state);
function persist(){
  current = JSON.stringify(state);
  if(!readOnly){
    try {
      localStorage.setItem(key,current);
      $('storage').textContent = 'Saved locally';
    } catch { $('storage').textContent = 'Unsaved · storage unavailable'; }
  }
  render();
}
function commit(message='Issue updated'){
  if(current===JSON.stringify(state)){render();return;}
  past.push(current);
  if(past.length>30) past.shift();
  future.length=0;
  persist();
  $('message').textContent=message;
  $('notice').hidden=false;
  clearTimeout(timer);
  timer=setTimeout(()=>$('notice').hidden=true,4500);
}
function travel(from,to){
  if(!from.length) return;
  to.push(current);
  state=JSON.parse(from.pop());
  $('notice').hidden=true;
  persist();
}
function move(issue,index){
  if(!stages[index] || issue.stage===index) return;
  issue.stage=index;
  commit('Moved to '+stages[index]);
  $('issue-'+issue.id)?.focus();
}
function element(type,cls='',text=''){
  const node = document.createElement(type);
  node.className = cls;
  node.textContent = text;
  return node;
}
function card(issue){
  const {id,title,priority,tag,owner} = issue;
  const button = element('button','card');
  const meta = element('span','meta','ORB-'+id);
  meta.append(element('span','spacer'),element('span',priority,
    ({High:'↑ ',Medium:'= ',Low:'↓ '})[priority]+priority));
  const bottom = element('span','bottom');
  const initials = owner.split(/\s+/).map(word=>word[0]).join('').slice(0,2).toUpperCase();
  const avatar = element('b','avatar a'+(owner.charCodeAt(0)%4),initials || '–');
  avatar.title = owner || 'Unassigned';
  bottom.append(element('span','tag t'+tag,tags[tag]),element('span','spacer'),avatar);
  button.append(meta,element('strong','',title),bottom);
  button.onclick = () => edit(issue);
  button.draggable = true;
  button.ondragstart = e => e.dataTransfer.setData('text/plain',String(id));
  button.id='issue-'+id;
  button.onkeydown = e=>{
    if(!e.altKey || !['ArrowLeft','ArrowRight'].includes(e.key)) return;
    e.preventDefault();
    move(issue,issue.stage+(e.key==='ArrowRight'?1:-1));
  };
  const ticket = element('article','ticket');
  ticket.append(button);
  if(issue.tasks?.length){
    const tasks = element('details','tasks');
    tasks.open=openTasks.has(id);
    tasks.ontoggle=()=>{
      if(tasks.isConnected) tasks.open ? openTasks.add(id) : openTasks.delete(id);
    };
    const count=issue.tasks.filter(t=>t.done).length;
    tasks.append(element('summary','',count+' / '+issue.tasks.length+' tasks'));
    issue.tasks.forEach((task,n)=>{
      const label=element('label');
      const box=element('input');
      box.type='checkbox';
      box.id='task-'+id+'-'+n;
      box.checked=task.done;
      box.onchange=()=>{
        task.done=box.checked;
        openTasks.add(id);
        commit('Checklist updated');
        $(box.id)?.focus();
      };
      label.append(box,element('span','',task.text));
      tasks.append(label);
    });
    ticket.append(tasks);
  }
  return ticket;
}
function render(){
  const board = $('board');
  board.replaceChildren();
  board.classList.toggle('list',listMode);
  $('boardTab').setAttribute('aria-pressed',!listMode);
  $('listTab').setAttribute('aria-pressed',listMode);
  const query = $('search').value.toLowerCase().trim();
  const filter = $('filter').value;
  $('clear').hidden=!(query||filter);
  $('back').disabled=!past.length;
  $('forward').disabled=!future.length;
  const done = state.issues.filter(i=>i.stage===3).length;
  $('meter').max = state.issues.length || 1;
  $('meter').value = done;
  $('summary').textContent = done+' of '+state.issues.length+' issues complete';
  stages.forEach((name,index)=>{
    const lane = element('section');
    const visible = state.issues.filter(i=>i.stage===index && (!filter || i.priority===filter)
      && ['orb-'+i.id,i.title,i.notes,i.owner,tags[i.tag]].join(' ').toLowerCase().includes(query));
    const header = element('div','lane');
    const add = element('button','','＋');
    add.setAttribute('aria-label','Add issue to '+name);
    add.onclick = () => edit(null,index);
    header.append(element('i'),element('span','',name),element('small','',visible.length),element('span','spacer'),add);
    lane.append(header,...visible.map(card));
    if(!visible.length) lane.append(element('div','empty',query||filter?'No matches':'No issues yet'));
    lane.ondragover = e => {e.preventDefault();lane.classList.add('over');};
    lane.ondragleave = e => {if(!lane.contains(e.relatedTarget)) lane.classList.remove('over');};
    lane.ondrop = e => {
      e.preventDefault();
      lane.classList.remove('over');
      const issue = state.issues.find(i=>i.id===Number(e.dataTransfer.getData('text/plain')));
      if(issue) move(issue,index);
    };
    board.append(lane);
  });
}
stages.forEach(name=>$('stage').add(new Option(name)));
tags.forEach(name=>$('tag').add(new Option(name)));
function edit(issue,stage=0){
  editing = issue;
  $('steps').value=(issue?.tasks||[]).map(t=>t.text).join('\n');
  $('heading').textContent = issue?'ORB-'+issue.id:'New issue';
  $('remove').hidden = !issue;
  $('save').textContent = issue?'Save changes':'Create issue';
  for(const field of ['title','notes','owner']) $(field).value = issue?.[field] || '';
  $('stage').selectedIndex = issue?.stage ?? stage;
  $('priority').value = issue?.priority || 'Medium';
  $('tag').selectedIndex = issue?.tag ?? 1;
  $('editor').showModal();
  $('title').focus();
}
$('form').onsubmit = event => {
  event.preventDefault();
  const issue = editing || {id:state.next++};
  for(const field of ['title','notes','owner','priority']) issue[field] = $(field).value.trim();
  const previous=[...(issue.tasks||[])];
  issue.tasks=$('steps').value.split('\n').map(line=>line.trim()).filter(Boolean).map(text=>{
    const match=previous.findIndex(task=>task.text===text);
    return match<0 ? {text,done:false} : previous.splice(match,1)[0];
  });
  issue.stage = $('stage').selectedIndex;
  issue.tag = $('tag').selectedIndex;
  if(!editing) state.issues.push(issue);
  $('editor').close();
  $('filter').value = $('search').value = '';
  commit(editing?'Issue updated':'Issue created');
  $('issue-'+issue.id)?.focus();
};
$('remove').onclick = () => {
  state.issues=state.issues.filter(i=>i!==editing);
  $('editor').close();
  commit('Issue deleted');
  $('newIssue').focus();
};
$('undo').onclick=$('back').onclick=()=>travel(past,future);
$('forward').onclick=()=>travel(future,past);
function preference(name,value){
  try {localStorage.setItem('orbit.'+name,value);} catch { /* Session only */ }
}
function view(list){
  listMode=list;
  preference('view',list?'list':'board');
  render();
}
$('boardTab').onclick=()=>view(false);
$('listTab').onclick=()=>view(true);
$('theme').onclick=()=>preference('theme',document.body.classList.toggle('dark')?'dark':'light');
$('clear').onclick=()=>{
  $('filter').value=$('search').value='';
  render();
  $('search').focus();
};
$('newIssue').onclick = () => edit();
$('close').onclick = () => $('editor').close();
$('help').onclick = () => $('shortcuts').showModal();
$('search').oninput = $('filter').onchange = render;
function commands(){
  const actions=[
    ['Create issue',()=>edit()],
    [listMode?'Show board':'Show list',()=>view(!listMode)],
    ['Toggle dark mode',()=>$('theme').click()],
    ['Keyboard shortcuts',()=>$('help').click()],
    ...state.issues.map(i=>['ORB-'+i.id+' · '+i.title,()=>edit(i)])
  ];
  const results=$('choices');
  const input=$('find');
  let active=0;
  function highlight(){
    Array.from(results.children).forEach((b,n)=>{
      b.classList.toggle('active',n===active);
      if(n===active) b.scrollIntoView({block:'nearest'});
    });
  }
  input.oninput=()=>{
    active=0;
    results.replaceChildren();
    for(const [label,run] of actions){
      if(!label.toLowerCase().includes(input.value.trim().toLowerCase())) continue;
      const button=element('button','',label);
      button.onclick=()=>{ $('palette').close();run(); };
      results.append(button);
    }
    if(!results.children.length) results.textContent='No results';
    highlight();
  };
  input.onkeydown=e=>{
    const count=results.children.length;
    if(!count) return;
    if(e.key==='Enter'){e.preventDefault();results.children[active].click();}
    if(['ArrowUp','ArrowDown'].includes(e.key)){
      e.preventDefault();
      active=(active+(e.key==='ArrowDown'?1:-1)+count)%count;
      highlight();
    }
  };
  input.value='';
  $('palette').showModal();
  input.oninput();
  input.focus();
}
$('commands').onclick=commands;
document.addEventListener('keydown', e=>{
  const mod=e.ctrlKey||e.metaKey;
  if($('editor').open && mod && e.key==='Enter'){
    e.preventDefault();$('form').requestSubmit();return;
  }
  if(document.querySelector('dialog[open]') || e.altKey) return;
  if(mod && e.key.toLowerCase()==='k'){e.preventDefault();commands();return;}
  if(mod && e.key.toLowerCase()==='z' && !e.target.matches('input,textarea,select')){
    e.preventDefault();
    if(e.shiftKey) travel(future,past); else travel(past,future);
    return;
  }
  if(mod) return;
  if(e.target===$('search') && e.key==='Escape'){
    $('search').value='';$('search').blur();render();return;
  }
  if(e.target.matches('input,textarea,select')) return;
  if(e.key==='/'){e.preventDefault();$('search').focus();}
  if(e.key.toLowerCase()==='c'){e.preventDefault();edit();}
  if(e.key==='?') $('shortcuts').showModal();
});
render();
