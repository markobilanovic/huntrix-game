"use strict";

// Store durable story milestones separately from the transient simulation.
Skyway.createSaves = function(scenes, notify) {
  const key="shattered-harmony.v1";
  const slots=[null,null,null];
  let recent=[], muted=false, temporary=false;
  const volumes={music:55,effects:85};
  const ids=scenes.map(level=>[...level.decks,...level.ledges].filter(d=>d.noteId).map(d=>d.noteId));
  const noteIds=ids.flat();
  const hunter=i=>Number.isInteger(i) && i>=0 && i<3;
  const valid=s=>s && typeof s.name==="string" && Number.isInteger(s.scene) && scenes[s.scene] &&
    hunter(s.active) && hunter(s.collector) && Array.isArray(s.notes);
  try {
    const data=JSON.parse(localStorage.getItem(key));
    if(data) {
      slots.forEach((_,i)=>{
        const s=data.slots?.[i];
        if(valid(s)) {
          s.notes=noteIds.filter(id=>s.notes.includes(id));
          slots[i]=s;
        }
      });
      if(Array.isArray(data.recent)) recent=data.recent.filter(i=>Number.isInteger(i) && slots[i]);
      muted=data.muted===true;
      for(const key of Object.keys(volumes)) {
        const value=data.volumes?.[key];
        if(Number.isInteger(value) && value>=0 && value<=100) volumes[key]=value;
      }
    }
  } catch(error) {
    if(!(error instanceof SyntaxError)) temporary=true;
  }

  function write(indicate=true) {
    try {
      localStorage.setItem(key,JSON.stringify({slots,recent,muted,volumes}));
      temporary=false;
      if(indicate) notify("Saved");
    } catch {
      temporary=true;
      notify("Storage unavailable. Progress lasts until you close or reload this tab.");
    }
  }
  function select(index) {
    const fresh=!slots[index];
    if(fresh) slots[index]={name:"Save "+(index+1),scene:0,active:0,collector:0,notes:[]};
    recent=[index,...recent.filter(i=>i!==index)];
    write(fresh);
    return slots[index];
  }
  function remove(index) {
    slots[index]=null;
    recent=recent.filter(i=>i!==index);
    write();
  }
  function checkpoint(save,scene,state) {
    if(!save || save.complete || scene<=save.scene) return;
    save.complete=scene===scenes.length;
    save.scene=Math.min(scene,scenes.length-1);
    save.active=state.active;
    save.overhead=!!state.overhead;
    save.collector=state.garden?.collector ?? state.harmony?.collector ?? save.collector;
    write();
  }
  function gather(save) {
    if(!save || save.gather || save.complete) return;
    save.gather=true;
    write();
  }
  function collect(save,{id}) {
    if(save && id && !save.notes.includes(id)) {
      save.notes.push(id);
      write();
    }
  }
  function arrival(save,scene,resume) {
    const notes=ids.slice(0,scene).flat().map(id=>({taken:save.notes.includes(id)}));
    return {notes,active:resume?save.active:0,overhead:resume && save.overhead,
      garden:{collector:save.collector},gather:resume && save.gather};
  }
  function restoreNotes(save,state) {
    for(const n of state.notes) if(!n.carried) n.taken=save.notes.includes(n.id);
  }
  return {slots,select,remove,write,checkpoint,gather,collect,arrival,restoreNotes,volumes,total:noteIds.length,
    get last(){return recent[0] ?? slots.findIndex(Boolean)},
    get temporary(){return temporary},
    get muted(){return muted},set muted(value){muted=value;write(false)}};
};
