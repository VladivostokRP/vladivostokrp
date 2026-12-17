window.VL_PLAZA_INTERIORS = {
  shopVisitors: [],

  getOfficeBusiness: function(officeId) {
    return (VL_STATE.businesses || []).find(b => Number(b.officeId) === Number(officeId)) || null;
  },

  drawWhiteModernDoor: function(ctx, x, y, w, h, label, isGoldDirector) {
    ctx.save();
    // Коробка современной белой двери
    ctx.fillStyle = '#E2E8F0';
    ctx.fillRect(x - 4, y - 4, w + 8, h + 4);
    // Полотно двери с филёнкой
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = '#CBD5E1';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(x + 6, y + 8, w - 12, h * 0.42);
    ctx.strokeRect(x + 6, y + h * 0.54, w - 12, h * 0.38);
    // Современная чёрная матовая ручка
    ctx.fillStyle = '#0F172A';
    ctx.beginPath(); ctx.roundRect(x + w - 14, y + h * 0.5, 9, 3, 1.5); ctx.fill();
    ctx.fillRect(x + w - 8, y + h * 0.48, 3, 8);

    if (isGoldDirector) {
      // Золотая табличка ДИРЕКТОР сбоку/сверху от двери
      ctx.fillStyle = '#FACC15';
      ctx.beginPath(); ctx.roundRect(x - 6, y - 24, w + 12, 18, 3); ctx.fill();
      ctx.strokeStyle = '#92400E'; ctx.lineWidth = 1.5;
      ctx.strokeRect(x - 6, y - 24, w + 12, 18);
      ctx.fillStyle = '#451A03'; ctx.font = '900 9px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText(label || 'ДИРЕКТОР', x + w * 0.5, y - 12);
    } else if (label) {
      ctx.fillStyle = '#0F172A';
      ctx.fillRect(x - 6, y - 22, w + 12, 16);
      ctx.fillStyle = '#FFFFFF'; ctx.font = 'bold 8.5px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText(label, x + w * 0.5, y - 11);
    }
    ctx.restore();
  },
  drawVladivostokWindow: function(ctx, x, y, w, h) {
    ctx.save();
    const sky = ctx.createLinearGradient(0, y, 0, y + h);
    sky.addColorStop(0, '#0284C7'); sky.addColorStop(0.6, '#7DD3FC'); sky.addColorStop(1, '#1E3A8A');
    ctx.fillStyle = sky; ctx.fillRect(x, y, w, h);
    // Небоскрёбы Владивостока
    const towers = [0.06, 0.16, 0.28, 0.68, 0.80, 0.90];
    towers.forEach((tr, i) => {
      const tw = 24 + (i % 3) * 8;
      const th = 55 + (i % 4) * 24;
      ctx.fillStyle = i % 2 === 0 ? '#1E293B' : '#334155';
      ctx.fillRect(x + w * tr, y + h - th - 26, tw, th);
      ctx.fillStyle = '#FEF08A';
      for (let wy = y + h - th - 20; wy < y + h - 32; wy += 9) {
        ctx.fillRect(x + w * tr + 4, wy, tw - 8, 3);
      }
    });
    // Бухта Золотой Рог и V-образные пилоны Золотого моста
    ctx.fillStyle = '#0369A1'; ctx.fillRect(x, y + h - 26, w, 26);
    ctx.strokeStyle = '#F8FAFC'; ctx.lineWidth = 3;
    [x + w * 0.36, x + w * 0.62].forEach(px => {
      ctx.beginPath();
      ctx.moveTo(px - 16, y + h - 18); ctx.lineTo(px, y + 18); ctx.lineTo(px + 16, y + h - 18);
      ctx.stroke();
    });
    ctx.strokeStyle = '#CBD5E1'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(x, y + h - 34); ctx.lineTo(x + w, y + h - 34); ctx.stroke();
    // Переплёт окон в пол
    ctx.strokeStyle = '#334155'; ctx.lineWidth = 3;
    ctx.strokeRect(x, y, w, h);
    for (let gx = x + w / 3; gx < x + w - 10; gx += w / 3) {
      ctx.beginPath(); ctx.moveTo(gx, y); ctx.lineTo(gx, y + h); ctx.stroke();
    }
    ctx.restore();
  },

  drawBusinessWoman: function(ctx, x, y) {
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = '#1E293B';
    ctx.beginPath(); ctx.roundRect(-12, -52, 24, 36, 5); ctx.fill();
    ctx.fillStyle = '#F8FAFC';
    ctx.beginPath(); ctx.moveTo(-4, -52); ctx.lineTo(4, -52); ctx.lineTo(0, -36); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#F3C6A5';
    ctx.beginPath(); ctx.arc(0, -63, 9.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#78350F';
    ctx.beginPath(); ctx.arc(0, -64, 10.5, Math.PI * 0.85, Math.PI * 2.15); ctx.fill();
    ctx.restore();
  },
  drawConsultant: function(ctx, x, y, vestColor) {
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = '#1E293B';
    ctx.fillRect(-7, -42, 6, 42); ctx.fillRect(1, -42, 6, 42);
    ctx.fillStyle = '#F8FAFC';
    ctx.beginPath(); ctx.roundRect(-11, -76, 22, 36, 5); ctx.fill();
    ctx.fillStyle = vestColor || '#FACC15';
    ctx.fillRect(-10, -75, 8, 33); ctx.fillRect(2, -75, 8, 33);
    ctx.fillStyle = '#F3C6A5';
    ctx.beginPath(); ctx.arc(0, -87, 9.5, 0, Math.PI * 2); ctx.fill();
    // Кепка консультанта
    ctx.fillStyle = vestColor || '#FACC15';
    ctx.beginPath(); ctx.arc(0, -90, 9.8, Math.PI, 0); ctx.fill();
    ctx.fillRect(0, -91, 14, 3);
    ctx.restore();
  },

  updateAndDrawVisitors: function(ctx, w, floorY, biz) {
    const canShop = biz && biz.isOpen && !biz.assemblyActive && (biz.catalog || []).some(s => s.qty > 0);
    if (!canShop) {
      this.shopVisitors = [];
      return;
    }
    if (this.shopVisitors.length < 4 && Math.random() < 0.015) {
      const coats = ['#2563EB', '#DC2626', '#7C3AED', '#0D9488', '#D97706'];
      this.shopVisitors.push({
        x: 112,
        dir: 1,
        speed: 0.7 + Math.random() * 0.4,
        coat: coats[Math.floor(Math.random() * coats.length)],
        pants: '#1E293B',
        hair: '#292524',
        timer: 300 + Math.floor(Math.random() * 280)
      });
    }
    this.shopVisitors.forEach(v => {
      v.timer--;
      if (v.timer <= 0) {
        v.dir = -1;
        v.x -= v.speed * 1.4;
      } else {
        v.x += v.speed * v.dir;
        if (v.x > w - 260) v.dir = -1;
        if (v.x < 135) v.dir = 1;
      }
      VL_SCENE.drawNpcPed(ctx, v, floorY + 12);
    });
    this.shopVisitors = this.shopVisitors.filter(v => v.x > 65);
  },
  drawPlazaHall: function(ctx, w, h) {
    const floorY = h * 0.74;
    // Тёплые светло-бежевые стены и глянцевый плиточный пол (ФОТО 5)
    ctx.fillStyle = '#F5F0E6';
    ctx.fillRect(0, 0, w, floorY);
    const flG = ctx.createLinearGradient(0, floorY, 0, h);
    flG.addColorStop(0, '#E2E8F0'); flG.addColorStop(1, '#CBD5E1');
    ctx.fillStyle = flG; ctx.fillRect(0, floorY, w, h - floorY);
    ctx.strokeStyle = 'rgba(148,163,184,0.35)'; ctx.lineWidth = 1;
    for (let fx = 0; fx < w; fx += 56) {
      ctx.beginPath(); ctx.moveTo(fx, floorY); ctx.lineTo(fx, h); ctx.stroke();
    }

    // Подвесной сетчатый потолок Армстронг со встроенными точечными светильниками
    ctx.fillStyle = '#E5E7EB'; ctx.fillRect(0, 0, w, 34);
    ctx.strokeStyle = '#9CA3AF';
    for (let cx = 20; cx < w; cx += 48) {
      ctx.strokeRect(cx, 4, 44, 26);
      if ((cx / 48) % 2 === 0) {
        ctx.fillStyle = '#FEF9C3'; ctx.beginPath(); ctx.arc(cx + 22, 17, 5, 0, Math.PI * 2); ctx.fill();
      }
    }

    // Тёплая LED-подсветка лентой
    ctx.fillStyle = '#FDE047'; ctx.fillRect(0, 35, w, 3);
    ctx.fillStyle = 'rgba(253,224,71,0.16)'; ctx.fillRect(0, 38, w, 24);

    // Стеклянная входная дверь слева
    VL_BANK_STREET.drawGlassDoor(ctx, 32, floorY - 112, 82, 112, 'ВЫХОД НА УЛИЦУ [E]', '#0284C7');

    // ТВ на стене, диванчики, кулер и растение (ФОТО 3)
    ctx.fillStyle = '#0F172A'; ctx.fillRect(142, floorY - 165, 86, 52);
    ctx.fillStyle = '#0284C7'; ctx.fillRect(146, floorY - 161, 78, 44);
    ctx.fillStyle = '#FFFFFF'; ctx.font = 'bold 8px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('PLAZMA BUSINESS', 185, floorY - 142);
    ctx.font = '7px sans-serif'; ctx.fillText('ОФИСЫ И МАГАЗИНЫ', 185, floorY - 130);
    VL_BANK_STREET.drawSofa(ctx, 142, floorY, 88, '#334155');
    VL_BANK_STREET.drawCooler(ctx, 248, floorY);
    VL_BANK_STREET.drawPlantPhoto3(ctx, 286, floorY, 0.9);
    // Центральная акцентная стена из белой кирпичной плитки с объёмной чёрной надписью PLAZMA (ФОТО 5)
    const rx = w * 0.5 - 115;
    ctx.fillStyle = '#FFFFFF'; ctx.fillRect(rx - 15, 42, 260, floorY - 42);
    ctx.strokeStyle = '#E2E8F0'; ctx.lineWidth = 1;
    for (let by = 48; by < floorY - 56; by += 12) {
      ctx.beginPath(); ctx.moveTo(rx - 15, by); ctx.lineTo(rx + 245, by); ctx.stroke();
    }
    ctx.fillStyle = '#0F172A'; ctx.font = '900 28px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('PLAZMA', rx + 115, floorY - 122);
    ctx.fillStyle = '#64748B'; ctx.font = 'bold 8px sans-serif';
    ctx.fillText('ТОРГОВО-ОФИСНЫЙ ЦЕНТР', rx + 115, floorY - 106);

    // Девушка в деловом женском костюме за стойкой
    this.drawBusinessWoman(ctx, rx + 115, floorY - 14);

    // Стойка ресепшн из светлого мрамора и дерева с тёплой LED-подсветкой (ФОТО 5)
    ctx.fillStyle = '#F8FAFC'; ctx.beginPath(); ctx.roundRect(rx, floorY - 56, 230, 56, 4); ctx.fill();
    ctx.fillStyle = '#D97706'; ctx.fillRect(rx + 18, floorY - 36, 194, 36);
    ctx.fillStyle = '#FEF08A'; ctx.fillRect(rx + 18, floorY - 38, 194, 3);
    ctx.fillStyle = '#0F172A'; ctx.font = 'bold 10px sans-serif';
    ctx.fillText('РЕГИСТРАТУРА • ОФИСЫ [E]', rx + 115, floorY - 43);
    VL_BANK_STREET.drawPlantPhoto4(ctx, rx - 28, floorY, 0.9);

    // Мотивирующий постер и 2 лифта справа
    ctx.fillStyle = '#FFFFFF'; ctx.fillRect(w - 285, floorY - 158, 54, 72);
    ctx.strokeStyle = '#0F172A'; ctx.lineWidth = 2; ctx.strokeRect(w - 285, floorY - 158, 54, 72);
    ctx.fillStyle = '#0F172A'; ctx.font = 'bold 7px sans-serif';
    ctx.fillText('УСПЕХ', w - 258, floorY - 134);
    ctx.fillText('НАЧИНАЕТСЯ', w - 258, floorY - 122);
    ctx.fillText('ЗДЕСЬ', w - 258, floorY - 110);

    [w - 210, w - 115].forEach((lx, idx) => {
      ctx.fillStyle = '#334155'; ctx.fillRect(lx, floorY - 118, 78, 118);
      ctx.fillStyle = '#94A3B8'; ctx.fillRect(lx + 6, floorY - 112, 32, 112);
      ctx.fillRect(lx + 40, floorY - 112, 32, 112);
      ctx.fillStyle = '#0F172A'; ctx.fillRect(lx + 24, floorY - 134, 30, 14);
      ctx.fillStyle = '#4ADE80'; ctx.font = 'bold 9px monospace';
      ctx.fillText(idx === 0 ? 'ЛИФТ 1' : 'ЛИФТ 2', lx + 39, floorY - 124);
    });
  },
  drawShopOffice: function(ctx, w, h, officeId) {
    const floorY = h * 0.74;
    const biz = this.getOfficeBusiness(officeId);
    const title = biz ? biz.name.toUpperCase() : `ТОРГОВЫЙ ОФИС №${officeId}`;

    ctx.fillStyle = '#F8FAFC'; ctx.fillRect(0, 0, w, floorY);
    ctx.fillStyle = '#E2E8F0'; ctx.fillRect(0, floorY, w, h - floorY);
    ctx.fillStyle = '#FEF08A'; ctx.fillRect(0, 28, w, 3);

    // Современная белая дверь выхода и табличка с названием бизнеса при входе
    this.drawWhiteModernDoor(ctx, 28, floorY - 110, 74, 110, 'ВЫХОД [E]', false);
    ctx.fillStyle = '#0F172A'; ctx.beginPath(); ctx.roundRect(118, 42, 230, 32, 6); ctx.fill();
    ctx.strokeStyle = '#FACC15'; ctx.lineWidth = 1.5; ctx.strokeRect(118, 42, 230, 32);
    ctx.fillStyle = '#FFFFFF'; ctx.font = 'bold 11px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText(title, 233, 62);

    // Окна на заднем плане
    [135, 315].forEach(wx => {
      ctx.fillStyle = '#BAE6FD'; ctx.fillRect(wx, 88, 120, 70);
      ctx.strokeStyle = '#64748B'; ctx.lineWidth = 2; ctx.strokeRect(wx, 88, 120, 70);
    });

    if (officeId <= 103) {
      // Офисы 101–103: полки и стеллажи, плотно заполненные товарами, и вывески
      for (let sx = 125; sx <= 375; sx += 125) {
        ctx.fillStyle = '#334155'; ctx.fillRect(sx, floorY - 135, 108, 135);
        ctx.fillStyle = '#0284C7'; ctx.fillRect(sx, floorY - 153, 108, 16);
        ctx.fillStyle = '#FFF'; ctx.font = 'bold 8px sans-serif';
        ctx.fillText(sx === 125 ? 'ПРОДУКТЫ' : (sx === 250 ? 'НАПИТКИ' : 'ТОВАРЫ'), sx + 54, floorY - 142);
        const cols = ['#EF4444', '#FACC15', '#22C55E', '#38BDF8', '#A855F7', '#F97316'];
        for (let r = 0; r < 4; r++) {
          ctx.fillStyle = '#94A3B8'; ctx.fillRect(sx + 6, floorY - 112 + r * 28, 96, 3);
          for (let c = 0; c < 5; c++) {
            ctx.fillStyle = cols[(r + c) % cols.length];
            ctx.fillRect(sx + 10 + c * 18, floorY - 127 + r * 28, 13, 15);
          }
        }
      }
    } else {
      // Офисы 104–105: стеллажи с футболками и штанами, вешалки с пуховиками и примерочные
      ctx.fillStyle = '#1E293B'; ctx.fillRect(122, floorY - 138, 104, 138);
      ctx.fillStyle = '#9333EA'; ctx.fillRect(122, floorY - 156, 104, 16);
      ctx.fillStyle = '#FFF'; ctx.font = 'bold 8px sans-serif'; ctx.fillText('ФУТБОЛКИ И ШТАНЫ', 174, floorY - 145);
      ['#F8FAFC', '#38BDF8', '#F43F5E', '#FACC15'].forEach((c, r) => {
        ctx.fillStyle = '#64748B'; ctx.fillRect(128, floorY - 114 + r * 28, 92, 3);
        ctx.fillStyle = c; ctx.fillRect(134, floorY - 126 + r * 28, 34, 12);
        ctx.fillStyle = '#0F172A'; ctx.fillRect(176, floorY - 126 + r * 28, 34, 12);
      });
      ctx.strokeStyle = '#475569'; ctx.lineWidth = 3;
      ctx.strokeRect(240, floorY - 112, 86, 112);
      ['#0F172A', '#DC2626', '#2563EB', '#D97706'].forEach((jc, idx) => {
        ctx.fillStyle = jc;
        ctx.beginPath(); ctx.roundRect(246 + idx * 19, floorY - 106, 16, 48, 4); ctx.fill();
      });
      [340, 396].forEach((px, idx) => {
        ctx.fillStyle = '#CBD5E1'; ctx.fillRect(px, floorY - 128, 48, 128);
        ctx.fillStyle = idx === 0 ? '#7C3AED' : '#0284C7';
        ctx.fillRect(px + 4, floorY - 122, 24, 120);
        ctx.fillStyle = '#0F172A'; ctx.font = 'bold 7px sans-serif';
        ctx.fillText('ПРИМЕРОЧНАЯ', px + 24, floorY - 133);
      });
    }

    // Касса с продавщицей и консультанты (если нет общего сбора)
    const cashX = w - 275;
    this.drawBusinessWoman(ctx, cashX + 52, floorY - 38);
    ctx.fillStyle = '#15803D'; ctx.beginPath(); ctx.roundRect(cashX, floorY - 54, 108, 54, 4); ctx.fill();
    ctx.fillStyle = '#0F172A'; ctx.fillRect(cashX + 18, floorY - 76, 30, 22);
    ctx.fillStyle = '#FFF'; ctx.font = 'bold 9px sans-serif'; ctx.fillText('КАССА [E]', cashX + 54, floorY - 26);

    if (!biz || !biz.assemblyActive) {
      this.drawConsultant(ctx, 215, floorY, '#FACC15');
      this.drawConsultant(ctx, cashX - 38, floorY, '#22C55E');
    }
    this.updateAndDrawVisitors(ctx, w, floorY, biz);

    // Современная белая дверь с чёрной ручкой и золотой табличкой ДИРЕКТОР (в каждом 101–105)
    this.drawWhiteModernDoor(ctx, w - 118, floorY - 112, 78, 112, 'ДИРЕКТОР', true);
  },

  drawDirectorCabinet: function(ctx, w, h, officeId) {
    const floorY = h * 0.74;
    const biz = this.getOfficeBusiness(officeId);
    ctx.fillStyle = '#F5F0E6'; ctx.fillRect(0, 0, w, floorY);
    ctx.fillStyle = '#FDE047'; ctx.fillRect(0, 28, w, 3);
    ctx.fillStyle = '#B45309'; ctx.fillRect(0, floorY, w, h - floorY);
    ctx.fillStyle = '#1E3A8A'; ctx.beginPath(); ctx.roundRect(w * 0.24, floorY + 12, w * 0.52, h - floorY - 24, 12); ctx.fill();

    this.drawWhiteModernDoor(ctx, 32, floorY - 112, 78, 112, 'В ЗАЛ [E]', false);

    // Шкаф, книжные стеллажи с полками цветов, диванчик и растение (ФОТО 3)
    ctx.fillStyle = '#78350F'; ctx.fillRect(138, floorY - 148, 68, 148);
    ctx.fillStyle = '#92400E'; ctx.fillRect(220, floorY - 136, 78, 136);
    for (let sy = 0; sy < 3; sy++) {
      ctx.fillStyle = '#FDE68A'; ctx.fillRect(226, floorY - 116 + sy * 38, 66, 4);
      ctx.fillStyle = '#2563EB'; ctx.fillRect(230, floorY - 132 + sy * 38, 10, 16);
      ctx.fillStyle = '#16A34A'; ctx.beginPath(); ctx.arc(276, floorY - 123 + sy * 38, 7, 0, Math.PI * 2); ctx.fill();
    }
    VL_BANK_STREET.drawSofa(ctx, 315, floorY, 84, '#475569');
    VL_BANK_STREET.drawPlantPhoto3(ctx, 415, floorY, 0.85);
    // Рабочий стол со встроенным шкафчиком, кресло директора, ПК и 2 стула перед столом
    const deskX = w * 0.54;
    ctx.fillStyle = '#0F172A'; ctx.beginPath(); ctx.roundRect(deskX + 36, floorY - 88, 44, 52, 8); ctx.fill();
    ctx.fillStyle = '#451A03'; ctx.beginPath(); ctx.roundRect(deskX, floorY - 48, 128, 48, 4); ctx.fill();
    ctx.fillStyle = '#78350F'; ctx.fillRect(deskX + 82, floorY - 42, 40, 40);
    ctx.fillStyle = '#0F172A'; ctx.fillRect(deskX + 26, floorY - 80, 42, 26);
    ctx.fillStyle = '#38BDF8'; ctx.fillRect(deskX + 29, floorY - 77, 36, 20);
    [deskX + 18, deskX + 74].forEach(cx => {
      ctx.fillStyle = '#1E293B'; ctx.fillRect(cx, floorY - 34, 26, 6);
      ctx.fillRect(cx + 4, floorY - 28, 3, 28); ctx.fillRect(cx + 19, floorY - 28, 3, 28);
    });

    if (biz && biz.assemblyActive && biz.assemblyPlace === 'cabinet') {
      this.drawConsultant(ctx, deskX + 26, floorY, '#FACC15');
      this.drawConsultant(ctx, deskX + 84, floorY, '#22C55E');
      this.drawBusinessWoman(ctx, deskX - 24, floorY);
    }

    // Личный сейф справа (индивидуальное хранилище на каждый офис + ПИН-код)
    const safeX = w - 115;
    ctx.fillStyle = '#1E293B'; ctx.beginPath(); ctx.roundRect(safeX, floorY - 76, 68, 76, 6); ctx.fill();
    ctx.strokeStyle = '#64748B'; ctx.lineWidth = 3; ctx.strokeRect(safeX + 5, floorY - 71, 58, 66);
    ctx.fillStyle = '#0F172A'; ctx.fillRect(safeX + 38, floorY - 54, 18, 22);
    ctx.fillStyle = '#4ADE80'; ctx.fillRect(safeX + 41, floorY - 50, 12, 6);
    ctx.fillStyle = '#94A3B8'; ctx.beginPath(); ctx.arc(safeX + 24, floorY - 38, 8, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#FFF'; ctx.font = 'bold 9px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('СЕЙФ [E]', safeX + 34, floorY - 82);
  },

  drawCompanyOffice200: function(ctx, w, h, officeId) {
    // Компактный квадратный офис 201–205 (бока серые по ТЗ)
    ctx.fillStyle = '#334155'; ctx.fillRect(0, 0, w, h);
    const roomW = Math.min(w - 80, 560);
    const rx = (w - roomW) * 0.5;
    const floorY = h * 0.74;
    ctx.fillStyle = '#F8FAFC'; ctx.fillRect(rx, 0, roomW, floorY);
    ctx.fillStyle = '#CBD5E1'; ctx.fillRect(rx, floorY, roomW, h - floorY);
    this.drawVladivostokWindow(ctx, rx + 130, 48, roomW - 220, floorY - 62);
    this.drawWhiteModernDoor(ctx, rx + 22, floorY - 110, 74, 110, `ОФИС ${officeId}`, false);
    ctx.fillStyle = '#FFFFFF'; ctx.fillRect(rx + roomW - 72, 68, 44, 54);
    ctx.fillStyle = '#DC2626'; ctx.fillRect(rx + roomW - 72, 68, 44, 14);
    ctx.fillStyle = '#0F172A'; ctx.font = 'bold 12px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText(String(VL_STATE.time.day), rx + roomW - 50, 106);
    VL_BANK_STREET.drawPlantPhoto4(ctx, rx + roomW - 48, floorY, 0.8);
    const dx = rx + roomW * 0.45;
    ctx.fillStyle = '#1E293B'; ctx.beginPath(); ctx.roundRect(dx + 38, floorY - 82, 38, 46, 6); ctx.fill();
    ctx.fillStyle = '#78350F'; ctx.fillRect(dx, floorY - 46, 116, 46);
    ctx.fillStyle = '#0F172A'; ctx.fillRect(dx + 34, floorY - 76, 38, 24);
    ctx.fillStyle = '#38BDF8'; ctx.fillRect(dx + 37, floorY - 73, 32, 18);
  },
  drawBriefingRoom300: function(ctx, w, h, officeId) {
    const floorY = h * 0.74;
    ctx.fillStyle = '#F8FAFC'; ctx.fillRect(0, 0, w, floorY);
    ctx.fillStyle = '#CBD5E1'; ctx.fillRect(0, floorY, w, h - floorY);
    this.drawVladivostokWindow(ctx, 130, 44, w - 340, floorY - 58);
    this.drawWhiteModernDoor(ctx, 28, floorY - 112, 78, 112, `ЗАЛ ${officeId}`, false);

    // Доска с графиками и диаграммами
    const bx = w - 185;
    ctx.fillStyle = '#FFFFFF'; ctx.fillRect(bx, 62, 148, 92);
    ctx.strokeStyle = '#334155'; ctx.lineWidth = 3; ctx.strokeRect(bx, 62, 148, 92);
    ctx.strokeStyle = '#16A34A'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(bx + 14, 136); ctx.lineTo(bx + 48, 112); ctx.lineTo(bx + 84, 120); ctx.lineTo(bx + 132, 82); ctx.stroke();
    ctx.fillStyle = '#2563EB'; ctx.fillRect(bx + 20, 76, 14, 24);
    ctx.fillStyle = '#F59E0B'; ctx.fillRect(bx + 40, 84, 14, 16);
    VL_BANK_STREET.drawPlantPhoto3(ctx, w - 55, floorY, 0.9);

    // Длинный стол совещаний, стулья вдоль сторон и главное кресло директора во главе
    const tx = w * 0.22;
    const tw = w * 0.54;
    const seatXs = [tx + 35, tx + 105, tx + 175, tx + 245];
    seatXs.forEach(sx => {
      ctx.fillStyle = '#1E293B'; ctx.beginPath(); ctx.roundRect(sx, floorY - 76, 30, 38, 5); ctx.fill();
    });

    const activeBiz = (VL_STATE.businesses || []).find(b => b.assemblyActive && b.assemblyPlace === 'briefing' && Number(b.briefingOfficeId) === Number(officeId));
    if (activeBiz) {
      this.drawConsultant(ctx, seatXs[0] + 15, floorY - 10, '#FACC15');
      this.drawConsultant(ctx, seatXs[1] + 15, floorY - 10, '#22C55E');
      this.drawBusinessWoman(ctx, seatXs[2] + 15, floorY - 10);
    }

    ctx.fillStyle = '#451A03'; ctx.beginPath(); ctx.roundRect(tx, floorY - 46, tw, 46, 5); ctx.fill();
    ctx.fillStyle = '#0F172A'; ctx.beginPath(); ctx.roundRect(tx + tw + 6, floorY - 90, 44, 54, 8); ctx.fill();
    ctx.fillStyle = '#0F172A'; ctx.fillRect(tx + tw - 38, floorY - 74, 32, 22);
    ctx.fillStyle = '#38BDF8'; ctx.fillRect(tx + tw - 35, floorY - 71, 26, 16);
  },

  render: function(ctx, w, h) {
    const loc = VL_STATE.location;
    if (loc === 'plaza_hall') this.drawPlazaHall(ctx, w, h);
    else if (loc.startsWith('plaza_office_')) {
      const id = Number(loc.replace('plaza_office_', ''));
      if (id >= 101 && id <= 105) this.drawShopOffice(ctx, w, h, id);
      else if (id >= 201 && id <= 205) this.drawCompanyOffice200(ctx, w, h, id);
      else if (id >= 301 && id <= 302) this.drawBriefingRoom300(ctx, w, h, id);
    } else if (loc.startsWith('plaza_director_')) {
      const id = Number(loc.replace('plaza_director_', ''));
      this.drawDirectorCabinet(ctx, w, h, id);
    }
  }
};
