/* ============================================================
   Second Knuckle Club — membership card generator (canvas)
   100% client-side. No data leaves the device.
   ============================================================ */
(function(){
  const W = 1000, H = 630;
  const Y = '#FED503', YD = '#F2B800', YP = '#FFE85C', B = '#0055C3', BD = '#002D92', C = '#491B00', C2 = '#2E1000', PB = '#E8A23A', CREAM = '#FFF4C2', RED = '#E0312E';

  function hash(str){ let h = 2166136261; for (let i=0;i<str.length;i++){ h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return h>>>0; }
  function rng(seed){ let s = seed || 1; return () => { s = (s*1664525 + 1013904223) >>> 0; return s/4294967296; }; }

  function rr(ctx,x,y,w,h,r){ ctx.beginPath(); ctx.moveTo(x+r,y); ctx.arcTo(x+w,y,x+w,y+h,r); ctx.arcTo(x+w,y+h,x,y+h,r); ctx.arcTo(x,y+h,x,y,r); ctx.arcTo(x,y,x+w,y,r); ctx.closePath(); }

  function drawFingerprint(ctx, cx, cy, r, seed){
    const R = rng(seed);
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate((R()-.5)*.6);
    ctx.strokeStyle = 'rgba(73,27,0,.55)';
    ctx.lineWidth = 2.2;
    ctx.lineCap = 'round';
    const rings = 11;
    for (let i=1;i<=rings;i++){
      const rad = (r/rings)*i;
      const segs = 3 + Math.floor(R()*3);
      let a = R()*Math.PI*2;
      for (let s=0;s<segs;s++){
        const len = (Math.PI*2/segs) * (0.55 + R()*0.4);
        ctx.beginPath();
        const steps = 24;
        for (let k=0;k<=steps;k++){
          const t = a + len*(k/steps);
          const wob = 1 + Math.sin(t*3 + i)*0.035 + (R()-.5)*0.01;
          const x = Math.cos(t)*rad*wob*1.15, y = Math.sin(t)*rad*wob;
          k===0 ? ctx.moveTo(x,y) : ctx.lineTo(x,y);
        }
        ctx.stroke();
        a += len + (Math.PI*2/segs)*0.2;
      }
    }
    ctx.restore();
  }

  function drawMiniFinger(ctx, x, y, h){
    // little chocolate finger pointing up, for the card
    const w = h*0.32;
    ctx.save();
    ctx.translate(x,y);
    const g = ctx.createLinearGradient(0,0,w,0);
    g.addColorStop(0,'#2E1000'); g.addColorStop(.3,'#6B2E0A'); g.addColorStop(.55,'#8A4A1C'); g.addColorStop(1,'#2E1000');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.moveTo(0,h); ctx.lineTo(0,w/2); ctx.arc(w/2,w/2,w/2,Math.PI,0); ctx.lineTo(w,h); ctx.closePath(); ctx.fill();
    ctx.strokeStyle='rgba(0,0,0,.5)'; ctx.lineWidth=h*0.02; ctx.lineCap='round';
    for (let i=0;i<5;i++){ const yy = w*0.9 + i*(h-w)/5.2; ctx.beginPath(); ctx.moveTo(w*0.08,yy); ctx.quadraticCurveTo(w/2, yy + (i%2?-1:1)*w*0.08, w*0.92, yy); ctx.stroke(); }
    // nail
    ctx.fillStyle='#C9915A'; ctx.strokeStyle='#6B3A14'; ctx.lineWidth=2;
    ctx.beginPath(); ctx.ellipse(w/2, w*0.62, w*0.3, w*0.36, 0, 0, Math.PI*2); ctx.fill(); ctx.stroke();
    // guts at bottom
    ctx.fillStyle=PB; ctx.beginPath(); ctx.ellipse(w/2,h,w/2,w*0.16,0,0,Math.PI*2); ctx.fill();
    ctx.restore();
  }

  function barcode(ctx, x, y, w, h, seed){
    const R = rng(seed);
    ctx.fillStyle = C;
    let cx = x;
    while (cx < x+w){ const bw = 2 + Math.floor(R()*5); if (R() > .45) ctx.fillRect(cx,y,bw,h); cx += bw + 1; }
  }

  function serial(name, fmt){
    const h = hash(name.toLowerCase()+'|skc');
    const digits = String(h % 10000).padStart(4,'0');
    const f = (fmt || 'SKC-2026-####');
    return f.replace(/#{4}/, digits).replace(/#{3}/, digits.slice(1)).replace(/#+/, digits);
  }

  function render(canvas, opts){
    const ctx = canvas.getContext('2d');
    const name = (opts.name || 'ANONYMOUS KNUCKLE').trim().slice(0,26);
    const depth = opts.depth || 'Second Knuckle';
    const since = (opts.since || new Date().toLocaleDateString(undefined,{year:'numeric',month:'short',day:'numeric'})).slice(0,20);
    const title = opts.title || 'Second Knuckle Club';
    const fields = opts.fields || ['Member','Declared depth','Inducted'];
    const fine = opts.fine || 'Not valid for travel, credit, or entry into actual clubs.';
    const ser = serial(name, opts.serialFormat);
    const seed = hash(name);

    ctx.clearRect(0,0,W,H);
    // card base
    rr(ctx,0,0,W,H,34); ctx.save(); ctx.clip();
    const bg = ctx.createLinearGradient(0,0,W,H); bg.addColorStop(0,YP); bg.addColorStop(.5,Y); bg.addColorStop(1,YD);
    ctx.fillStyle = bg; ctx.fillRect(0,0,W,H);
    // wrapper stripes
    ctx.save(); ctx.globalAlpha = .07; ctx.fillStyle = C; ctx.translate(W/2,H/2); ctx.rotate(-Math.PI/4);
    for (let i=-1400;i<1400;i+=56){ ctx.fillRect(i,-900,22,1800); }
    ctx.restore();
    // foil shine
    const sh = ctx.createLinearGradient(0,0,W,H); sh.addColorStop(0,'rgba(255,255,255,0)'); sh.addColorStop(.45,'rgba(255,255,255,.35)'); sh.addColorStop(.5,'rgba(255,255,255,.55)'); sh.addColorStop(.55,'rgba(255,255,255,.3)'); sh.addColorStop(1,'rgba(255,255,255,0)');
    ctx.fillStyle = sh; ctx.fillRect(0,0,W,H);
    // blue band top
    ctx.fillStyle = B; ctx.fillRect(0,0,W,118);
    ctx.fillStyle = BD; ctx.fillRect(0,112,W,8);
    // wordmark
    ctx.save(); ctx.translate(44,84); ctx.rotate(-0.035);
    ctx.font = 'italic 64px "Lilita One", "Arial Black", sans-serif';
    ctx.lineJoin = 'round'; ctx.lineWidth = 14; ctx.strokeStyle = Y; ctx.strokeText('buttfingerer', 0, 0);
    ctx.lineWidth = 5; ctx.strokeStyle = '#fff'; ctx.strokeText('buttfingerer', 0, 0);
    ctx.fillStyle = B; ctx.fillText('buttfingerer', 0, 0);
    ctx.font = '700 20px Rubik, sans-serif'; ctx.fillStyle = Y; ctx.fillText('®', 452, -40);
    ctx.restore();
    // club title right of band
    ctx.textAlign = 'right';
    ctx.font = '900 22px Rubik, sans-serif'; ctx.fillStyle = Y; ctx.fillText(title.toUpperCase(), W-44, 56);
    ctx.font = '500 15px "Special Elite", "Courier New", monospace'; ctx.fillStyle = CREAM; ctx.fillText('OFFICIAL MEMBER · HOLDER IN GOOD STANDING', W-44, 84);
    ctx.textAlign = 'left';
    // chip
    const chipX = 60, chipY = 170;
    rr(ctx,chipX,chipY,92,68,10); const cg = ctx.createLinearGradient(chipX,chipY,chipX+92,chipY+68); cg.addColorStop(0,'#F6D98A'); cg.addColorStop(.5,'#D9A83E'); cg.addColorStop(1,'#F2CB6B'); ctx.fillStyle = cg; ctx.fill(); ctx.strokeStyle = '#8A6A1C'; ctx.lineWidth = 2; ctx.stroke();
    ctx.strokeStyle = 'rgba(138,106,28,.8)'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(chipX,chipY+24); ctx.lineTo(chipX+92,chipY+24); ctx.moveTo(chipX,chipY+44); ctx.lineTo(chipX+92,chipY+44); ctx.moveTo(chipX+30,chipY); ctx.lineTo(chipX+30,chipY+68); ctx.moveTo(chipX+62,chipY); ctx.lineTo(chipX+62,chipY+68); ctx.stroke();
    // finger emblem
    drawMiniFinger(ctx, 182, 160, 92);
    // fingerprint watermark
    drawFingerprint(ctx, W-190, 360, 150, seed);
    // member name
    ctx.fillStyle = C; ctx.font = '700 13px Rubik, sans-serif'; ctx.fillText((fields[0]||'Member').toUpperCase(), 60, 292);
    let nm = name.toUpperCase(), fs = 56;
    ctx.font = fs + 'px "Lilita One", "Arial Black", sans-serif';
    while (ctx.measureText(nm).width > 600 && fs > 34) { fs -= 2; ctx.font = fs + 'px "Lilita One", "Arial Black", sans-serif'; }
    while (ctx.measureText(nm).width > 600 && nm.length > 4) nm = nm.slice(0,-1);
    if (nm !== name.toUpperCase()) nm += '…';
    ctx.lineWidth = 8; ctx.strokeStyle = '#fff'; ctx.lineJoin='round'; ctx.strokeText(nm, 60, 346);
    ctx.fillStyle = B; ctx.fillText(nm, 60, 346);
    // depth + since
    ctx.fillStyle = C; ctx.font = '700 13px Rubik, sans-serif';
    ctx.fillText((fields[1]||'Declared depth').toUpperCase(), 60, 398);
    ctx.fillText((fields[2]||'Inducted').toUpperCase(), 400, 398);
    ctx.font = '30px "Lilita One", sans-serif'; ctx.fillStyle = C2;
    ctx.fillText(depth.toUpperCase(), 60, 432);
    ctx.font = '24px "Special Elite", "Courier New", monospace'; ctx.fillText(since, 400, 430);
    // serial + barcode
    ctx.font = '500 15px "Special Elite", "Courier New", monospace'; ctx.fillStyle = C;
    ctx.fillText('NO. ' + ser, 60, 484);
    barcode(ctx, 60, 498, 300, 46, seed);
    // stamp
    ctx.save(); ctx.translate(W-250, 520); ctx.rotate(-0.22);
    ctx.strokeStyle = RED; ctx.lineWidth = 4; ctx.globalAlpha = .85;
    rr(ctx,-120,-36,240,72,8); ctx.stroke();
    ctx.fillStyle = RED; ctx.font = '700 20px "Special Elite", "Courier New", monospace'; ctx.textAlign='center';
    ctx.fillText('CARDHOLDER HAS', 0, -6); ctx.fillText('GONE DEEPER', 0, 22);
    ctx.restore(); ctx.textAlign='left';
    // fine print
    ctx.fillStyle = 'rgba(73,27,0,.8)'; ctx.font = '500 12px "Special Elite", "Courier New", monospace';
    ctx.fillText(fine, 60, 586);
    ctx.fillText('VALID THRU: FOREVER  ·  BUTTFINGERER CONFECTIONERY GROUP, LLC  ·  $BUTTFINGERER', 60, 606);
    // border
    ctx.restore();
    rr(ctx,3,3,W-6,H-6,32); ctx.lineWidth = 6; ctx.strokeStyle = C; ctx.stroke();
    return { serial: ser, name, depth, since };
  }

  window.BFCard = { render, serial };
})();
