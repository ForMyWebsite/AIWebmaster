import test from 'node:test'
import assert from 'node:assert/strict'
import {readRanking,rankingCard,settleRanking,rankResult,leaderboardPage,profilePage} from '../public/ranking.js'

const pilot={name:'Blue Horizon',username:'bird_77'}
const state=(rp=100,profile=pilot)=>readRanking(JSON.stringify({profile,rp}))
const good={type:'ranked',answers:36,hits:33,longest:13,speed:2.7,lives:0,score:4500}
const weak={type:'ranked',answers:3,hits:0,longest:0,speed:1.1,lives:0,score:0}

test('the local profile rejects malformed and simulated usernames without displaying unsafe input',()=>{
  const initial=readRanking('bad')
  assert.equal(initial.profile,null)
  assert.equal(settleRanking(initial,good),null)
  const standings=leaderboardPage(initial)
  assert.match(standings,/216 computer pilots/)
  assert.equal(standings,leaderboardPage(readRanking(null)))
  const competitor=standings.match(/<small>@([^<]+)/)[1]
  for(const username of [competitor.toUpperCase(),'a','@bird','3letters','x<script>','a b','long_alias_is_too_long']){
    assert.equal(state(100,{name:'Valid',username}).profile,null)
  }
  assert.equal(state(100,{...pilot,name:'<img src=x>'}).profile,null)
  const valid=state(100,{...pilot,name:"Fly O'Neil"})
  assert.match(leaderboardPage(valid),/Fly O&#39;Neil/)
  assert.match(profilePage(initial),/alias/)
  assert.match(rankingCard(initial),/data-view="leaderboard"/)
})

test('ranked scoring uses a floor and a single settlement per run, with no free play or credit effects',()=>{
  const r=state()
  assert.equal(settleRanking(r,{...good,type:'free'}),null)
  assert.equal(r.history.length,0)
  const flight={...good,credits:9999}
  const result=settleRanking(r,flight)
  assert.equal(result.rp,100-15+12+14+18+10+10)
  assert.equal(settleRanking(r,flight),result)
  assert.equal(r.history.length,1)
  assert.equal(Object.hasOwn(r,'credits'),false)
  assert.equal(r.tier,'Silver')
  assert.ok(r.position<state().position)
  assert.match(rankResult(result),/Up /)
  assert.equal(settleRanking(r,{...weak}).rp,result.rp-14)
  const low=state(1)
  assert.equal(settleRanking(low,{...weak}).rp,0)
  assert.equal(settleRanking(low,{...weak}).rp,0)
  assert.match(rankResult(low.history[0]),/Zero RP limit/)
})

test('early landings including zero answers forfeit 15 RP, and history and placement survive reload',()=>{
  const r=state()
  for(const answers of [0,1,2,50]){
    const run=settleRanking(r,{...good,answers,hits:answers,lives:3})
    assert.equal(run.rp-run.prior,-15)
    assert.match(rankResult(run),/Early landing/)
  }
  assert.equal(r.rp,40)
  assert.deepEqual(readRanking(JSON.stringify(r)),r)
  assert.match(leaderboardPage(r),/rank-local/)
})

test('all nine tiers progress upward through the same simulated field',()=>{
  const ranks=[0,140,260,410,600,830,1100,1420,1800].map(rp=>state(rp))
  assert.equal(new Set(ranks.map(r=>r.tier)).size,9)
  for(let i=1;i<ranks.length;i++)assert.ok(ranks[i].position<ranks[i-1].position)
  assert.equal(ranks[0].position,217)
  assert.equal(state(2500).position,1)
  assert.match(leaderboardPage(state(2500)),/Top tier reached/)
})
