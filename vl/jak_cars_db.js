window.VL_JAK_CARS = {
  models: [
    // Компакты и хэтчбеки
    { id: 'honda_fit', name: 'Honda Fit', cat: 'Компакты и хэтчбеки', body: 'hatch', price: 654000, color: '#38BDF8', accent: '#0F172A', grille: 'honda', hp: 110, drive: 'FWD' },
    { id: 'corolla_fielder', name: 'Toyota Corolla Fielder', cat: 'Компакты и хэтчбеки', body: 'wagon', price: 920000, color: '#F8FAFC', accent: '#334155', grille: 'toyota', hp: 109, drive: '4WD' },
    { id: 'corolla_axio', name: 'Toyota Corolla Axio', cat: 'Компакты и хэтчбеки', body: 'sedan', price: 890000, color: '#CBD5E1', accent: '#1E293B', grille: 'toyota', hp: 109, drive: 'FWD' },

    // Универсалы и минивэны
    { id: 'honda_stepwgn', name: 'Honda Stepwgn', cat: 'Универсалы и минивэны', body: 'van', price: 1680000, color: '#1E293B', accent: '#94A3B8', grille: 'honda', hp: 150, drive: '4WD' },
    { id: 'toyota_alphard', name: 'Toyota Alphard', cat: 'Универсалы и минивэны', body: 'van_lux', price: 4250000, color: '#090D16', accent: '#E2E8F0', grille: 'alphard', hp: 275, drive: '4WD' },
    { id: 'nissan_wingroad', name: 'Nissan Wingroad', cat: 'Универсалы и минивэны', body: 'wagon', price: 620000, color: '#94A3B8', accent: '#1E293B', grille: 'nissan', hp: 109, drive: 'FWD' },
    { id: 'nissan_ad', name: 'Nissan AD', cat: 'Универсалы и минивэны', body: 'wagon', price: 540000, color: '#FFFFFF', accent: '#475569', grille: 'nissan', hp: 109, drive: 'FWD' },
    { id: 'toyota_probox', name: 'Toyota Probox', cat: 'Универсалы и минивэны', body: 'wagon_box', price: 780000, color: '#F1F5F9', accent: '#334155', grille: 'toyota', hp: 109, drive: '4WD' },

    // Кроссоверы и внедорожники
    { id: 'suzuki_jimny', name: 'Suzuki Jimny', cat: 'Кроссоверы и внедорожники', body: 'box_suv', price: 1590000, color: '#84CC16', accent: '#0F172A', grille: 'jeep', hp: 102, drive: '4WD' },
    { id: 'suzuki_escudo', name: 'Suzuki Escudo', cat: 'Кроссоверы и внедорожники', body: 'suv', price: 1450000, color: '#1D4ED8', accent: '#94A3B8', grille: 'nissan', hp: 140, drive: '4WD' },
    { id: 'toyota_lc300', name: 'Toyota Land Cruiser 300', cat: 'Кроссоверы и внедорожники', body: 'big_suv', price: 9850000, color: '#F8FAFC', accent: '#CBD5E1', grille: 'lc300', hp: 415, drive: '4WD' },
    { id: 'toyota_rav4', name: 'Toyota RAV4', cat: 'Кроссоверы и внедорожники', body: 'suv', price: 2650000, color: '#DC2626', accent: '#0F172A', grille: 'toyota', hp: 199, drive: '4WD' },
    { id: 'toyota_harrier', name: 'Toyota Harrier', cat: 'Кроссоверы и внедорожники', body: 'coupe_suv', price: 2980000, color: '#0F172A', accent: '#38BDF8', grille: 'toyota', hp: 171, drive: '4WD' },
    { id: 'honda_crv', name: 'Honda CR-V', cat: 'Кроссоверы и внедорожники', body: 'suv', price: 2490000, color: '#475569', accent: '#CBD5E1', grille: 'honda', hp: 193, drive: '4WD' },
    { id: 'honda_vezel', name: 'Honda Vezel', cat: 'Кроссоверы и внедорожники', body: 'coupe_suv', price: 1790000, color: '#F8FAFC', accent: '#1E293B', grille: 'honda', hp: 131, drive: '4WD' },
    // Китайские и новые/импортные позиции
    { id: 'chery_tiggo', name: 'Chery Tiggo 8 Pro Max', cat: 'Китайские и новые авто', body: 'suv', price: 2890000, color: '#0284C7', accent: '#E2E8F0', grille: 'diamond', hp: 197, drive: '4WD' },
    { id: 'geely_atlas', name: 'Geely Atlas Pro', cat: 'Китайские и новые авто', body: 'suv', price: 2740000, color: '#64748B', accent: '#F8FAFC', grille: 'diamond', hp: 177, drive: '4WD' },
    { id: 'haval_f7x', name: 'Haval F7x', cat: 'Китайские и новые авто', body: 'coupe_suv', price: 2590000, color: '#EA580C', accent: '#0F172A', grille: 'diamond', hp: 190, drive: '4WD' },
    { id: 'exeed_vx', name: 'EXEED VX', cat: 'Китайские и новые авто', body: 'big_suv', price: 4490000, color: '#1E293B', accent: '#F59E0B', grille: 'diamond', hp: 249, drive: '4WD' },
    { id: 'zeekr_007', name: 'Zeekr 007', cat: 'Китайские и новые авто', body: 'sport_sedan', price: 4650000, color: '#94A3B8', accent: '#38BDF8', grille: 'ev', hp: 646, drive: '4WD' },

    // BMW
    { id: 'bmw_3', name: 'BMW 3-Series', cat: 'BMW', body: 'sport_sedan', price: 3750000, color: '#1D4ED8', accent: '#0F172A', grille: 'bmw', hp: 258, drive: 'RWD' },
    { id: 'bmw_x5', name: 'BMW X5', cat: 'BMW', body: 'big_suv', price: 7900000, color: '#0F172A', accent: '#94A3B8', grille: 'bmw', hp: 340, drive: '4WD' },

    // Mercedes-Benz
    { id: 'mb_eclass', name: 'Mercedes-Benz E-Class', cat: 'Mercedes-Benz', body: 'lux_sedan', price: 4850000, color: '#E2E8F0', accent: '#0F172A', grille: 'mb', hp: 249, drive: '4WD' },
    { id: 'mb_g63', name: 'Mercedes-Benz G-Class AMG', cat: 'Mercedes-Benz', body: 'gclass', price: 18500000, color: '#090D16', accent: '#DC2626', grille: 'gclass', hp: 585, drive: '4WD' },

    // Porsche
    { id: 'porsche_cayenne', name: 'Porsche Cayenne', cat: 'Porsche', body: 'coupe_suv', price: 11200000, color: '#991B1B', accent: '#0F172A', grille: 'porsche', hp: 353, drive: '4WD' },
    { id: 'porsche_macan', name: 'Porsche Macan', cat: 'Porsche', body: 'coupe_suv', price: 6950000, color: '#F8FAFC', accent: '#1E293B', grille: 'porsche', hp: 265, drive: '4WD' },

    // Range Rover (Land Rover)
    { id: 'range_rover', name: 'Range Rover Autobiography', cat: 'Range Rover', body: 'rr_suv', price: 16400000, color: '#D6D3D1', accent: '#0F172A', grille: 'rr', hp: 530, drive: '4WD' },
    { id: 'range_rover_sport', name: 'Range Rover Sport', cat: 'Range Rover', body: 'rr_suv', price: 12300000, color: '#1E293B', accent: '#DC2626', grille: 'rr', hp: 400, drive: '4WD' },

    // Rolls-Royce
    { id: 'rr_cullinan', name: 'Rolls-Royce Cullinan', cat: 'Rolls-Royce', body: 'rolls_suv', price: 42000000, color: '#090D16', accent: '#FACC15', grille: 'rolls', hp: 571, drive: '4WD' },
    { id: 'rr_ghost', name: 'Rolls-Royce Ghost', cat: 'Rolls-Royce', body: 'rolls_sedan', price: 34500000, color: '#F8FAFC', accent: '#94A3B8', grille: 'rolls', hp: 571, drive: '4WD' },

    // Lamborghini
    { id: 'lambo_urus', name: 'Lamborghini Urus', cat: 'Lamborghini', body: 'urus', price: 29500000, color: '#FACC15', accent: '#0F172A', grille: 'lambo', hp: 650, drive: '4WD' },
    { id: 'lambo_huracan', name: 'Lamborghini Huracán', cat: 'Lamborghini', body: 'supercar', price: 26800000, color: '#22C55E', accent: '#0F172A', grille: 'lambo', hp: 640, drive: '4WD' }
  ],
  getById: function(id) {
    return this.models.find(m => m.id === id) || this.models[0];
  },

  drawDetailedCar: function(ctx, modelId, x, y, scale, dir, plateText) {
    const m = typeof modelId === 'object' ? modelId : this.getById(modelId);
    const s = scale || 1;
    const d = dir || 1;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s * d, s);

    // Глубокая контактная тень под днищем и арками
    ctx.fillStyle = 'rgba(2, 6, 23, 0.48)';
    ctx.beginPath(); ctx.ellipse(0, 25, 68, 7.5, 0, 0, Math.PI * 2); ctx.fill();

    // Базовый градиент кузова с металлическим отблеском
    const bg = ctx.createLinearGradient(0, -24, 0, 20);
    bg.addColorStop(0, m.color);
    bg.addColorStop(0.55, m.color);
    bg.addColorStop(1, '#0F172A');
    ctx.fillStyle = bg;

    // 1. Уникальная геометрия кузова 1-в-1 под класс реального автомобиля
    ctx.beginPath();
    if (m.body === 'gclass' || m.body === 'box_suv') {
      // Рубленый кузов Гелендвагена G63 / Suzuki Jimny с расширителями арок и запаской
      ctx.moveTo(-60, 18); ctx.lineTo(-60, -24); ctx.lineTo(22, -24);
      ctx.lineTo(34, -8); ctx.lineTo(62, -6); ctx.lineTo(62, 18);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#0F172A'; ctx.fillRect(-66, -16, 6, 22); // кофр запаски на 5-й двери
    } else if (m.body === 'van' || m.body === 'van_lux') {
      // Минивэн Toyota Alphard / Honda Stepwgn
      ctx.moveTo(-64, 18); ctx.lineTo(-62, -25); ctx.lineTo(32, -25);
      ctx.lineTo(56, -6); ctx.lineTo(64, 4); ctx.lineTo(64, 18);
      ctx.closePath(); ctx.fill();
    } else if (m.body === 'supercar') {
      // Низкий клиновидный суперкар Lamborghini Huracan с воздухозаборниками
      ctx.moveTo(-64, 16); ctx.lineTo(-58, -8); ctx.lineTo(-16, -15);
      ctx.lineTo(18, -14); ctx.lineTo(64, 4); ctx.lineTo(64, 17);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#0F172A'; ctx.fillRect(-62, -13, 14, 4); // антикрыло
    } else if (m.body === 'urus' || m.body === 'coupe_suv') {
      // Агрессивный купе-кроссовер Lamborghini Urus / Porsche Cayenne / BMW X6-стиль
      ctx.moveTo(-62, 18); ctx.lineTo(-60, -3); ctx.lineTo(-26, -21);
      ctx.lineTo(20, -21); ctx.lineTo(48, -6); ctx.lineTo(64, 3); ctx.lineTo(63, 18);
      ctx.closePath(); ctx.fill();
    } else if (m.body === 'big_suv' || m.body === 'rr_suv' || m.body === 'rolls_suv') {
      // Полноразмерный внедорожник Land Cruiser 300 / Range Rover / Cullinan
      ctx.moveTo(-63, 18); ctx.lineTo(-61, -22); ctx.lineTo(26, -22);
      ctx.lineTo(44, -7); ctx.lineTo(64, -4); ctx.lineTo(63, 18);
      ctx.closePath(); ctx.fill();
    } else if (m.body === 'hatch' || m.body === 'wagon' || m.body === 'wagon_box') {
      // Хэтчбек Honda Fit / универсал Fielder / Probox
      ctx.moveTo(-60, 18); ctx.lineTo(-56, -18); ctx.lineTo(20, -19);
      ctx.lineTo(44, -5); ctx.lineTo(62, 3); ctx.lineTo(61, 18);
      ctx.closePath(); ctx.fill();
    } else {
      // Седан BMW 3 / Mercedes E-Class / Rolls-Royce Ghost / Zeekr 007
      ctx.moveTo(-63, 18); ctx.lineTo(-61, 2); ctx.lineTo(-34, -4);
      ctx.lineTo(-16, -19); ctx.lineTo(22, -19); ctx.lineTo(44, -4);
      ctx.lineTo(64, 2); ctx.lineTo(63, 18);
      ctx.closePath(); ctx.fill();
    }
    ctx.strokeStyle = 'rgba(15, 23, 42, 0.7)'; ctx.lineWidth = 1.2; ctx.stroke();

    // 2. Остекление салона, стойки дверей и дверные ручки
    ctx.fillStyle = '#0F172A';
    const isTall = ['gclass', 'box_suv', 'van', 'van_lux', 'big_suv', 'rr_suv', 'rolls_suv'].includes(m.body);
    ctx.beginPath();
    if (isTall) {
      ctx.moveTo(-54, -5); ctx.lineTo(-52, -19); ctx.lineTo(22, -19); ctx.lineTo(38, -5);
    } else {
      ctx.moveTo(-36, -4); ctx.lineTo(-15, -16); ctx.lineTo(20, -16); ctx.lineTo(39, -4);
    }
    ctx.closePath(); ctx.fill();

    // Блик на стёклах и стойка B-pillar
    ctx.fillStyle = 'rgba(186, 230, 253, 0.25)';
    ctx.fillRect(-10, isTall ? -18 : -15, 16, 10);
    ctx.fillStyle = '#1E293B';
    ctx.fillRect(2, isTall ? -20 : -17, 3, 14);
    // Линии дверей и хромированные/чёрные ручки
    ctx.strokeStyle = 'rgba(15, 23, 42, 0.55)'; ctx.lineWidth = 1;
    ctx.strokeRect(-22, -4, 25, 18);
    ctx.strokeRect(3, -4, 26, 18);
    ctx.fillStyle = m.accent;
    ctx.fillRect(-18, 1, 6, 2);
    ctx.fillRect(7, 1, 6, 2);

    // 3. Передний и задний бамперы, фирменная оптика ДХО и решётка
    ctx.fillStyle = '#0F172A';
    ctx.fillRect(-64, 12, 12, 6);
    ctx.fillRect(52, 12, 13, 6);
    // Передняя светодиодная фара
    ctx.fillStyle = m.grille === 'ev' ? '#38BDF8' : '#E0F2FE';
    ctx.beginPath(); ctx.ellipse(58, 1, 6.5, 2.8, -0.15, 0, Math.PI * 2); ctx.fill();
    // Задний LED-фонарь
    ctx.fillStyle = '#EF4444';
    ctx.beginPath(); ctx.ellipse(-60, 1, 5, 2.8, 0.15, 0, Math.PI * 2); ctx.fill();

    // Выхлоп AMG / спорт сбоку для Гелендвагена
    if (m.grille === 'gclass') {
      ctx.fillStyle = '#CBD5E1'; ctx.fillRect(-14, 16, 12, 3);
    }

    // 4. Колёсные арки и многоспицевые литые диски с тормозными суппортами
    [-39, 39].forEach(wx => {
      ctx.fillStyle = '#020617';
      ctx.beginPath(); ctx.arc(wx, 18, 11.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#E2E8F0';
      ctx.beginPath(); ctx.arc(wx, 18, 7.2, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = m.accent === '#DC2626' ? '#DC2626' : '#38BDF8';
      ctx.fillRect(wx + 1, 14, 3.5, 4); // тормозной суппорт
      ctx.strokeStyle = '#334155'; ctx.lineWidth = 1.1;
      for (let a = 0; a < Math.PI; a += Math.PI / 5) {
        ctx.beginPath();
        ctx.moveTo(wx + Math.cos(a) * 6.8, 18 + Math.sin(a) * 6.8);
        ctx.lineTo(wx - Math.cos(a) * 6.8, 18 - Math.sin(a) * 6.8);
        ctx.stroke();
      }
    });

    // Госномер 125 RUS или табличка автосалона JAK
    if (plateText) {
      ctx.save();
      ctx.scale(d, 1);
      ctx.fillStyle = '#FFFFFF'; ctx.fillRect(-26, 27, 52, 10);
      ctx.strokeStyle = '#0F172A'; ctx.lineWidth = 1; ctx.strokeRect(-26, 27, 52, 10);
      ctx.fillStyle = '#0F172A'; ctx.font = 'bold 6.5px monospace'; ctx.textAlign = 'center';
      ctx.fillText(plateText, 0, 34.5);
      ctx.restore();
    }
    ctx.restore();
  },

  getCarSvgCard: function(modelId) {
    const m = this.getById(modelId);
    const isSuv = ['gclass', 'box_suv', 'van', 'van_lux', 'big_suv', 'rr_suv', 'rolls_suv', 'suv', 'coupe_suv', 'urus'].includes(m.body);
    const roofPath = isSuv ? 'M22 25 L30 11 L78 11 L90 25' : 'M28 25 L42 12 L74 12 L88 25';
    return `<svg viewBox="0 0 120 52" width="116" height="50">
      <ellipse cx="60" cy="45" rx="48" ry="4" fill="rgba(0,0,0,0.4)"/>
      <path d="M12 38 L14 26 L24 24 ${roofPath.replace('M', 'L')} L108 28 L108 39 Z" fill="${m.color}" stroke="#0F172A" stroke-width="1.5"/>
      <path d="${roofPath} Z" fill="#0F172A"/>
      <rect x="14" y="34" width="92" height="3" fill="${m.accent}" opacity="0.65"/>
      <circle cx="32" cy="40" r="8" fill="#090D16"/><circle cx="32" cy="40" r="4.5" fill="#E2E8F0"/>
      <circle cx="88" cy="40" r="8" fill="#090D16"/><circle cx="88" cy="40" r="4.5" fill="#E2E8F0"/>
      <ellipse cx="104" cy="29" rx="4" ry="2" fill="#E0F2FE"/>
      <ellipse cx="15" cy="29" rx="3.5" ry="2" fill="#EF4444"/>
    </svg>`;
  }
};
