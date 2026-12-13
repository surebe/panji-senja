// PANJI SENJA — unit sprites, painted one by one as vector shapes so every
// class reads by silhouette alone: plumed knight, mounted lancer, hooded
// archer, tall-hat mage, sun-disc cleric, wolves, club brute, crossbowman,
// feather-masked shaman and the horned captain.
'use strict';

function spriteShadow(ctx, x, y, w) {
  ctx.fillStyle = 'rgba(20,10,30,0.35)';
  ctx.beginPath(); ctx.ellipse(x, y, w, w * 0.28, 0, 0, Math.PI * 2); ctx.fill();
}
function limb(ctx, x1, y1, x2, y2, w, color) {
  ctx.strokeStyle = color; ctx.lineWidth = w; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
}
function disc(ctx, x, y, r, color) {
  ctx.fillStyle = color; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
}
function poly(ctx, pts, color) {
  ctx.fillStyle = color; ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
  ctx.closePath(); ctx.fill();
}

// Draws one unit centred at (x, yFeet), roughly 56px tall at scale 1.
function drawUnitSprite(ctx, u, x, yFeet, scale, t) {
  const f = u.face || 1;
  const bob = Math.sin(t * 3 + u.x * 1.7 + u.y) * 1.4 * scale;
  ctx.save();
  ctx.translate(x, yFeet + bob);
  ctx.scale(f * scale, scale);
  const skin = '#f0c297';
  if (u.cls === 'knight') {
    spriteShadow(ctx, 0, 2, 20);
    limb(ctx, -6, -14, -8, 0, 7, '#33415e'); limb(ctx, 6, -14, 9, 0, 7, '#33415e');
    poly(ctx, [[-13, -38], [13, -38], [10, -12], [-10, -12]], '#4a6fb5');       // cuirass
    poly(ctx, [[-13, -38], [0, -38], [-3, -12], [-10, -12]], '#6f97d6');
    disc(ctx, 0, -30, 5, '#f2b544');                                            // sun badge
    poly(ctx, [[-20, -36], [-8, -38], [-8, -14], [-14, -8], [-20, -14]], '#2c4a80'); // shield
    poly(ctx, [[-17, -33], [-11, -33], [-11, -17], [-14, -13], [-17, -17]], '#f2b544');
    limb(ctx, 12, -34, 20, -26, 6, '#4a6fb5');
    limb(ctx, 20, -26, 30, -42, 3.4, '#e8edf5');                                 // sword
    limb(ctx, 17, -29, 23, -23, 3, '#b97a1e');
    disc(ctx, 0, -46, 9, skin);
    poly(ctx, [[-9, -46], [-9, -54], [9, -54], [9, -46], [4, -42], [-4, -42]], '#c9d4e6'); // helm
    poly(ctx, [[-2, -54], [3, -64], [9, -56], [4, -52]], '#e5484d');            // plume
    ctx.fillStyle = '#1d1430'; ctx.fillRect(2, -47, 5, 2.4);
  } else if (u.cls === 'lancer') {
    spriteShadow(ctx, 0, 2, 26);
    limb(ctx, -16, -16, -19, 0, 5.5, '#7a4a2b'); limb(ctx, -8, -16, -6, 0, 5.5, '#8a5836');
    limb(ctx, 12, -16, 15, 0, 5.5, '#7a4a2b'); limb(ctx, 19, -16, 22, 0, 5.5, '#8a5836');
    poly(ctx, [[-22, -30], [16, -32], [24, -24], [16, -14], [-16, -14], [-24, -22]], '#9a6538'); // horse
    poly(ctx, [[14, -32], [26, -44], [33, -40], [24, -28]], '#9a6538');         // neck+head
    poly(ctx, [[24, -44], [30, -50], [31, -42]], '#5e3a1f');                    // ear/mane
    poly(ctx, [[15, -34], [23, -45], [18, -30]], '#3a2412');
    disc(ctx, 28, -40, 1.8, '#1d1430');
    poly(ctx, [[-22, -28], [-30, -12], [-22, -14]], '#3a2412');                 // tail
    poly(ctx, [[-8, -34], [8, -34], [6, -24], [-6, -24]], '#c9403d');          // saddle cloth
    limb(ctx, -2, -32, -4, -18, 6, '#33415e');                                  // rider leg
    poly(ctx, [[-7, -56], [7, -56], [5, -34], [-5, -34]], '#2e8b6e');          // rider torso
    disc(ctx, 0, -62, 8, skin);
    poly(ctx, [[-8, -62], [8, -62], [5, -70], [-5, -70]], '#f2b544');          // cap
    poly(ctx, [[6, -64], [16, -62], [6, -60]], '#b97a1e');
    limb(ctx, 6, -52, 16, -46, 5.5, '#2e8b6e');
    limb(ctx, 4, -58, 38, -34, 3.2, '#d9c9a8');                                  // lance
    poly(ctx, [[38, -34], [30, -36], [33, -29]], '#e8edf5');
    poly(ctx, [[8, -55], [18, -52], [8, -48]], '#e5484d');                      // pennant
  } else if (u.cls === 'archer') {
    spriteShadow(ctx, 0, 2, 17);
    limb(ctx, -5, -14, -7, 0, 6.5, '#3d4a2e'); limb(ctx, 5, -14, 8, 0, 6.5, '#3d4a2e');
    poly(ctx, [[-11, -38], [11, -38], [8, -12], [-8, -12]], '#4d7c3a');         // tunic
    poly(ctx, [[-11, -38], [-2, -38], [-4, -12], [-8, -12]], '#63984d');
    limb(ctx, -10, -24, 10, -24, 4, '#7a4a2b');                                 // belt
    disc(ctx, 0, -46, 8.5, skin);
    poly(ctx, [[-10, -42], [-8, -56], [2, -60], [10, -52], [9, -42], [4, -48], [-5, -48]], '#35542a'); // hood
    ctx.fillStyle = '#1d1430'; ctx.fillRect(2, -47, 5, 2.2);
    limb(ctx, 9, -34, 18, -30, 5.5, '#4d7c3a');
    ctx.strokeStyle = '#7a4a2b'; ctx.lineWidth = 3.4;                           // bow
    ctx.beginPath(); ctx.arc(16, -32, 17, -1.25, 1.25); ctx.stroke();
    limb(ctx, 21.5, -47, 21.5, -17, 1.2, '#e8e2d0');
    limb(ctx, 4, -32, 26, -32, 2, '#d9c9a8');                                   // arrow
    poly(ctx, [[26, -32], [20, -35], [20, -29]], '#e8edf5');
    poly(ctx, [[-13, -40], [-8, -40], [-10, -22], [-15, -22]], '#8a5836');      // quiver
  } else if (u.cls === 'mage') {
    spriteShadow(ctx, 0, 2, 18);
    poly(ctx, [[-13, 0], [-8, -40], [8, -40], [13, 0]], '#5b3a8e');             // robe
    poly(ctx, [[-13, 0], [-8, -40], [-1, -40], [-3, 0]], '#7550b0');
    poly(ctx, [[-9, -22], [9, -22], [10, -16], [-10, -16]], '#f2b544');         // sash
    disc(ctx, 0, -47, 8.5, skin);
    poly(ctx, [[-13, -52], [13, -52], [4, -56], [7, -76], [-3, -58]], '#3d2666'); // tall hat
    disc(ctx, 7, -76, 3.4, '#ffd23f');
    ctx.fillStyle = '#1d1430'; ctx.fillRect(2, -48, 5, 2.2);
    poly(ctx, [[-4, -42], [6, -42], [3, -30], [-1, -30]], '#e8e2d0');           // beard
    limb(ctx, 10, -36, 17, -28, 5.5, '#5b3a8e');
    limb(ctx, 18, -52, 18, 0, 3.4, '#7a4a2b');                                  // staff
    const glow = 0.75 + Math.sin(t * 5) * 0.25;
    disc(ctx, 18, -56, 7 * glow, 'rgba(255,140,60,0.35)');
    disc(ctx, 18, -56, 4.6, '#ff8c3c');
    disc(ctx, 16.5, -57.5, 1.8, '#ffe3b0');
  } else if (u.cls === 'cleric') {
    spriteShadow(ctx, 0, 2, 18);
    poly(ctx, [[-13, 0], [-8, -40], [8, -40], [13, 0]], '#f3ead2');             // robe
    poly(ctx, [[-13, 0], [-8, -40], [-1, -40], [-3, 0]], '#ffffff');
    poly(ctx, [[-9, -24], [9, -24], [10, -18], [-10, -18]], '#c9403d');
    disc(ctx, 0, -30, 4.6, '#f2b544');
    disc(ctx, 0, -47, 8.5, skin);
    poly(ctx, [[-9, -44], [-9, -56], [9, -56], [9, -44], [5, -50], [-5, -50]], '#8a5836'); // hair
    ctx.strokeStyle = '#f2b544'; ctx.lineWidth = 2.6;                           // sun halo
    ctx.beginPath(); ctx.arc(0, -56, 10, Math.PI * 1.08, Math.PI * 1.92); ctx.stroke();
    for (let i = 0; i < 5; i++) {
      const a = Math.PI * (1.12 + i * 0.19);
      limb(ctx, Math.cos(a) * 11, -56 + Math.sin(a) * 11, Math.cos(a) * 15, -56 + Math.sin(a) * 15, 2.2, '#f2b544');
    }
    ctx.fillStyle = '#1d1430'; ctx.fillRect(2, -48, 5, 2.2);
    limb(ctx, 10, -36, 17, -28, 5.5, '#f3ead2');
    limb(ctx, 18, -50, 18, 0, 3.2, '#b97a1e');                                  // sun staff
    disc(ctx, 18, -55, 6, '#ffd23f'); disc(ctx, 18, -55, 3.4, '#fff3d6');
  } else if (u.cls === 'wolf') {
    spriteShadow(ctx, 0, 2, 24);
    limb(ctx, -15, -15, -18, 0, 5, '#4a4a58'); limb(ctx, -7, -15, -5, 0, 5, '#5a5a6c');
    limb(ctx, 11, -15, 14, 0, 5, '#4a4a58'); limb(ctx, 18, -15, 21, 0, 5, '#5a5a6c');
    poly(ctx, [[-22, -28], [14, -30], [22, -22], [14, -13], [-16, -13], [-24, -20]], '#5f5f72');
    poly(ctx, [[-22, -28], [0, -29], [-2, -16], [-16, -13], [-24, -20]], '#74748c');
    poly(ctx, [[13, -30], [25, -38], [34, -32], [30, -24], [18, -22]], '#5f5f72'); // head
    poly(ctx, [[16, -36], [18, -45], [23, -37]], '#4a4a58');                    // ears
    poly(ctx, [[22, -37], [26, -44], [28, -35]], '#4a4a58');
    disc(ctx, 27, -33, 2, '#ff4040');
    poly(ctx, [[30, -28], [34, -32], [31, -24]], '#e8e2d0');                    // fang
    poly(ctx, [[-22, -26], [-32, -34], [-26, -18]], '#4a4a58');                 // tail
    poly(ctx, [[2, -30], [10, -30], [8, -22], [3, -22]], '#8e1f2f');            // war paint
  } else if (u.cls === 'brute') {
    spriteShadow(ctx, 0, 2, 24);
    limb(ctx, -9, -16, -11, 0, 9, '#5e4a38'); limb(ctx, 9, -16, 12, 0, 9, '#5e4a38');
    poly(ctx, [[-19, -44], [19, -44], [15, -14], [-15, -14]], '#8a5a3a');       // bulk
    poly(ctx, [[-19, -44], [-4, -44], [-6, -14], [-15, -14]], '#a06c46');
    poly(ctx, [[-15, -30], [15, -30], [14, -22], [-14, -22]], '#4a3220');       // belt
    disc(ctx, 0, -26, 4, '#c9c9c9');
    limb(ctx, -17, -40, -25, -24, 9, '#8a5a3a');
    limb(ctx, 17, -40, 26, -30, 9, '#8a5a3a');
    limb(ctx, 26, -30, 34, -52, 5, '#6b4a2a');                                  // club
    disc(ctx, 35, -55, 8, '#7a5636'); disc(ctx, 31, -60, 3, '#c9c9c9'); disc(ctx, 39, -50, 3, '#c9c9c9');
    disc(ctx, 0, -52, 10.5, '#a06c46');
    poly(ctx, [[-10, -56], [10, -56], [8, -62], [-8, -62]], '#3a3a44');         // iron cap
    poly(ctx, [[-6, -44], [6, -44], [4, -38], [-4, -38]], '#e8e2d0');           // jaw tusks
    poly(ctx, [[-6, -44], [-3, -44], [-5, -49]], '#ffffff');
    poly(ctx, [[6, -44], [3, -44], [5, -49]], '#ffffff');
    ctx.fillStyle = '#ff4040'; ctx.fillRect(2, -54, 5, 2.6);
    poly(ctx, [[-14, -46], [-6, -48], [-8, -40], [-15, -40]], '#5a5a6c');       // pauldron
  } else if (u.cls === 'vex') {
    spriteShadow(ctx, 0, 2, 17);
    limb(ctx, -5, -14, -7, 0, 6.5, '#2e2a3a'); limb(ctx, 5, -14, 8, 0, 6.5, '#2e2a3a');
    poly(ctx, [[-11, -38], [11, -38], [8, -12], [-8, -12]], '#3d3654');
    poly(ctx, [[-11, -38], [-2, -38], [-4, -12], [-8, -12]], '#524a70');
    disc(ctx, 0, -46, 8.5, '#d9a878');
    poly(ctx, [[-10, -42], [-8, -56], [2, -60], [10, -52], [9, -42], [4, -48], [-5, -48]], '#241f36');
    ctx.fillStyle = '#ff4040'; ctx.fillRect(2, -47, 5, 2.2);
    limb(ctx, 8, -34, 17, -31, 5.5, '#3d3654');
    limb(ctx, 12, -33, 30, -33, 4.4, '#6b4a2a');                                // crossbow
    limb(ctx, 26, -42, 26, -24, 3.2, '#8a5836');
    limb(ctx, 18, -33, 34, -33, 1.8, '#d9c9a8');
    poly(ctx, [[34, -33], [28, -36], [28, -30]], '#e8edf5');
    poly(ctx, [[-13, -40], [-8, -40], [-10, -22], [-15, -22]], '#241f36');
  } else if (u.cls === 'shaman') {
    spriteShadow(ctx, 0, 2, 18);
    poly(ctx, [[-13, 0], [-8, -40], [8, -40], [13, 0]], '#6e2a3a');
    poly(ctx, [[-13, 0], [-8, -40], [-1, -40], [-3, 0]], '#8e3a4e');
    poly(ctx, [[-9, -24], [9, -24], [10, -18], [-10, -18]], '#2e8b6e');
    disc(ctx, 0, -47, 8.5, '#d9a878');
    poly(ctx, [[-9, -52], [9, -52], [7, -40], [-7, -40]], '#e8e2d0');           // bone mask
    ctx.fillStyle = '#1d1430'; ctx.fillRect(1, -49, 5, 3); ctx.fillRect(-6, -49, 4, 3);
    poly(ctx, [[-2, -42], [5, -42], [2, -37]], '#8e1f2f');
    const feathers = ['#2e8b6e', '#f2b544', '#e5484d', '#3f8cff', '#2e8b6e'];
    feathers.forEach((c, i) => {
      const a = -0.9 + i * 0.45;
      poly(ctx, [[Math.sin(a) * 6, -54], [Math.sin(a) * 17, -54 - Math.cos(a) * 17],
                 [Math.sin(a) * 10 + 3, -52 - Math.cos(a) * 10]], c);
    });
    limb(ctx, 10, -36, 17, -28, 5.5, '#6e2a3a');
    limb(ctx, 18, -50, 18, 0, 3.2, '#4a3220');
    disc(ctx, 18, -55, 5.6, '#e8e2d0');                                         // skull
    ctx.fillStyle = '#1d1430'; ctx.fillRect(15, -57, 3, 3); ctx.fillRect(20, -57, 3, 3);
  } else if (u.cls === 'captain') {
    spriteShadow(ctx, 0, 2, 23);
    poly(ctx, [[-14, -44], [-24, 0], [-8, 0], [-8, -40]], '#6e1420');           // cape
    limb(ctx, -7, -15, -9, 0, 7.5, '#2e2a3a'); limb(ctx, 7, -15, 10, 0, 7.5, '#2e2a3a');
    poly(ctx, [[-15, -42], [15, -42], [12, -13], [-12, -13]], '#4a2a3a');       // dark plate
    poly(ctx, [[-15, -42], [-3, -42], [-5, -13], [-12, -13]], '#63384e');
    disc(ctx, 0, -33, 5, '#e5484d');
    poly(ctx, [[-18, -44], [-8, -46], [-9, -36], [-17, -36]], '#8a8a9c');       // pauldrons
    poly(ctx, [[18, -44], [8, -46], [9, -36], [17, -36]], '#8a8a9c');
    limb(ctx, 14, -38, 23, -29, 6.5, '#4a2a3a');
    limb(ctx, 23, -29, 30, -50, 3.6, '#6b4a2a');                                // axe haft
    poly(ctx, [[30, -52], [42, -46], [40, -32], [30, -38]], '#c9d4e6');         // axe blade
    disc(ctx, 0, -50, 9.5, '#d9a878');
    poly(ctx, [[-10, -50], [-10, -60], [10, -60], [10, -50], [5, -45], [-5, -45]], '#3a3a44'); // horned helm
    poly(ctx, [[-9, -58], [-20, -66], [-17, -52], [-10, -52]], '#e8e2d0');
    poly(ctx, [[9, -58], [20, -66], [17, -52], [10, -52]], '#e8e2d0');
    ctx.fillStyle = '#ff4040'; ctx.fillRect(2, -51, 5, 2.6);
    poly(ctx, [[-5, -44], [6, -44], [3, -36], [-2, -36]], '#2e2a3a');           // beard
  }
  ctx.restore();
}
