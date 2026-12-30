import test from 'node:test'
import assert from 'node:assert/strict'
import { hasActivity, logActivity, resetActivity, studyStreaks, moduleHeatmap } from '../public/activity.js'

test('study streaks respect local day boundaries, skipped days, year changes and leap days',()=>{
  const history={}
  assert.deepEqual(studyStreaks(history,new Date(2028,2,1)),{current:0,longest:0})
  for(const date of ['2027-12-31','2028-01-01','2028-02-28','2028-02-29','2028-03-01','2028-03-12','2028-03-13'])history[date]={}
  assert.deepEqual(studyStreaks(history,new Date(2028,0,1)),{current:2,longest:2})
  assert.deepEqual(studyStreaks(history,new Date(2028,2,2)),{current:3,longest:3})
  assert.deepEqual(studyStreaks(history,new Date(2028,2,3)),{current:0,longest:3})
  assert.deepEqual(studyStreaks(history,new Date(2028,2,13)),{current:2,longest:3})
})

test('lesson activity, flight answers and resets use local dates and preserve older undated completions',t=>{
  const original=Object.getOwnPropertyDescriptor(globalThis,'localStorage')
  t.after(()=>{
    if(original)Object.defineProperty(globalThis,'localStorage',original)
    else delete globalThis.localStorage
  })
  let raw='invalid'
  const storage={getItem:()=>raw,setItem:(key,value)=>{raw=value}}
  Object.defineProperty(globalThis,'localStorage',{configurable:true,value:storage})
  assert.equal(hasActivity(),false)
  const done=new Set(['foundations/1'])
  assert.equal(moduleHeatmap(done).match(/href="#\/learn\/foundations\/1" data-level="(\d)"/)[1],'3')
  assert.equal(hasActivity(),false)
  const late=new Date(2027,1,14,23,59),early=new Date(2027,1,15,0,1)
  logActivity('check','tools/2',false,late)
  assert.match(moduleHeatmap(done),/href="#\/learn\/tools\/2" data-level="2"/)
  logActivity('check','tools/2',true,early)
  assert.match(moduleHeatmap(done),/href="#\/learn\/tools\/2" data-level="1"/)
  logActivity('lesson','tools/2',true,early)
  logActivity('lesson','tools/2',true,early)
  logActivity('gate',0,true,early)
  logActivity('gate',2,false,early)
  logActivity('check','missing/4',true,early)
  const days=JSON.parse(raw)
  assert.deepEqual(Object.keys(days),['2027-02-14','2027-02-15'])
  assert.deepEqual(days['2027-02-14'].checks,{'tools/2':[1,0,false]})
  assert.deepEqual(days['2027-02-15'],{checks:{'tools/2':[1,1,true]},flights:[2,1],lessons:['tools/2']})
  assert.equal(hasActivity(),true)
  resetActivity()
  assert.equal(hasActivity(),false)
  storage.getItem=storage.setItem=()=>{throw Error('Storage blocked')}
  logActivity('check','tools/2',false)
  assert.equal(hasActivity(),true)
  resetActivity()
  assert.equal(hasActivity(),false)
})
