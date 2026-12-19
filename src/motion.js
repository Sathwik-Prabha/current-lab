const TAU = Math.PI * 2;
export const patterns = Object.freeze(['glide','orbit','weave']);
export function clampSpeed(value) {
  const n = Number(value);
  return Number.isFinite(n) ? Math.min(2, Math.max(.25, n)) : 1;
}
export function positionAt(pattern, t) {
  const p = Number.isFinite(t) ? t % TAU : 0;
  if(pattern === 'orbit') return [Math.cos(p)*1.55, Math.sin(p*2)*.18, Math.sin(p)*.85];
  if(pattern === 'weave') return [Math.sin(p)*1.5, Math.sin(2*p)*.46, Math.cos(p)*.28];
  return [Math.sin(p)*1.05, .18*Math.sin(p*2), .16*Math.cos(p)];
}
export function tangentAt(pattern, t) {
  const a=positionAt(pattern,t-.005), b=positionAt(pattern,t+.005);
  return b.map((n,i)=>(n-a[i])/.01);
}
export function advanceTime(t,delta,speed) {
  const step=Number.isFinite(delta)?Math.min(.05,Math.max(0,delta)):0;
  return ((Number.isFinite(t)?t:0)+step*clampSpeed(speed)*.7)%TAU;
}
