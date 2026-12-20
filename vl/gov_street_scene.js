window.VL_GOV_STREET = {
  WORLD_HEIGHT: 1280,
  cameraY: 0,
  worldPlayerY: 360,

  routeMeta: {
    id: 'government_street',
    name: 'Правительство Приморского края (ул. Светланская, 22)',
    price: 250,
    spawnX: 460,
    walkMins: 28,
    walkEnergy: 18,
    walkSatiety: 11,
    carParkingX: 220,
    roadLaneY: 620
  },

  trafficLight: {
    phase: 'car_green', // 'car_green' | 'car_yellow' | 'ped_green'
    timer: 0
  },

  roadCars: [],
  squarePeds: [],

  initEntities: function(w) {
    const wid = w || window.innerWidth || 1000;
    if (this.roadCars.length === 0) {
      const models = ['toyota_lc300', 'mb_eclass', 'bmw_3', 'toyota_alphard', 'toyota_rav4', 'honda_fit', 'chery_tiggo'];
      for (let i = 0; i < 8; i++) {
        const dir = i < 4 ? 1 : -1;
        const lane = i % 3;
        this.roadCars.push({
          x: (i * 235) % (wid + 260) - 120,
          dir: dir,
          lane: lane,
          baseSpd: 2.3 + (i % 3) * 0.55,
          modelId: models[i % models.length],
          plate: `А ${120 + i * 73} МР 125`
        });
      }
    }
    if (this.squarePeds.length === 0) {
      const coats = ['#1E293B', '#1D4ED8', '#0F766E', '#9A3412', '#4338CA', '#334155', '#B91C1C'];
      for (let i = 0; i < 10; i++) {
        const inLower = i >= 6;
        this.squarePeds.push({
          x: 85 + (i * 118) % Math.max(400, wid - 170),
          y: inLower ? (875 + (i % 3) * 95) : (385 + (i % 3) * 52),
          dir: i % 2 === 0 ? 1 : -1,
          speed: 0.55 + (i % 3) * 0.18,
          coat: coats[i % coats.length],
          pants: '#0F172A',
          hair: i % 2 === 0 ? '#1C1917' : '#78350F',
          crossing: i === 2 || i === 7
        });
      }
    }
  },

  updateSimulation: function(w) {
    this.initEntities(w);

    this.trafficLight.timer++;
    if (this.trafficLight.phase === 'car_green' && this.trafficLight.timer > 420) {
      this.trafficLight.phase = 'car_yellow';
      this.trafficLight.timer = 0;
    } else if (this.trafficLight.phase === 'car_yellow' && this.trafficLight.timer > 90) {
      this.trafficLight.phase = 'ped_green';
      this.trafficLight.timer = 0;
    } else if (this.trafficLight.phase === 'ped_green' && this.trafficLight.timer > 320) {
      this.trafficLight.phase = 'car_green';
      this.trafficLight.timer = 0;
    }

    const crossX = Math.round(w * 0.52);
    const stopLeft = crossX - 68;
    const stopRight = crossX + 68;
    const redForCars = this.trafficLight.phase !== 'car_green';
    this.roadCars.forEach((c, idx) => {
      let spd = c.baseSpd;
      if (redForCars) {
        if (c.dir === 1 && c.x < stopLeft && c.x > stopLeft - 118) spd = 0;
        if (c.dir === -1 && c.x > stopRight && c.x < stopRight + 118) spd = 0;
      }
      this.roadCars.forEach((other, j) => {
        if (idx === j || other.dir !== c.dir || other.lane !== c.lane) return;
        const gap = (other.x - c.x) * c.dir;
        if (gap > 0 && gap < 140) spd = 0;
      });
      c.x += spd * c.dir;
      if (c.dir === 1 && c.x > w + 165) c.x = -165;
      if (c.dir === -1 && c.x < -165) c.x = w + 165;
    });

    this.squarePeds.forEach(p => {
      if (p.crossing) {
        if (this.trafficLight.phase === 'ped_green') {
          p.x += (crossX - p.x) * 0.05;
          p.y += p.dir * 1.15;
          if (p.y > 925) p.dir = -1;
          if (p.y < 430) p.dir = 1;
        } else if (p.y > 545 && p.y < 810) {
          p.y += p.dir * 1.3;
        }
      } else {
        p.x += p.speed * p.dir;
        if (p.x > w - 65) p.dir = -1;
        if (p.x < 65) p.dir = 1;
      }
    });
  },

  updateCamera: function(h) {
    const maxCam = Math.max(0, this.WORLD_HEIGHT - h);
    const target = Math.max(0, Math.min(maxCam, this.worldPlayerY - h * 0.56));
    this.cameraY += (target - this.cameraY) * 0.14;
    if (Math.abs(target - this.cameraY) < 0.4) this.cameraY = target;
  },
  drawModernVladivostokBg: function(ctx, w, baseY, tod) {
    const towers = [
      { rx: 0.02, tw: 52, th: 195 }, { rx: 0.08, tw: 44, th: 155 },
      { rx: 0.14, tw: 62, th: 235 }, { rx: 0.21, tw: 48, th: 178 },
      { rx: 0.68, tw: 56, th: 215 }, { rx: 0.75, tw: 68, th: 252 },
      { rx: 0.83, tw: 50, th: 185 }, { rx: 0.90, tw: 58, th: 224 }
    ];
    towers.forEach((t, idx) => {
      const tx = w * t.rx;
      const ty = baseY - t.th;
      const g = ctx.createLinearGradient(tx, ty, tx + t.tw, baseY);
      g.addColorStop(0, tod === 'night' ? '#090D16' : '#1E3A8A');
      g.addColorStop(1, tod === 'night' ? '#1E293B' : '#334155');
      ctx.fillStyle = g;
      ctx.fillRect(tx, ty, t.tw, t.th);
      ctx.strokeStyle = '#64748B';
      ctx.lineWidth = 1;
      ctx.strokeRect(tx, ty, t.tw, t.th);

      ctx.fillStyle = (tod === 'night' || tod === 'sunset') ? 'rgba(254, 240, 138, 0.75)' : 'rgba(186, 230, 253, 0.38)';
      for (let wy = ty + 10; wy < baseY - 24; wy += 11) {
        for (let wx = tx + 6; wx < tx + t.tw - 8; wx += 10) {
          if ((wx + wy + idx) % 3 !== 0) ctx.fillRect(wx, wy, 5, 6);
        }
      }
      ctx.fillStyle = '#EF4444';
      ctx.beginPath();
      ctx.arc(tx + t.tw * 0.5, ty - 4, 2.2, 0, Math.PI * 2);
      ctx.fill();
    });
  },
  drawFlagPole: function(ctx, x, y, hgt, type) {
    const wave = Math.sin(Date.now() * 0.006) * 2.5;
    ctx.strokeStyle = '#E2E8F0';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x, y - hgt);
    ctx.stroke();

    const fy = y - hgt + 2;
    if (type === 'rf') {
      ctx.fillStyle = '#FFFFFF'; ctx.fillRect(x + 1, fy, 26, 5);
      ctx.fillStyle = '#1D4ED8'; ctx.fillRect(x + 1, fy + 5, 26, 5);
      ctx.fillStyle = '#DC2626'; ctx.fillRect(x + 1, fy + 10 + wave * 0.2, 26, 5);
    } else {
      ctx.fillStyle = '#DC2626'; ctx.fillRect(x + 1, fy, 26, 15);
      ctx.fillStyle = '#0284C7';
      ctx.beginPath(); ctx.moveTo(x + 1, fy + 15); ctx.lineTo(x + 27, fy + 15); ctx.lineTo(x + 27, fy); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.moveTo(x + 1, fy + 15); ctx.lineTo(x + 27, fy); ctx.stroke();
      ctx.fillStyle = '#F59E0B'; ctx.fillRect(x + 4, fy + 3, 6, 4);
    }
  },

  drawPrimoryeEmblem: function(ctx, cx, cy) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.fillStyle = '#FACC15';
    ctx.beginPath(); ctx.arc(0, 0, 17, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#0284C7';
    ctx.beginPath();
    ctx.moveTo(-11, -11); ctx.lineTo(11, -11); ctx.lineTo(11, 2);
    ctx.quadraticCurveTo(0, 14, 0, 14); ctx.quadraticCurveTo(0, 14, -11, 2);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#15803D';
    ctx.beginPath(); ctx.moveTo(-10, -2); ctx.lineTo(10, -2); ctx.lineTo(0, 12); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#F59E0B'; ctx.fillRect(-6, -1, 12, 5);
    ctx.restore();
  },
  drawWhiteHouseBuilding: function(ctx, w, baseY, season, tod) {
    const cx = w * 0.46;
    const winCol = (tod === 'night' || tod === 'sunset') ? '#FEF08A' : '#1E3A8A';
    const towerW = 246;
    const towerH = 262;
    const tLeft = cx - towerW * 0.5;
    const tTop = baseY - towerH;

    ctx.fillStyle = '#CBD5E1';
    ctx.fillRect(cx - 56, tTop - 16, 112, 16);
    ctx.fillStyle = '#F8FAFC';
    ctx.fillRect(cx - 52, tTop - 14, 104, 14);
    this.drawFlagPole(ctx, cx, tTop - 16, 36, 'rf');

    const wingG = ctx.createLinearGradient(tLeft, tTop, tLeft + towerW, tTop);
    wingG.addColorStop(0, '#CBD5E1');
    wingG.addColorStop(0.22, '#F8FAFC');
    wingG.addColorStop(0.5, '#E2E8F0');
    wingG.addColorStop(0.78, '#F8FAFC');
    wingG.addColorStop(1, '#CBD5E1');
    ctx.fillStyle = wingG;
    ctx.beginPath();
    ctx.roundRect(tLeft, tTop, towerW, towerH - 58, [14, 14, 0, 0]);
    ctx.fill();
    ctx.strokeStyle = '#94A3B8';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.fillStyle = '#0F172A';
    ctx.fillRect(cx - 24, tTop + 4, 48, towerH - 64);
    ctx.fillStyle = (tod === 'night' || tod === 'sunset') ? 'rgba(254,240,138,0.45)' : 'rgba(56,189,248,0.28)';
    for (let vy = tTop + 10; vy < baseY - 68; vy += 14) {
      ctx.fillRect(cx - 20, vy, 17, 10);
      ctx.fillRect(cx + 3, vy, 17, 10);
    }
    this.drawPrimoryeEmblem(ctx, cx, tTop + 44);
    for (let fl = 0; fl < 11; fl++) {
      const wy = tTop + 14 + fl * 17;
      for (let col = 0; col < 5; col++) {
        ctx.fillStyle = winCol;
        ctx.fillRect(tLeft + 14 + col * 16, wy, 11, 10);
        ctx.fillRect(cx + 32 + col * 16, wy, 11, 10);
      }
    }

    const stylW = Math.min(w - 50, 760);
    const stylX = cx - stylW * 0.5;
    const stylY = baseY - 66;

    ctx.fillStyle = '#1E293B';
    ctx.fillRect(stylX + 14, stylY + 12, stylW - 28, 54);
    for (let gx = stylX + 24; gx < stylX + stylW - 36; gx += 34) {
      ctx.fillStyle = (tod === 'night' || tod === 'sunset') ? '#FEF08A' : '#38BDF8';
      ctx.fillRect(gx, stylY + 18, 24, 42);
    }

    ctx.fillStyle = '#64748B';
    ctx.fillRect(stylX, stylY, stylW, 14);
    ctx.fillStyle = '#94A3B8';
    ctx.fillRect(stylX, stylY, stylW, 4);
    this.drawFlagPole(ctx, cx - 125, stylY, 32, 'prim');

    for (let i = 0; i < 7; i++) {
      const kx = stylX + 18 + i * ((stylW - 36) / 6);
      ctx.fillStyle = '#F8FAFC';
      ctx.beginPath();
      ctx.moveTo(kx - 10, stylY + 14); ctx.lineTo(kx + 10, stylY + 14);
      ctx.lineTo(kx + 6, baseY); ctx.lineTo(kx - 6, baseY);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#94A3B8'; ctx.lineWidth = 1; ctx.stroke();
    }

    VL_BANK_STREET.drawGlassDoor(ctx, cx - 32, baseY - 56, 64, 56, 'ПРАВИТЕЛЬСТВО ПК [E]', '#15803D');
  },
  drawGrandSquareFountain: function(ctx, fx, fy, tod) {
    const t = Date.now() * 0.006;
    ctx.fillStyle = 'rgba(2, 6, 23, 0.38)';
    ctx.beginPath(); ctx.ellipse(fx, fy + 4, 118, 12, 0, 0, Math.PI * 2); ctx.fill();

    ctx.fillStyle = '#64748B';
    ctx.beginPath(); ctx.roundRect(fx - 110, fy - 22, 220, 24, 8); ctx.fill();
    ctx.strokeStyle = '#CBD5E1'; ctx.lineWidth = 2; ctx.stroke();

    ctx.fillStyle = '#0284C7';
    ctx.fillRect(fx - 100, fy - 25, 200, 7);
    if (tod === 'night' || tod === 'sunset') {
      const gl = ctx.createRadialGradient(fx, fy - 30, 8, fx, fy - 30, 120);
      gl.addColorStop(0, 'rgba(56, 189, 248, 0.45)'); gl.addColorStop(1, 'rgba(56, 189, 248, 0)');
      ctx.fillStyle = gl; ctx.beginPath(); ctx.arc(fx, fy - 30, 120, 0, Math.PI * 2); ctx.fill();
    }

    ctx.fillStyle = '#94A3B8';
    ctx.fillRect(fx - 16, fy - 56, 32, 34);
    ctx.beginPath(); ctx.roundRect(fx - 48, fy - 62, 96, 10, 4); ctx.fill();

    ctx.strokeStyle = '#E0F2FE'; ctx.lineWidth = 2.2;
    const pulse = Math.sin(t) * 4;
    ctx.beginPath(); ctx.moveTo(fx, fy - 62); ctx.lineTo(fx, fy - 102 - pulse); ctx.stroke();

    [-40, -24, 24, 40].forEach((off, idx) => {
      const d = off < 0 ? -1 : 1;
      ctx.beginPath();
      ctx.moveTo(fx + off, fy - 58);
      ctx.quadraticCurveTo(fx + off + d * 24, fy - 70 - (idx % 2) * 4, fx + off + d * 46, fy - 24);
      ctx.stroke();
    });
  },
  drawTrafficLightPost: function(ctx, x, y, isPedestrian) {
    ctx.fillStyle = '#1E293B';
    ctx.fillRect(x - 2, y - 54, 4, 54);
    ctx.fillStyle = '#0F172A';
    ctx.beginPath(); ctx.roundRect(x - 8, y - 56, 16, isPedestrian ? 26 : 36, 3); ctx.fill();
    ctx.strokeStyle = '#64748B'; ctx.lineWidth = 1; ctx.stroke();

    const ph = this.trafficLight.phase;
    if (isPedestrian) {
      ctx.fillStyle = ph === 'ped_green' ? '#334155' : '#EF4444';
      ctx.beginPath(); ctx.arc(x, y - 48, 4.2, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = ph === 'ped_green' ? '#22C55E' : '#334155';
      ctx.beginPath(); ctx.arc(x, y - 36, 4.2, 0, Math.PI * 2); ctx.fill();
    } else {
      ctx.fillStyle = ph === 'ped_green' ? '#EF4444' : '#334155';
      ctx.beginPath(); ctx.arc(x, y - 49, 4, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = ph === 'car_yellow' ? '#FACC15' : '#334155';
      ctx.beginPath(); ctx.arc(x, y - 38, 4, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = ph === 'car_green' ? '#22C55E' : '#334155';
      ctx.beginPath(); ctx.arc(x, y - 27, 4, 0, Math.PI * 2); ctx.fill();
    }
  },

  render: function(ctx, w, h) {
    this.updateSimulation(w);
    this.updateCamera(h);
    const camY = this.cameraY;
    const season = VL_WORLD.getSeason();
    const tod = VL_WORLD.getTimeOfDay();

    const skyG = ctx.createLinearGradient(0, 0, 0, h);
    if (tod === 'day') { skyG.addColorStop(0, '#0369A1'); skyG.addColorStop(1, '#BAE6FD'); }
    else if (tod === 'sunset') { skyG.addColorStop(0, '#1E1B4B'); skyG.addColorStop(1, '#FDBA74'); }
    else if (tod === 'dawn') { skyG.addColorStop(0, '#1E3A8A'); skyG.addColorStop(1, '#FDE68A'); }
    else { skyG.addColorStop(0, '#020617'); skyG.addColorStop(1, '#0F172A'); }
    ctx.fillStyle = skyG;
    ctx.fillRect(0, 0, w, h);
    ctx.save();
    ctx.translate(0, -camY);

    const govBaseY = 330;
    const roadTopY = 560;
    const roadH = 228;
    const lowerSquareY = roadTopY + roadH;

    this.drawModernVladivostokBg(ctx, w, govBaseY, tod);
    this.drawWhiteHouseBuilding(ctx, w, govBaseY, season, tod);

    VL_SCENE.drawBrickGround(ctx, w, govBaseY, roadTopY - govBaseY, season);
    this.drawGrandSquareFountain(ctx, w * 0.76, govBaseY + 128, tod);

    ctx.fillStyle = season === 'winter' ? '#334155' : '#1E293B';
    ctx.fillRect(0, roadTopY, w, roadH);
    ctx.fillStyle = '#94A3B8';
    ctx.fillRect(0, roadTopY - 4, w, 4);
    ctx.fillRect(0, lowerSquareY, w, 4);

    const midRoadY = roadTopY + roadH * 0.5;
    ctx.fillStyle = '#FACC15';
    ctx.fillRect(0, midRoadY - 3, w, 2);
    ctx.fillRect(0, midRoadY + 1, w, 2);

    ctx.strokeStyle = 'rgba(248, 250, 252, 0.72)';
    ctx.setLineDash([22, 16]);
    ctx.lineWidth = 2;
    [roadTopY + 38, roadTopY + 76, midRoadY + 38, midRoadY + 76].forEach(ly => {
      ctx.beginPath(); ctx.moveTo(0, ly); ctx.lineTo(w, ly); ctx.stroke();
    });
    ctx.setLineDash([]);

    const crossX = Math.round(w * 0.52);
    ctx.fillStyle = '#FFFFFF';
    for (let zy = roadTopY + 10; zy < lowerSquareY - 12; zy += 18) {
      ctx.fillRect(crossX - 38, zy, 76, 10);
    }
    ctx.fillRect(crossX - 68, roadTopY + 6, 4, roadH * 0.5 - 10);
    ctx.fillRect(crossX + 64, midRoadY + 4, 4, roadH * 0.5 - 10);
    this.drawTrafficLightPost(ctx, crossX - 74, roadTopY - 2, false);
    this.drawTrafficLightPost(ctx, crossX + 74, lowerSquareY + 18, false);
    this.drawTrafficLightPost(ctx, crossX + 46, roadTopY - 2, true);
    this.drawTrafficLightPost(ctx, crossX - 46, lowerSquareY + 18, true);

    VL_SCENE.drawBrickGround(ctx, w, lowerSquareY + 4, this.WORLD_HEIGHT - lowerSquareY, season);
    [w * 0.22, w * 0.45, w * 0.75].forEach(bx => {
      ctx.fillStyle = '#78350F';
      ctx.fillRect(bx - 28, lowerSquareY + 115, 56, 6);
      ctx.fillRect(bx - 28, lowerSquareY + 105, 56, 5);
      ctx.fillStyle = '#0F172A';
      ctx.fillRect(bx - 24, lowerSquareY + 121, 4, 8);
      ctx.fillRect(bx + 20, lowerSquareY + 121, 4, 8);
    });

    const laneYTop = [roadTopY + 16, roadTopY + 54, roadTopY + 92];
    const laneYBot = [midRoadY + 16, midRoadY + 54, midRoadY + 92];
    this.roadCars.forEach(c => {
      const cy = c.dir === 1 ? laneYTop[c.lane] : laneYBot[c.lane];
      if (window.VL_JAK_CARS) {
        VL_JAK_CARS.drawDetailedCar(ctx, c.modelId, c.x, cy, 0.88, c.dir, c.plate);
      }
    });

    this.squarePeds.forEach(p => VL_SCENE.drawNpcPed(ctx, p, p.y));

    if (window.VL_BUS_NETWORK) {
      VL_BUS_NETWORK.registerStop('government_street', { title: 'Ост. «Правительство ПК»', xRatio: 0.86, offsetY: 360 - h * 0.64 });
      VL_BUS_NETWORK.drawPhysicalBusStop(ctx, w, h);
    }

    ctx.restore();
  }
};
if (window.VL_TAXI && typeof VL_TAXI.registerDestination === 'function') {
  VL_TAXI.registerDestination(VL_GOV_STREET.routeMeta);
}

(function() {
  if (VL_STATE.locationNames) {
    VL_STATE.locationNames.government_street = 'Правительство Приморского края';
  }
  if (window.VL_BUS_NETWORK) {
    const r15 = VL_BUS_NETWORK.routes.find(r => r.num === '15');
    if (r15 && !r15.stops.includes('government_street')) r15.stops.splice(2, 0, 'government_street');
  }

  setInterval(function() {
    if (VL_STATE.location !== 'government_street') return;
    const p = VL_STATE.player;
    const locked = p.isUnconscious || VL_STATE.ui.activeModal || (window.VL_DOCS && VL_DOCS.isOpen) || (window.VL_TAXI && (VL_TAXI.promptOpen || VL_TAXI.menuOpen)) || (window.VL_LTS_FX && VL_LTS_FX.isDrivingStreet);
    if (locked) return;

    const spd = p.isCrouching ? 1.5 : (p.isRunning && VL_STATE.stats.energy > 2 ? 4.4 : 2.5);
    if (VL_UI.keys['KeyW'] || VL_UI.keys['ArrowUp']) {
      VL_GOV_STREET.worldPlayerY = Math.max(335, VL_GOV_STREET.worldPlayerY - spd);
      p.walkFrame += p.isRunning ? 0.24 : 0.15;
    }
    if (VL_UI.keys['KeyS'] || VL_UI.keys['ArrowDown']) {
      VL_GOV_STREET.worldPlayerY = Math.min(VL_GOV_STREET.WORLD_HEIGHT - 45, VL_GOV_STREET.worldPlayerY + spd);
      p.walkFrame += p.isRunning ? 0.24 : 0.15;
    }
    if (window.VL_MOVEMENT_25D) VL_MOVEMENT_25D.depthOffset = 0;
  }, 16);

  const origDrawPerson = VL_CHAR.drawPerson.bind(VL_CHAR);
  VL_CHAR.drawPerson = function(ctx, x, y, scale) {
    if (VL_STATE.location === 'government_street') {
      const w = window.innerWidth, h = window.innerHeight;
      VL_GOV_STREET.render(ctx, w, h);
      const screenY = VL_GOV_STREET.worldPlayerY - VL_GOV_STREET.cameraY;
      origDrawPerson(ctx, x, screenY, scale);
      return;
    }
    origDrawPerson(ctx, x, y, scale);
  };
})();
