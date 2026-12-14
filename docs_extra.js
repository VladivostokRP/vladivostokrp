(function() {
  function renderSTS(docId) {
    let carName = Game.carName || 'Toyota Mark II';
    let carPlate = Game.carPlate || 'А 777 АА | 125 RUS';
    let stsNum = '25 УЕ № 491820';

    if (docId && docId.startsWith('sts_') && Array.isArray(Game.cars)) {
      const targetId = docId.slice(4);
      const foundCar = Game.cars.find(c => String(c.id) === String(targetId));
      if (foundCar) {
        carName = foundCar.name || carName;
        carPlate = foundCar.plate || carPlate;
        const digits = String(foundCar.id).replace(/\D/g, '').slice(-6).padStart(6, '4');
        stsNum = '25 УЕ № ' + digits;
      }
    }

    Game.openModal(
      '<div style="background:linear-gradient(135deg,#ffe4e6,#fecdd3,#e0f2fe);color:#3b0764;width:460px;max-width:94vw;border-radius:12px;padding:16px;box-shadow:0 20px 50px rgba(0,0,0,0.85);border:2.5px solid #e11d48;font-family:sans-serif;">' +
        '<div style="text-align:center;font-weight:800;font-size:12px;color:#9f1239;border-bottom:1.5px solid #fb7185;padding-bottom:5px;margin-bottom:10px;">СВИДЕТЕЛЬСТВО О РЕГИСТРАЦИИ ТС (СТС) • ' + stsNum + '</div>' +
        '<div style="font-size:11px;line-height:1.6;">' +
          '<div>Регистрационный знак: <b style="background:#fff;padding:1px 6px;border:1px solid #0f172a;border-radius:3px;">' + carPlate + '</b></div>' +
          '<div>Марка, модель: <b>' + carName + '</b></div>' +
          '<div>Категория ТС: <b>B</b> &nbsp;|&nbsp; Год выпуска: <b>2002</b></div>' +
          '<div>Собственник: <b>БАРБАРИС ДЁСА ГРИГОРЬЕВИЧ</b></div>' +
          '<div>Выдано: <b>МОТОТРЭР ГИБДД УМВД РФ ПО Г. ВЛАДИВОСТОКУ</b></div>' +
        '</div>' +
        '<div style="margin-top:12px;text-align:right;"><button onclick="Game.openInventory()" style="background:#9f1239;color:#fff;border:none;padding:6px 14px;border-radius:6px;cursor:pointer;font-weight:600;">Закрыть</button></div>' +
      '</div>'
    );
  }

  function patchDocs() {
    if (Game._docsPatched) return;
    Game._docsPatched = true;
    const origRender = Game.renderDocument;
    Game.renderDocument = function(docId) {
      if (docId === 'medcard') {
        Game.openModal(
          '<div style="background:linear-gradient(135deg,#e0f2fe,#bae6fd);color:#0c4a6e;width:480px;max-width:94vw;border-radius:12px;padding:18px;box-shadow:0 20px 50px rgba(0,0,0,0.85);border:3px solid #0284c7;font-family:sans-serif;">' +
            '<div style="text-align:center;font-weight:800;font-size:13px;color:#0369a1;border-bottom:2px solid #0284c7;padding-bottom:6px;margin-bottom:12px;">МЕДИЦИНСКАЯ КАРТА АМБУЛАТОРНОГО БОЛЬНОГО • № 025/у</div>' +
            '<div style="font-size:12px;line-height:1.6;">' +
              '<div>Учреждение: <b>КГБУЗ «Владивостокская клиническая больница № 1»</b></div>' +
              '<div>ФИО: <b>Барбарис Дёса Григорьевич</b> &nbsp;|&nbsp; Дата рожд.: <b>31.05.2006</b></div>' +
              '<div>Группа крови: <b>II (A) Rh+</b> &nbsp;|&nbsp; Аллергии: <b>Не выявлено</b></div>' +
              '<div style="margin-top:8px;padding:8px;background:rgba(255,255,255,0.65);border-radius:6px;border:1px solid #7dd3fc;">' +
                '<b>Заключение медкомиссии:</b> Годен к управлению ТС категории «B» и работе на ж/д транспорте.' +
              '</div>' +
            '</div>' +
            '<div style="margin-top:12px;display:flex;justify-content:space-between;align-items:center;">' +
              '<div style="border:2px solid #1d4ed8;color:#1d4ed8;border-radius:50%;width:64px;height:64px;display:flex;align-items:center;justify-content:center;font-size:8px;font-weight:bold;text-align:center;transform:rotate(-12deg);">ДЛЯ СПРАВОК<br>ВКБ №1<br>ВЛАДИВОСТОК</div>' +
              '<button onclick="Game.openInventory()" style="background:#0284c7;color:#fff;border:none;padding:7px 16px;border-radius:6px;cursor:pointer;font-weight:600;">Закрыть</button>' +
            '</div>' +
          '</div>'
        );
      } else if (docId === 'vu') {
        Game.openModal(
          '<div style="background:linear-gradient(135deg,#fce7f3,#fbcfe8,#dbeafe);color:#1e1b4b;width:460px;max-width:94vw;border-radius:14px;padding:16px;box-shadow:0 20px 50px rgba(0,0,0,0.85);border:2.5px solid #db2777;font-family:sans-serif;">' +
            '<div style="display:flex;justify-content:space-between;font-weight:800;font-size:11px;color:#be185d;border-bottom:1.5px solid #f472b6;padding-bottom:5px;margin-bottom:10px;"><span>ВОДИТЕЛЬСКОЕ УДОСТОВЕРЕНИЕ</span><span>RUS</span></div>' +
            '<div style="display:flex;gap:12px;align-items:center;">' +
              '<div style="width:76px;height:96px;background:#e2e8f0;border:1.5px solid #be185d;border-radius:6px;display:flex;flex-direction:column;align-items:center;justify-content:center;flex-shrink:0;">' +
                '<div style="width:26px;height:26px;border-radius:50%;background:#f1c27d;"></div>' +
                '<div style="width:44px;height:32px;border-radius:8px 8px 0 0;background:#dc2626;margin-top:4px;"></div>' +
              '</div>' +
              '<div style="font-size:11px;line-height:1.5;flex:1;">' +
                '<div>1. <b>БАРБАРИС</b></div>' +
                '<div>2. <b>ДЁСА ГРИГОРЬЕВИЧ</b></div>' +
                '<div>3. <b>31.05.2006</b> • ПРИМОРСКИЙ КРАЙ</div>' +
                '<div>4a) <b>01.01.2025</b> &nbsp; 4b) <b>01.01.2035</b></div>' +
                '<div>4c) <b>ГИБДД 1250</b> &nbsp; 5) <b>25 19 840215</b></div>' +
                '<div style="margin-top:4px;"><span style="background:#be185d;color:#fff;padding:2px 8px;border-radius:4px;font-weight:bold;">Категория: B</span></div>' +
              '</div>' +
            '</div>' +
            '<div style="margin-top:12px;text-align:right;"><button onclick="Game.openInventory()" style="background:#be185d;color:#fff;border:none;padding:6px 14px;border-radius:6px;cursor:pointer;font-weight:600;">Закрыть</button></div>' +
          '</div>'
        );
      } else if (docId && (docId === 'sts' || docId.startsWith('sts_'))) {
        renderSTS(docId);
      } else if (origRender) {
        origRender(docId);
      }
    };
  }

  patchDocs();
  window.addEventListener('load', patchDocs);
})();
