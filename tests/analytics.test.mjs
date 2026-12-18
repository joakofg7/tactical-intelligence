import { test } from "node:test"
import assert from "node:assert/strict"
import { completed, progress, entry, summary } from "../src/analytics.mjs"
const event = (type, extra = {}) => ({type:{name:type}, ...extra})
const pass = (from, to, outcome) => event("Pass", {location: [from,40], pass: {end_location: [to,40], ...(outcome ? {outcome:{name:outcome}} : {})}})
const carry = (from, to) => event("Carry", {location:[from,40],carry:{end_location:[to,40]}})
test("progression counts completed forward actions of at least ten units", () => {
  assert.equal(progress(pass(70,80)), true)
  assert.equal(progress(pass(70,79.9)), false)
  assert.equal(progress(pass(40,70,"Incomplete")), false)
  assert.equal(progress(carry(90,80)), false)
  assert.equal(progress(carry(30,40)), true)
})
test("final-third entry requires crossing x=80 from outside", () => {
  assert.equal(entry(pass(79,80)), true)
  assert.equal(entry(pass(80,90)), false)
  assert.equal(entry(pass(40,80,"Incomplete")), false)
  assert.equal(entry(carry(75,85)), true)
})
test("summary uses attempts, successful passes, xG, shots and recorded pressures", () => {
  const events = [
    pass(65,85), pass(30,20), pass(50,90,"Incomplete"), carry(65,80),
    event("Shot",{shot:{statsbomb_xg:0.2,outcome:{name:"Goal"}}}),
    event("Shot",{shot:{statsbomb_xg:0.3,outcome:{name:"Saved"}}}),
    event("Pressure"),
  ]
  assert.equal(completed(events[2]), false)
  assert.deepEqual(summary(events), {pass:3,comp:2,acc:100*2/3,shots:2,xg:0.5,prog:2,entries:2,pressure:1,goals:1})
  assert.equal(summary([]).acc, 0)
})
