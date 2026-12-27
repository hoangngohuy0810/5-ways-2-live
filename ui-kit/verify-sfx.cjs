'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const read=file=>fs.readFileSync(require('node:path').join(__dirname,file),'utf8');
const scripts=read('keycaps.js')+'\n'+read('sfx.js')+'\nKeySound';
let taps=[],init=0,setting;
const events={},document={hidden:false,addEventListener:(name,fn)=>{events[name]=fn},getElementById:()=>({})};
const storage={getItem:()=>setting,setItem:(_,s)=>{setting=s}};
class Engine {
  constructor(){init++;this.currentTime=0}
  createGain(){return {gain:{setTargetAtTime(){}},connect(){}}}
  createBuffer(channels,count,rate){
    const pcm=new Float32Array(count);
    assert.equal(channels,1);
    assert(rate===24000&&count>1000&&count<rate*.4);
    return {pcm,getChannelData:()=>pcm};
  }
  createBufferSource(){
    return {connect(){},playbackRate:{},start(t){
      const peak=Math.max(...this.buffer.pcm.map(Math.abs));
      assert(peak>.15&&peak<.65);
      taps.push({time:t,buffer:this.buffer});
    },stop(){}};
  }
}
const load=AudioContext=>vm.runInNewContext(scripts,{atob,localStorage:storage,document,window:{AudioContext,addEventListener(){}}});
const sound=load(Engine);
assert.equal(init,0);
sound.play('opt-0');
sound.play('slot-X');
assert.notEqual(taps[0].buffer,taps[1].buffer);
sound.play('apply');
assert.deepEqual(taps.map(t=>t.time),[0,0,0,.082,.202]);
sound.play('confirm');
assert.equal(taps.at(-1).buffer,taps.at(-2).buffer);
sound.play('life-log');
assert.notEqual(taps.at(-1).buffer,taps.at(-2).buffer);
events.input({target:{id:'key-level',value:'27'}});
events.input({target:{id:'key-enabled',checked:false}});
sound.play('confirm');
const restored=load(Engine);
restored.play('paths');
assert.equal(init,1);
assert.equal(taps.length,7);
assert.match(restored.settings(),/27%/);
events.input({target:{id:'key-enabled',checked:true}});
assert.equal(taps.length,9);
document.hidden=true;
restored.play('confirm');
assert.equal(taps.length,9);
document.hidden=false;
load(undefined).play('apply');
console.log('OK · offline sound · keyboard, paper, mute, volume, restore, hidden tab and no Web Audio');
