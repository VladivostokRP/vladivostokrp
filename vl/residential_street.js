window.VL_RESIDENTIAL = {
  routeMeta: {
    id: 'svetlanskaya_street',
    name: 'ул. Светланская (Жилой дом, ПВЗ)',
    price: 210,
    spawnX: 340,
    walkMins: 26,
    walkEnergy: 16,
    walkSatiety: 10,
    carParkingX: 740,
    roadLaneY: 118
  },

  drawCityBackdrop: function(ctx, w, h, topY, season, tod) {
    // Дальние сопки и жилые микрорайоны с такими же пятиэтажками на фоне
    ctx.fillStyle = season === 'winter' ? '#CBD5E1' : (season === 'autumn' ? '#9A3412' : '#1E3A5F');
    ctx.beginPath();
    ctx.moveTo(0, topY);
    ctx.lineTo(w * 0.25, topY - 68);
    ctx.lineTo(w * 0.58, topY - 42);
    ctx.lineTo(w * 0.88, topY - 76);
    ctx.lineTo(w, topY - 35);
    ctx.lineTo(w, topY);
    ctx.closePath();
    ctx.fill();

    const winCol = (tod === 'night' || tod === 'sunset') ? '#FEF08A' : '#334155';
    [45, 220, w - 310, w - 155].forEach((bx, idx) => {
      const bh = 86 + (idx % 2) * 18;
      const bw = 112;
      const by = topY - bh + 18;
      ctx.fillStyle = '#64748B';
      ctx.fillRect(bx, by, bw, bh);
      if (season === 'winter') {
        ctx.fillStyle = '#F8FAFC';
        ctx.fillRect(bx - 2, by - 5, bw + 4, 6);
      }
      ctx.fillStyle = winCol;
      for (let r = 0; r < 4; r++) {
        for (let c = 0; c < 5; c++) {
          ctx.fillRect(bx + 10 + c * 20, by + 10 + r * 16, 11, 9);
        }
      }
    });
  },
  drawSovietBuilding: function(ctx, w, groundY, season, tod) {
    const bx = 18;
    const bw = w - 36;
    const bh = 258;
    const bTop = groundY - bh;
    const winCol = (tod === 'night' || tod === 'sunset') ? '#FDE047' : '#1E293B';

    // Основной фасад панельной пятиэтажки СССР (ФОТО 1)
    ctx.fillStyle = '#9CA3AF';
    ctx.fillRect(bx, bTop, bw, bh);
    // Кирпичный цоколь снизу
    ctx.fillStyle = '#7C2D12';
    ctx.fillRect(bx, groundY - 22, bw, 22);

    // Сетка бетонных панелей
    const cols = Math.max(8, Math.floor(bw / 68));
    const cellW = bw / cols;
    const floorH = (bh - 58) / 4;
    ctx.strokeStyle = '#6B7280';
    ctx.lineWidth = 2;

    for (let fl = 0; fl < 4; fl++) {
      const fy = bTop + 14 + fl * floorH;
      for (let c = 0; c < cols; c++) {
        const fx = bx + c * cellW;
        ctx.strokeRect(fx + 2, fy + 2, cellW - 4, floorH - 4);
        // Окно в панели
        const wx = fx + cellW * 0.28;
        const wy = fy + 10;
        const ww = cellW * 0.44;
        const wh = floorH - 22;
        ctx.fillStyle = winCol;
        ctx.fillRect(wx, wy, ww, wh);
        ctx.strokeStyle = '#F8FAFC';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(wx, wy, ww, wh);
        ctx.beginPath(); ctx.moveTo(wx + ww * 0.5, wy); ctx.lineTo(wx + ww * 0.5, wy + wh); ctx.stroke();

        // Балконы на 2–5 этажах (как на ФОТО 1)
        if (c === 1 || c === 4 || c === cols - 2) {
          ctx.fillStyle = '#64748B';
          ctx.fillRect(wx - 6, wy + wh * 0.45, ww + 12, wh * 0.58);
          ctx.strokeStyle = '#CBD5E1';
          ctx.strokeRect(wx - 6, wy + wh * 0.45, ww + 12, wh * 0.58);
          if (c === 4 && fl % 2 === 0) {
            ctx.fillStyle = 'rgba(186,230,253,0.45)';
            ctx.fillRect(wx - 5, wy, ww + 10, wh * 0.45);
          }
        }
        ctx.strokeStyle = '#6B7280';
        ctx.lineWidth = 2;
      }
    }
    // Карниз крыши, вентиляционные шахты и телевизионные антенны (ФОТО 1)
    ctx.fillStyle = '#4B5563';
    ctx.fillRect(bx - 4, bTop - 6, bw + 8, 8);
    [bx + bw * 0.26, bx + bw * 0.68].forEach(vx => {
      ctx.fillStyle = '#6B7280';
      ctx.fillRect(vx, bTop - 22, 26, 16);
      ctx.strokeStyle = '#1E293B'; ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(vx + 13, bTop - 22); ctx.lineTo(vx + 13, bTop - 48);
      ctx.moveTo(vx + 2, bTop - 42); ctx.lineTo(vx + 24, bTop - 42);
      ctx.moveTo(vx + 5, bTop - 35); ctx.lineTo(vx + 21, bTop - 35);
      ctx.stroke();
    });

    // Снег на крыше зимой / опавшая листва осенью
    if (season === 'winter') {
      ctx.fillStyle = '#F8FAFC';
      ctx.beginPath(); ctx.roundRect(bx - 4, bTop - 11, bw + 8, 7, 3); ctx.fill();
    } else if (season === 'autumn') {
      for (let lx = bx + 12; lx < bx + bw - 20; lx += 28) {
        ctx.fillStyle = lx % 56 === 0 ? '#EA580C' : '#EAB308';
        ctx.beginPath(); ctx.ellipse(lx, bTop - 6, 8, 2.5, 0, 0, Math.PI * 2); ctx.fill();
      }
    }

    // 1. ПОДЪЕЗД №1 (металлическая подъездная дверь, козырёк и домофон)
    const entX = bx + bw * 0.28;
    ctx.fillStyle = '#334155';
    ctx.fillRect(entX - 10, groundY - 72, 68, 7);
    if (season === 'winter') {
      ctx.fillStyle = '#F8FAFC'; ctx.fillRect(entX - 10, groundY - 76, 68, 4);
    }
    ctx.fillStyle = '#451A03';
    ctx.fillRect(entX, groundY - 65, 48, 65);
    ctx.strokeStyle = '#94A3B8'; ctx.lineWidth = 2;
    ctx.strokeRect(entX, groundY - 65, 48, 65);
    // Домофон справа от двери подъезда
    ctx.fillStyle = '#1E293B'; ctx.fillRect(entX + 52, groundY - 46, 10, 16);
    ctx.fillStyle = '#4ADE80'; ctx.fillRect(entX + 55, groundY - 43, 4, 3);
    ctx.fillStyle = '#0F172A'; ctx.fillRect(entX - 16, groundY - 92, 80, 16);
    ctx.fillStyle = '#FFF'; ctx.font = 'bold 8.5px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('ПОДЪЕЗД №1 [E]', entX + 24, groundY - 81);

    // 2. ПВЗ WILDBERRIES 1-в-1 по ФОТО 2 (серая плитка, вывеска WILDBERRIES и стеклянная дверь)
    const wbX = bx + bw * 0.56;
    ctx.fillStyle = '#78716C';
    ctx.fillRect(wbX - 36, groundY - 88, 168, 88);
    ctx.strokeStyle = '#57534E'; ctx.lineWidth = 1;
    for (let gx = wbX - 36; gx <= wbX + 132; gx += 28) {
      ctx.beginPath(); ctx.moveTo(gx, groundY - 88); ctx.lineTo(gx, groundY); ctx.stroke();
    }
    // Фиолетово-розовая вывеска WILDBERRIES
    ctx.fillStyle = '#4C1D95';
    ctx.beginPath(); ctx.roundRect(wbX - 24, groundY - 110, 144, 24, 5); ctx.fill();
    ctx.fillStyle = '#F472B6'; ctx.font = '900 13px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('WILDBERRIES', wbX + 48, groundY - 93);
    // Табличка ПВЗ и современная стеклянная дверь
    ctx.fillStyle = '#831843'; ctx.fillRect(wbX - 26, groundY - 62, 24, 28);
    VL_BANK_STREET.drawGlassDoor(ctx, wbX + 8, groundY - 68, 56, 68, 'ПВЗ WB [E]', '#7E22CE');
  },
  drawStreet: function(ctx, w, h) {
    const season = VL_WORLD.getSeason();
    const tod = VL_WORLD.getTimeOfDay();
    VL_SCENE.drawSkyAndAtmosphere(ctx, w, h);

    const groundY = h * 0.56;
    const roadY = groundY + 42;
    const yardY = roadY + 58;

    this.drawCityBackdrop(ctx, w, h, groundY, season, tod);
    this.drawSovietBuilding(ctx, w, groundY, season, tod);

    // Тротуар вдоль дома с пешеходами
    VL_SCENE.drawBrickGround(ctx, w, groundY, 42, season);
    VL_SCENE.peds.filter(p => !p.indoor).forEach(p => VL_SCENE.drawNpcPed(ctx, p, groundY + 14));

    // Проезжая часть (редкие машины по ТЗ)
    ctx.fillStyle = season === 'winter' ? '#334155' : '#1E293B';
    ctx.fillRect(0, roadY, w, 58);
    ctx.strokeStyle = '#FACC15'; ctx.setLineDash([20, 16]); ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(0, roadY + 29); ctx.lineTo(w, roadY + 29); ctx.stroke();
    ctx.setLineDash([]);
    VL_SCENE.cars.slice(0, 1).forEach(c => VL_SCENE.drawCarDetailed(ctx, c, roadY - 10, tod));

    // ДВОР В САМОМ НИЗУ (сезонное оформление: зима, осень, весна, лето)
    ctx.fillStyle = season === 'winter' ? '#F1F5F9' : (season === 'autumn' ? '#713F12' : '#15803D');
    ctx.fillRect(0, yardY, w, h - yardY);

    // Деревья во дворе (зимой заснеженные, осенью жёлто-оранжевые, весной/летом зелёные)
    [95, w - 115].forEach((tx, idx) => {
      ctx.fillStyle = '#451A03'; ctx.fillRect(tx - 5, yardY - 26, 10, 38);
      ctx.fillStyle = season === 'winter' ? '#E2E8F0' : (season === 'autumn' ? (idx === 0 ? '#EA580C' : '#EAB308') : '#16A34A');
      ctx.beginPath(); ctx.arc(tx, yardY - 38, 26, 0, Math.PI * 2); ctx.fill();
    });

    if (season === 'winter') {
      // Зимой во дворе снеговики и сугробы
      [210, w - 240].forEach(sx => {
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath(); ctx.arc(sx, yardY + 34, 15, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(sx, yardY + 14, 11, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(sx, yardY - 1, 8, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#F97316';
        ctx.beginPath(); ctx.moveTo(sx, yardY - 1); ctx.lineTo(sx + 10, yardY + 1); ctx.lineTo(sx, yardY + 3); ctx.fill();
        ctx.fillStyle = '#DC2626'; ctx.fillRect(sx - 6, yardY - 14, 12, 7);
      });
    } else {
      // Детская горка во дворе (как на ФОТО 1) и опавшая листва осенью
      const gx = w * 0.5 - 40;
      ctx.fillStyle = '#F59E0B'; ctx.fillRect(gx, yardY + 4, 32, 34);
      ctx.fillStyle = '#0284C7';
      ctx.beginPath(); ctx.moveTo(gx, yardY + 4); ctx.lineTo(gx + 16, yardY - 12); ctx.lineTo(gx + 32, yardY + 4); ctx.fill();
      ctx.strokeStyle = '#DC2626'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(gx + 32, yardY + 14); ctx.lineTo(gx + 64, yardY + 38); ctx.stroke();
      if (season === 'autumn') {
        for (let lx = 60; lx < w - 60; lx += 34) {
          ctx.fillStyle = lx % 68 === 0 ? '#EA580C' : '#FACC15';
          ctx.beginPath(); ctx.ellipse(lx, yardY + 24 + (lx % 15), 6, 2.5, 0.3, 0, Math.PI * 2); ctx.fill();
        }
      }
    }
  },
  drawEntranceHall: function(ctx, w, h) {
    const floor = VL_STATE.entranceFloor || 1;
    const floorY = h * 0.74;

    // Белый верх и зелёная краска снизу (классический подъезд)
    ctx.fillStyle = '#F8FAFC';
    ctx.fillRect(0, 0, w, floorY * 0.56);
    ctx.fillStyle = '#15803D';
    ctx.fillRect(0, floorY * 0.56, w, floorY * 0.44);
    ctx.fillStyle = '#14532D';
    ctx.fillRect(0, floorY * 0.56 - 4, w, 4);

    // Бетонный плиточный пол площадки
    ctx.fillStyle = '#94A3B8';
    ctx.fillRect(0, floorY, w, h - floorY);

    // Табличка с номером этажа на стене
    ctx.fillStyle = '#0F172A';
    ctx.beginPath(); ctx.roundRect(w * 0.5 - 85, 34, 170, 34, 8); ctx.fill();
    ctx.fillStyle = '#FFFFFF'; ctx.font = '900 15px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText(`ПОДЪЕЗД №1 • ${floor} ЭТАЖ`, w * 0.5, 56);

    // Слева на 1 этаже — выход на улицу (а на 2–5 этажах — подъездное окно)
    if (floor === 1) {
      ctx.fillStyle = '#334155'; ctx.fillRect(28, floorY - 114, 78, 114);
      ctx.strokeStyle = '#94A3B8'; ctx.lineWidth = 2.5; ctx.strokeRect(28, floorY - 114, 78, 114);
      ctx.fillStyle = '#0F172A'; ctx.fillRect(22, floorY - 134, 90, 16);
      ctx.fillStyle = '#FFF'; ctx.font = 'bold 8.5px sans-serif';
      ctx.fillText('НА УЛИЦУ [E]', 67, floorY - 123);
      // Почтовые ящики рядом с входом
      ctx.fillStyle = '#2563EB'; ctx.fillRect(122, floorY - 126, 62, 68);
      ctx.strokeStyle = '#1E3A8A'; ctx.lineWidth = 1.5;
      for (let py = 0; py < 4; py++) ctx.strokeRect(126, floorY - 122 + py * 15, 54, 13);
    } else {
      ctx.fillStyle = '#BAE6FD'; ctx.fillRect(42, floorY - 155, 68, 92);
      ctx.strokeStyle = '#475569'; ctx.lineWidth = 3; ctx.strokeRect(42, floorY - 155, 68, 92);
    }

    // Две металлические квартирные двери на этаже (№ (floor*2 - 1) и № (floor*2))
    const apt1 = floor * 2 - 1;
    const apt2 = floor * 2;
    [
      { x: w * 0.34, num: apt1 },
      { x: w * 0.56, num: apt2 }
    ].forEach(d => {
      ctx.fillStyle = '#1E293B'; ctx.fillRect(d.x - 4, floorY - 116, 78, 116);
      ctx.fillStyle = '#475569'; ctx.fillRect(d.x, floorY - 112, 70, 112);
      ctx.strokeStyle = '#94A3B8'; ctx.lineWidth = 2; ctx.strokeRect(d.x + 6, floorY - 104, 58, 96);
      ctx.fillStyle = '#FACC15'; ctx.beginPath(); ctx.arc(d.x + 35, floorY - 76, 3, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#0F172A'; ctx.fillRect(d.x + 56, floorY - 56, 8, 14);
      ctx.fillStyle = '#0F172A'; ctx.fillRect(d.x - 6, floorY - 136, 82, 17);
      ctx.fillStyle = '#FFF'; ctx.font = 'bold 9px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText(`КВАРТИРА №${d.num} [E]`, d.x + 35, floorY - 124);
    });
    // Лестница с металлическими перилами справа (выбор этажа 1–5 + выход во двор на 1 этаже)
    const stX = w - 185;
    for (let s = 0; s < 6; s++) {
      ctx.fillStyle = '#64748B';
      ctx.fillRect(stX + s * 18, floorY - 14 - s * 14, 140 - s * 18, 14);
    }
    ctx.strokeStyle = '#0F172A'; ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(stX, floorY - 46); ctx.lineTo(stX + 108, floorY - 130);
    ctx.stroke();
    for (let b = 0; b <= 5; b++) {
      ctx.beginPath();
      ctx.moveTo(stX + b * 20, floorY - 12 - b * 14);
      ctx.lineTo(stX + b * 20, floorY - 46 - b * 16);
      ctx.stroke();
    }
    ctx.fillStyle = '#15803D'; ctx.fillRect(stX - 6, floorY - 154, 148, 18);
    ctx.fillStyle = '#FFF'; ctx.font = 'bold 9px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('ЛЕСТНИЦА / ЭТАЖИ [E]', stX + 68, floorY - 142);
  },

  drawPvzInterior: function(ctx, w, h) {
    const floorY = h * 0.74;
    // Фирменный интерьер ПВЗ Wildberries: светло-фиолетовые и белые стены
    const bg = ctx.createLinearGradient(0, 0, 0, floorY);
    bg.addColorStop(0, '#4C1D95');
    bg.addColorStop(0.22, '#F3E8FF');
    bg.addColorStop(1, '#FFFFFF');
    ctx.fillStyle = bg; ctx.fillRect(0, 0, w, floorY);
    ctx.fillStyle = '#E2E8F0'; ctx.fillRect(0, floorY, w, h - floorY);

    // Слева современная стеклянная дверь выхода на ул. Светланскую
    VL_BANK_STREET.drawGlassDoor(ctx, 28, floorY - 112, 82, 112, 'ВЫХОД НА УЛИЦУ [E]', '#7E22CE');

    // Фирменные плакаты WILDBERRIES по всей стене
    [140, 245, w - 345].forEach((px, i) => {
      ctx.fillStyle = i === 1 ? '#6B21A8' : '#A21CAF';
      ctx.beginPath(); ctx.roundRect(px, floorY - 175, 78, 96, 8); ctx.fill();
      ctx.strokeStyle = '#F472B6'; ctx.lineWidth = 2; ctx.strokeRect(px, floorY - 175, 78, 96);
      ctx.fillStyle = '#FFFFFF'; ctx.font = '900 10px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('WB', px + 39, floorY - 142);
      ctx.font = 'bold 7.5px sans-serif';
      ctx.fillText(i === 0 ? 'БЫСТРАЯ' : (i === 1 ? 'ПРИМЕРКА' : 'ВЫДАЧА'), px + 39, floorY - 122);
      ctx.fillText(i === 0 ? 'ДОСТАВКА' : (i === 1 ? 'БЕСПЛАТНО' : 'ЗАКАЗОВ'), px + 39, floorY - 110);
    });
    // По центру: шторка со складом коробок позади, сотрудник ПВЗ и стойка выдачи заказов
    const cx = w * 0.5 - 95;
    ctx.fillStyle = '#3B0764'; ctx.fillRect(cx + 28, floorY - 148, 134, 148);
    // Фиолетовая шторка склада
    for (let fold = 0; fold < 7; fold++) {
      ctx.fillStyle = fold % 2 === 0 ? '#7E22CE' : '#6B21A8';
      ctx.fillRect(cx + 30 + fold * 19, floorY - 146, 18, 92);
    }
    ctx.fillStyle = '#FACC15'; ctx.font = 'bold 8px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('СКЛАД ЗАКАЗОВ WB', cx + 95, floorY - 154);

    // Сотрудник ПВЗ за стойкой
    VL_PLAZA_INTERIORS.drawBusinessWoman(ctx, cx + 95, floorY - 12);

    // Стойка выдачи заказов
    ctx.fillStyle = '#581C87'; ctx.beginPath(); ctx.roundRect(cx, floorY - 54, 190, 54, 5); ctx.fill();
    ctx.fillStyle = '#F472B6'; ctx.fillRect(cx, floorY - 56, 190, 4);
    ctx.fillStyle = '#FFFFFF'; ctx.font = 'bold 10px sans-serif';
    ctx.fillText('ВЫДАЧА ЗАКАЗОВ WILDBERRIES [E]', cx + 95, floorY - 26);

    // Справа: примерочные WB с пуфиками и шторками
    [w - 230, w - 135].forEach((bx, idx) => {
      ctx.fillStyle = '#F8FAFC'; ctx.fillRect(bx, floorY - 136, 78, 136);
      ctx.strokeStyle = '#7E22CE'; ctx.lineWidth = 2.5; ctx.strokeRect(bx, floorY - 136, 78, 136);
      ctx.fillStyle = '#7E22CE'; ctx.fillRect(bx + 6, floorY - 130, 42, 128);
      ctx.fillStyle = '#4C1D95'; ctx.font = 'bold 8px sans-serif';
      ctx.fillText(`ПРИМЕРОЧНАЯ ${idx + 1}`, bx + 39, floorY - 142);
    });
  },

  render: function(ctx, w, h) {
    VL_SCENE.updateTraffic(w);
    const loc = VL_STATE.location;
    if (loc === 'svetlanskaya_street') this.drawStreet(ctx, w, h);
    else if (loc === 'svetlanskaya_entrance') this.drawEntranceHall(ctx, w, h);
    else if (loc === 'svetlanskaya_pvz') this.drawPvzInterior(ctx, w, h);
  }
};

if (window.VL_TAXI && typeof VL_TAXI.registerDestination === 'function') {
  VL_TAXI.registerDestination(VL_RESIDENTIAL.routeMeta);
}
