// climate_seasons_3d.js — День/ночь, 4 сезона, погода, температура, обморожение/перегрев и меню на Ш (KeyI)
window.VLClimate = (function() {
  const DAYS_FULL = ['Воскресенье', 'Понедельник', 'Вторник', 'Среда', 'Четверг', 'Пятница', 'Суббота'];
  const START_EPOCH = Date.UTC(2026, 0, 1);

  const SEASONS = {
    winter: { name: 'Зима', weathers: ['Снег', 'Метель', 'Мороз и солнце', 'Пасмурно'], baseTemp: -11 },
    spring: { name: 'Весна', weathers: ['Переменная облачность', 'Свежий ветер', 'Весенний дождь', 'Ясно'], baseTemp: 8 },
    summer: { name: 'Лето', weathers: ['Солнечно', 'Жара', 'Туман', 'Дождь', 'Ливень'], baseTemp: 25 },
    autumn: { name: 'Осень', weathers: ['Хмуро и пасмурно', 'Осенний дождь', 'Листопад и ветер', 'Прохладно'], baseTemp: 7 }
  };

  let state = {
    seasonKey: 'winter',
    weather: 'Снег',
    weatherTimer: 0,
    temp: -12,
    frostbite: 0,
    overheat: 0,
    isInterior: false,
    clothingType: 'warm' // 'warm' (тёплая) | 'light' (лёгкая)
  };

  let precipPoints = null, precipGeo = null, precipVel = null;
  let seasonGroup = null, infoModal = null, vignetteEl = null;
  let lastAppliedSeason = '';

  function getCalendarInfo() {
    const totalMins = Math.floor(VLState.gameMinutes || 540);
    const addDays = Math.floor(totalMins / 1440);
    const dayMins = ((totalMins % 1440) + 1440) % 1440;
    const hour = Math.floor(dayMins / 60);
    const min = dayMins % 60;
    const d = new Date(START_EPOCH + ((VLState.dayIndex || 0) + addDays) * 86400000);
    const mo = d.getUTCMonth();
    const sKey = (mo === 11 || mo <= 1) ? 'winter' : (mo <= 4 ? 'spring' : (mo <= 7 ? 'summer' : 'autumn'));
    const timeOfDay = (hour >= 5 && hour < 10) ? 'Утро' : (hour >= 10 && hour < 17) ? 'День' : (hour >= 17 && hour < 22) ? 'Вечер' : 'Ночь';
    return {
      dateStr: `${String(d.getUTCDate()).padStart(2, '0')}.${String(mo + 1).padStart(2, '0')}.${d.getUTCFullYear()}`,
      dayName: DAYS_FULL[d.getUTCDay()],
      timeStr: `${String(hour).padStart(2, '0')}:${String(min).padStart(2, '0')}`,
      hourFloat: dayMins / 60,
      seasonKey: sKey,
      timeOfDay
    };
  }

  function pickWeatherForSeason(sKey) {
    const list = SEASONS[sKey].weathers;
    return list[Math.floor(Math.random() * list.length)];
  }

  function createOverlays() {
    vignetteEl = document.createElement('div');
    vignetteEl.id = 'vl-climate-vignette';
    vignetteEl.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:22;transition:box-shadow 0.35s ease;';
    document.body.appendChild(vignetteEl);

    infoModal = document.createElement('div');
    infoModal.id = 'vl-climate-info';
    infoModal.style.cssText = 'display:none;position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);z-index:55;width:360px;max-width:92vw;background:rgba(15,23,42,0.94);border:1.5px solid #38bdf8;border-radius:12px;padding:18px 20px;color:#f8fafc;box-shadow:0 20px 50px rgba(0,0,0,0.85);font-size:13px;line-height:1.65;';
    document.body.appendChild(infoModal);
  }

  function renderInfoModal() {
    if (!infoModal || infoModal.style.display === 'none') return;
    const cal = getCalendarInfo();
    const locName = state.isInterior ? 'Интерьер' : (VLState.district || 'г. Владивосток');
    const frostPct = Math.round(state.frostbite);
    const heatPct = Math.round(state.overheat);
    const clothLabel = state.clothingType === 'warm' ? 'Тёплая одежда' : 'Лёгкая одежда (футболка/шорты)';

    infoModal.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid #334155;padding-bottom:8px;margin-bottom:10px;">
        <span style="font-weight:900;font-size:15px;color:#38bdf8;">СВОДКА И СОСТОЯНИЕ</span>
        <span style="font-size:11px;color:#94a3b8;">Клавиша Ш — закрыть</span>
      </div>
      <div><b>Текущая дата:</b> ${cal.dateStr} (${SEASONS[state.seasonKey].name})</div>
      <div><b>Текущий день недели:</b> ${cal.dayName}</div>
      <div><b>Время:</b> ${cal.timeStr}</div>
      <div><b>Текущее местонахождение:</b> ${locName}</div>
      <div><b>Текущая температура:</b> ${state.temp > 0 ? '+' + state.temp : state.temp}°C</div>
      <div><b>Текущая погода:</b> ${state.weather}</div>
      <div><b>Текущее время суток:</b> ${cal.timeOfDay}</div>
      <hr style="border:none;border-top:1px dashed #475569;margin:10px 0;">
      <div style="display:flex;justify-content:space-between;"><span><b>Обморожение:</b></span><span style="color:#38bdf8;font-weight:900;">${frostPct}%</span></div>
      <div style="width:100%;height:7px;background:#1e293b;border-radius:4px;overflow:hidden;margin:3px 0 8px;"><div style="width:${frostPct}%;height:100%;background:#38bdf8;"></div></div>
      <div style="display:flex;justify-content:space-between;"><span><b>Перегрев:</b></span><span style="color:#f87171;font-weight:900;">${heatPct}%</span></div>
      <div style="width:100%;height:7px;background:#1e293b;border-radius:4px;overflow:hidden;margin:3px 0 10px;"><div style="width:${heatPct}%;height:100%;background:#ef4444;"></div></div>
      <div style="display:flex;justify-content:space-between;align-items:center;font-size:11px;color:#cbd5e1;background:#1e293b;padding:6px 10px;border-radius:7px;">
        <span>Экипировка: <b>${clothLabel}</b></span>
        <button id="vl-toggle-cloth" style="background:#0284c7;color:#fff;border:none;border-radius:5px;padding:4px 8px;font-size:11px;font-weight:700;cursor:pointer;">Сменить</button>
      </div>
    `;
    const btn = document.getElementById('vl-toggle-cloth');
    if (btn) btn.onclick = () => {
      state.clothingType = state.clothingType === 'warm' ? 'light' : 'warm';
      renderInfoModal();
    };
  }

  function initPrecipitation(scene) {
    const count = 2600;
    precipGeo = new THREE.BufferGeometry();
    const pos = new Float32Array(count * 3);
    precipVel = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 90;
      pos[i * 3 + 1] = Math.random() * 32;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 90;
      precipVel[i] = 0.75 + Math.random() * 0.5;
    }
    precipGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const mat = new THREE.PointsMaterial({ color: 0xffffff, size: 0.22, transparent: true, opacity: 0.85 });
    precipPoints = new THREE.Points(precipGeo, mat);
    precipPoints.frustumCulled = false;
    scene.add(precipPoints);
  }

  function buildTree(x, z, foliageColor, hasSnow) {
    const g = new THREE.Group();
    const trunk = new THREE.Mesh(
      new THREE.CylinderGeometry(0.18, 0.28, 2.8, 8),
      new THREE.MeshStandardMaterial({ color: 0x451a03, roughness: 0.9 })
    );
    trunk.position.y = 1.4; trunk.castShadow = true;
    g.add(trunk);

    const crownMat = new THREE.MeshStandardMaterial({ color: foliageColor, roughness: 0.85 });
    [[0, 3.6, 0, 1.65], [-0.7, 3.1, 0.4, 1.15], [0.7, 3.2, -0.3, 1.2]].forEach(c => {
      const sp = new THREE.Mesh(new THREE.DodecahedronGeometry(c[3], 1), crownMat);
      sp.position.set(c[0], c[1], c[2]); sp.castShadow = true; g.add(sp);
      if (hasSnow) {
        const cap = new THREE.Mesh(
          new THREE.SphereGeometry(c[3] * 0.92, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.45),
          new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.6 })
        );
        cap.position.set(c[0], c[1] + 0.14, c[2]); g.add(cap);
      }
    });
    g.position.set(x, 0, z);
    return g;
  }

  function rebuildSeasonProps(scene, sKey) {
    if (seasonGroup) scene.remove(seasonGroup);
    seasonGroup = new THREE.Group();

    const treeSpots = [[-44, -4], [-44, 10], [-44, 22], [18, -4], [21, 8], [-32, -22], [5, -22]];
    const leafColors = { winter: 0x1e3a2f, spring: 0x4ade80, summer: 0x15803d, autumn: 0xea580c };
    treeSpots.forEach((pt, idx) => {
      let col = leafColors[sKey];
      if (sKey === 'autumn') col = idx % 3 === 0 ? 0xdc2626 : (idx % 3 === 1 ? 0xf59e0b : 0xea580c);
      seasonGroup.add(buildTree(pt[0], pt[1], col, sKey === 'winter'));
    });

    if (sKey === 'winter') {
      // Сугробы вдоль площади и дорог
      const snowMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.7 });
      const mudSnowMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.9 });
      [[-39, 17, 7, 2.8], [-39, 6, 6.5, 2.5], [16, 23, 8, 2.6], [-20, 24.5, 11, 2.2], [-6, 24.5, 10, 2.2]].forEach(d => {
        const drift = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 8), snowMat);
        drift.scale.set(d[2] * 0.5, 0.55, d[3] * 0.5);
        drift.position.set(d[0], 0.12, d[1]);
        seasonGroup.add(drift);
      });
      // Снежно-грязевая каша у края проезжей части
      const slush = new THREE.Mesh(new THREE.BoxGeometry(260, 0.04, 1.4), mudSnowMat);
      slush.position.set(10, 0.02, 27.3);
      seasonGroup.add(slush);

      // Новогодняя ёлка с гирляндами на Привокзальной площади
      const treeX = -14, treeZ = 12;
      const pineMat = new THREE.MeshStandardMaterial({ color: 0x064e3b, roughness: 0.75 });
      for (let tier = 0; tier < 4; tier++) {
        const cone = new THREE.Mesh(new THREE.ConeGeometry(2.4 - tier * 0.45, 2.6, 14), pineMat);
        cone.position.set(treeX, 1.5 + tier * 1.45, treeZ); cone.castShadow = true;
        seasonGroup.add(cone);
      }
      const star = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.42, 0),
        new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0xdc2626, emissiveIntensity: 1.2 })
      );
      star.position.set(treeX, 7.3, treeZ);
      seasonGroup.add(star);

      const bulbColors = [0xef4444, 0xfacc15, 0x38bdf8, 0x4ade80];
      for (let b = 0; b < 28; b++) {
        const ang = b * 0.75;
        const h = 1.2 + (b / 28) * 5.2;
        const r = (1 - (h - 1.2) / 6.0) * 2.1;
        const bc = bulbColors[b % bulbColors.length];
        const bulb = new THREE.Mesh(
          new THREE.SphereGeometry(0.11, 8, 8),
          new THREE.MeshStandardMaterial({ color: bc, emissive: bc, emissiveIntensity: 1.3 })
        );
        bulb.position.set(treeX + Math.cos(ang) * r, h, treeZ + Math.sin(ang) * r);
        seasonGroup.add(bulb);
      }
    } else if (sKey === 'autumn') {
      // Опавшие жёлто-оранжевые листья на брусчатке
      const leafPalette = [0xf59e0b, 0xea580c, 0xdc2626, 0xeab308];
      for (let l = 0; l < 90; l++) {
        const lf = new THREE.Mesh(
          new THREE.PlaneGeometry(0.32, 0.24),
          new THREE.MeshStandardMaterial({ color: leafPalette[l % 4], side: THREE.DoubleSide })
        );
        lf.rotation.x = -Math.PI / 2;
        lf.rotation.z = Math.random() * Math.PI;
        lf.position.set(-48 + Math.random() * 68, 0.05, -6 + Math.random() * 30);
        seasonGroup.add(lf);
      }
    }
    scene.add(seasonGroup);
  }

  function init(world) {
    if (!world || !world.scene) return;
    createOverlays();
    initPrecipitation(world.scene);
    const cal = getCalendarInfo();
    state.seasonKey = cal.seasonKey;
    state.weather = pickWeatherForSeason(state.seasonKey);
    rebuildSeasonProps(world.scene, state.seasonKey);
    lastAppliedSeason = state.seasonKey;

    window.addEventListener('keydown', e => {
      if (VLState.chatOpen || VLState.isModalOpen) return;
      if (e.code === 'KeyI' && !e.repeat) {
        const isOpen = infoModal.style.display === 'block';
        infoModal.style.display = isOpen ? 'none' : 'block';
        if (!isOpen) {
          if (document.pointerLockElement && document.exitPointerLock) document.exitPointerLock();
          renderInfoModal();
        }
      }
    });
  }

  function updateSkyAndLighting(world, hourFloat) {
    const { scene, sunLight, hemiLight } = world;
    const isOvercast = /дождь|ливень|хмуро|метель|пасмурно|туман|снег/i.test(state.weather);

    // Плавный коэффициент дневного света от 0 (глубокая ночь) до 1 (яркий полдень)
    let dayFactor = 0;
    if (hourFloat >= 5 && hourFloat <= 9) dayFactor = (hourFloat - 5) / 4;
    else if (hourFloat > 9 && hourFloat < 18) dayFactor = 1;
    else if (hourFloat >= 18 && hourFloat <= 22) dayFactor = 1 - (hourFloat - 18) / 4;

    const isSunriseOrSunset = (hourFloat >= 5.5 && hourFloat <= 8.5) || (hourFloat >= 18.0 && hourFloat <= 21.0);
    const nightCol = new THREE.Color(0x060b19);
    const duskCol = new THREE.Color(0xf97316);
    const clearDayCol = new THREE.Color(0x7dd3fc);
    const cloudyDayCol = new THREE.Color(0x64748b);

    const skyCol = nightCol.clone().lerp(isOvercast ? cloudyDayCol : clearDayCol, dayFactor);
    if (isSunriseOrSunset && !isOvercast) skyCol.lerp(duskCol, 0.35);

    scene.background.copy(skyCol);
    if (scene.fog) {
      scene.fog.color.copy(skyCol);
      let targetFog = 0.0028;
      if (state.weather === 'Туман') targetFog = 0.032;
      else if (state.weather === 'Метель' || state.weather === 'Ливень') targetFog = 0.015;
      else if (state.weather.includes('Дождь') || state.weather === 'Снег') targetFog = 0.0085;
      scene.fog.density += (targetFog - scene.fog.density) * 0.05;
    }

    if (sunLight) {
      const sunAng = ((hourFloat - 6) / 12) * Math.PI;
      sunLight.position.set(Math.cos(sunAng) * 70, Math.max(12, Math.sin(sunAng) * 85), 55);
      sunLight.intensity = (isOvercast ? 0.35 : 1.35) * Math.max(0.08, dayFactor);
    }
    if (hemiLight) hemiLight.intensity = Math.max(0.22, 0.72 * dayFactor);
  }

  function updatePrecipitation(dt, playerPos) {
    if (!precipPoints || !precipGeo) return;
    const isSnow = state.weather === 'Снег' || state.weather === 'Метель';
    const isRain = state.weather.includes('Дождь') || state.weather === 'Ливень' || state.weather === 'Весенний дождь' || state.weather === 'Осенний дождь';

    if (!isSnow && !isRain) {
      precipPoints.visible = false;
      return;
    }
    precipPoints.visible = true;
    precipPoints.material.color.setHex(isSnow ? 0xffffff : 0xbae6fd);
    precipPoints.material.size = isSnow ? 0.25 : 0.16;
    precipPoints.material.opacity = state.weather === 'Ливень' ? 0.92 : 0.75;

    const fallSpeed = isSnow ? (state.weather === 'Метель' ? 6.5 : 3.2) : (state.weather === 'Ливень' ? 24.0 : 16.0);
    const windX = state.weather === 'Метель' ? 5.5 : (isRain ? 1.8 : 0.6);
    const arr = precipGeo.attributes.position.array;

    for (let i = 0; i < arr.length; i += 3) {
      const spd = precipVel[i / 3];
      arr[i] += windX * spd * dt;
      arr[i + 1] -= fallSpeed * spd * dt;
      if (arr[i + 1] < 0) {
        arr[i] = playerPos.x + (Math.random() - 0.5) * 85;
        arr[i + 1] = 26 + Math.random() * 6;
        arr[i + 2] = playerPos.z + (Math.random() - 0.5) * 85;
      }
    }
    precipGeo.attributes.position.needsUpdate = true;
  }

  function updateBodyThermal(dt, cal) {
    if (state.isInterior) {
      state.temp = 22;
      state.frostbite = Math.max(0, state.frostbite - dt * 6);
      state.overheat = Math.max(0, state.overheat - dt * 6);
    } else {
      let t = SEASONS[state.seasonKey].baseTemp;
      if (state.weather === 'Метель') t -= 7;
      if (state.weather === 'Мороз и солнце') t -= 4;
      if (state.weather === 'Жара') t += 7;
      if (state.weather.includes('Дождь') || state.weather === 'Ливень') t -= 3;
      if (cal.timeOfDay === 'Ночь') t -= 4;
      state.temp = Math.round(t);

      // Обморожение при температуре <= +5°C
      if (state.temp <= 5) {
        const cap = state.clothingType === 'warm' ? 10 : 100;
        if (state.frostbite < cap) state.frostbite = Math.min(cap, state.frostbite + dt * (state.clothingType === 'warm' ? 0.8 : 2.6));
        else state.frostbite = Math.max(cap, state.frostbite - dt * 2.0);
        state.overheat = Math.max(0, state.overheat - dt * 4);
      } else if (state.temp >= 24) {
        // Перегрев при температуре >= +24°C
        const cap = state.clothingType === 'light' ? 10 : 100;
        if (state.overheat < cap) state.overheat = Math.min(cap, state.overheat + dt * (state.clothingType === 'light' ? 0.8 : 2.6));
        else state.overheat = Math.max(cap, state.overheat - dt * 2.0);
        state.frostbite = Math.max(0, state.frostbite - dt * 4);
      } else {
        state.frostbite = Math.max(0, state.frostbite - dt * 3);
        state.overheat = Math.max(0, state.overheat - dt * 3);
      }
    }

    if ((state.frostbite >= 100 || state.overheat >= 100) && VLState.hp > 0) {
      VLState.hp = Math.max(0, VLState.hp - dt * 3.5);
    }
  }

  function updateVignette() {
    if (!vignetteEl) return;
    if (state.frostbite > 5) {
      const a = Math.min(0.85, (state.frostbite / 100) * 0.85);
      const spread = Math.round(35 + (state.frostbite / 100) * 110);
      vignetteEl.style.boxShadow = `inset 0 0 ${spread}px rgba(56, 189, 248, ${a})`;
    } else if (state.overheat > 5) {
      const a = Math.min(0.85, (state.overheat / 100) * 0.85);
      const spread = Math.round(35 + (state.overheat / 100) * 110);
      vignetteEl.style.boxShadow = `inset 0 0 ${spread}px rgba(239, 68, 68, ${a})`;
    } else {
      vignetteEl.style.boxShadow = 'none';
    }
  }

  function update(dt, world) {
    if (!world || !world.player) return;
    const cal = getCalendarInfo();
    state.seasonKey = cal.seasonKey;
    if (state.seasonKey !== lastAppliedSeason) {
      lastAppliedSeason = state.seasonKey;
      state.weather = pickWeatherForSeason(state.seasonKey);
      rebuildSeasonProps(world.scene, state.seasonKey);
    }

    state.weatherTimer += dt;
    if (state.weatherTimer >= 180) { // Смена погоды каждые 1.5 игровых часа
      state.weatherTimer = 0;
      state.weather = pickWeatherForSeason(state.seasonKey);
    }

    updateSkyAndLighting(world, cal.hourFloat);
    updatePrecipitation(dt, world.player.position);
    updateBodyThermal(dt, cal);
    updateVignette();
    if (infoModal && infoModal.style.display === 'block') renderInfoModal();
  }

  return {
    init,
    update,
    setInterior: (flag) => { state.isInterior = !!flag; },
    setClothing: (type) => { state.clothingType = type === 'light' ? 'light' : 'warm'; },
    setSeason: (sKey) => {
      if (!SEASONS[sKey]) return;
      const monthBySeason = { winter: 0, spring: 3, summer: 6, autumn: 9 };
      const d = new Date(Date.UTC(2026, monthBySeason[sKey], 15));
      VLState.dayIndex = Math.floor((d.getTime() - START_EPOCH) / 86400000);
    },
    setWeather: (wName) => { state.weather = wName; },
    getState: () => state
  };
})();
