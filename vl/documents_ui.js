window.VL_DOCS = {
  isOpen: false,
  currentDoc: null,

  openDocument: function(docType) {
    this.currentDoc = docType;
    this.isOpen = true;
    const overlay = document.getElementById('vl-doc-overlay');
    const book = document.getElementById('vl-passport-book');
    if (!overlay || !book) return;
    this.renderContent();
    overlay.style.display = 'flex';
    book.classList.remove('pp-state-open', 'pp-state-closing');
    book.classList.add('pp-state-closed');
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        book.classList.remove('pp-state-closed');
        book.classList.add('pp-state-open');
      });
    });
  },

  closeDocument: function() {
    if (!this.isOpen) return;
    const overlay = document.getElementById('vl-doc-overlay');
    const book = document.getElementById('vl-passport-book');
    if (!overlay || !book) return;
    book.classList.remove('pp-state-open');
    book.classList.add('pp-state-closing');
    setTimeout(() => {
      overlay.style.display = 'none';
      book.classList.remove('pp-state-closing');
      this.isOpen = false;
      this.currentDoc = null;
    }, 460);
  },
  renderContent: function() {
    const body = document.getElementById('vl-doc-content');
    if (!body) return;
    if (this.currentDoc === 'passport') {
      VL_WORLD.checkPassport20Years();
      const pl = VL_STATE.player;
      const ps = VL_STATE.passport;
      const sParts = ps.series.split(' ');
      const mrz1 = `PNRUSVISHNEVSKIY<<DENIS<GRIGOR9EVIQ<<<<<<<<<<<`;
      const mrz2 = `${sParts[0]}${sParts[1]}${ps.number}RUS0605318M3606055<<<<<<<<<<<<<<04`;

      const topPart = `
        <div class="pp-book-wrapper">
          <div class="pp-cover-leaf">
            <div class="pp-cover-text">РОССИЙСКАЯ<br>ФЕДЕРАЦИЯ</div>
            <svg viewBox="0 0 60 60" width="56" height="56">
              <circle cx="30" cy="30" r="22" stroke="#FBBF24" stroke-width="2" fill="none"/>
              <path d="M20 34 L30 16 L40 34 L30 29 Z" fill="#FBBF24"/>
            </svg>
            <div class="pp-cover-text">ПАСПОРТ</div>
          </div>
          <div class="pp-spread">
            <div class="pp-page pp-top">
              <div class="pp-watermark">РФ • РОССИЯ • ФМС</div>
              <div class="pp-header-title">РОССИЙСКАЯ ФЕДЕРАЦИЯ</div>
              <div class="pp-grid-top">
                <div class="pp-field-wide"><span>Паспорт выдан</span><b>${ps.issuedBy}</b></div>
                <div class="pp-field"><span>Дата выдачи</span><b>${ps.issueDate}</b></div>
                <div class="pp-field"><span>Код подразделения</span><b>${ps.code}</b></div>
                <div class="pp-sign-row">
                  <div class="pp-sign-box">
                    <svg viewBox="0 0 130 34" width="115" height="28">
                      <path d="M8 24 C18 6, 24 28, 32 14 C38 8, 42 26, 54 16 C64 10, 72 24, 88 15 C96 11, 106 18, 118 13" stroke="#0F172A" stroke-width="1.9" fill="none" stroke-linecap="round"/>
                    </svg>
                    <span>Личный код / Подпись</span>
                  </div>
                  <div class="pp-stamp">
                    <div class="pp-stamp-inner">МВД РОССИИ<br>250-001<br>ПРИМОРСКИЙ<br>КРАЙ</div>
                  </div>
                </div>
              </div>
              <div class="pp-series-vert">${ps.series} &nbsp; ${ps.number}</div>
            </div>
      `;
      const bottomPart = `
            <div class="pp-fold"></div>
            <div class="pp-page pp-bottom">
              <div class="pp-watermark">РОССИЯ • РФ</div>
              <div class="pp-bottom-flex">
                <div class="pp-photo-box">
                  <svg viewBox="0 0 90 115" width="90" height="115">
                    <rect width="90" height="115" fill="#E2E8F0"/>
                    <path d="M16 115 C16 84, 74 84, 74 115 Z" fill="#475569"/>
                    <rect x="37" y="66" width="16" height="18" fill="#F3C6A5"/>
                    <ellipse cx="45" cy="48" rx="19" ry="23" fill="#F3C6A5"/>
                    <path d="M26 44 C26 23, 64 23, 64 44 C60 33, 30 33, 26 44 Z" fill="#1C1917"/>
                    <circle cx="38" cy="46" r="2.1" fill="#0F172A"/>
                    <circle cx="52" cy="46" r="2.1" fill="#0F172A"/>
                    <path d="M34 41 L42 42 M48 42 L56 41" stroke="#451A03" stroke-width="1.5"/>
                    <path d="M45 47 L44 55 L47 56" stroke="#C99674" stroke-width="1.4" fill="none"/>
                    <path d="M40 62 Q45 64 50 62" stroke="#9A3412" stroke-width="1.4" fill="none"/>
                  </svg>
                  <div class="pp-photo-seal">УМВД 250-001</div>
                </div>
                <div class="pp-person-data">
                  <div class="pp-row"><span>Фамилия</span><b>${pl.lastName.toUpperCase()}</b></div>
                  <div class="pp-row"><span>Имя</span><b>${pl.firstName.toUpperCase()}</b></div>
                  <div class="pp-row"><span>Отчество</span><b>${pl.middleName.toUpperCase()}</b></div>
                  <div class="pp-row-2">
                    <div><span>Пол</span><b>${pl.gender}</b></div>
                    <div><span>Дата рождения</span><b>${pl.birthDate}</b></div>
                  </div>
                  <div class="pp-row"><span>Место рождения</span><b>${pl.birthPlace}</b></div>
                </div>
              </div>
              <div class="pp-mrz">${mrz1}<br>${mrz2}</div>
              <div class="pp-series-vert">${ps.series} &nbsp; ${ps.number}</div>
            </div>
          </div>
        </div>
      `;
      body.innerHTML = topPart + bottomPart;
       } else if (this.currentDoc === 'medcard') {
      const pl = VL_STATE.player;
      const hp = Math.round(VL_STATE.stats.hp);
      const statusText = hp >= 75 ? 'ЗДОРОВ (ГОДЕН БЕЗ ОГРАНИЧЕНИЙ)' : 'ТРЕБУЕТСЯ АМБУЛАТОРНОЕ НАБЛЮДЕНИЕ';
      body.innerHTML = `
        <div class="pp-book-wrapper">
          <div class="pp-spread" style="border-color:#0284C7;width:440px">
            <div class="pp-page" style="background:linear-gradient(180deg,#F0F9FF,#FFFFFF)">
              <div class="pp-header-title" style="color:#0369A1 !important">МИНИСТЕРСТВО ЗДРАВООХРАНЕНИЯ ПРИМОРСКОГО КРАЯ<br><span style="font-size:11px">КГБУЗ «КРАЕВАЯ КЛИНИЧЕСКАЯ БОЛЬНИЦА»</span></div>
              <div style="text-align:center;font-weight:900;font-size:13px;margin:6px 0;color:#0F172A">МЕДИЦИНСКАЯ КАРТА АМБУЛАТОРНОГО БОЛЬНОГО № 25-0481</div>
              <div class="pp-grid-top" style="margin-top:8px">
                <div class="pp-field-wide"><span>Фамилия, Имя, Отчество</span><b>${pl.lastName.toUpperCase()} ${pl.firstName.toUpperCase()} ${pl.middleName.toUpperCase()}</b></div>
                <div class="pp-field"><span>Дата рождения</span><b>${pl.birthDate}</b></div>
                <div class="pp-field"><span>Пол / Регион</span><b>${pl.gender} / 125 (Приморский край)</b></div>
                <div class="pp-field-wide"><span>Заключение медкомиссии и статус здоровья</span><b style="color:#15803D !important">${statusText} (HP: ${hp}%)</b></div>
                <div class="pp-sign-row">
                  <div class="pp-sign-box">
                    <svg viewBox="0 0 120 30" width="105" height="24"><path d="M10 20 Q28 5 42 20 T78 12 T112 18" stroke="#0369A1" stroke-width="1.8" fill="none"/></svg>
                    <span>Подпись зав. отделением</span>
                  </div>
                  <div class="pp-stamp" style="border-color:#0284C7;color:#0284C7 !important">
                    <div class="pp-stamp-inner" style="color:#0284C7 !important">ККБ ВЛАДИВОСТОК<br>МЕДКОМИССИЯ<br>ПРОЙДЕНА</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      `;
          } else if (this.currentDoc === 'sts') {
      const d = VL_STATE.documents[VL_UI.selectedDocIdx] || {};
      const pl = VL_STATE.player;
      body.innerHTML = `
        <div class="pp-book-wrapper">
          <div class="pp-spread" style="border-color:#BE185D;width:440px">
            <div class="pp-page" style="background:linear-gradient(180deg,#FCE7F3,#FDF2F8)">
              <div class="pp-header-title" style="color:#9D174D !important">СВИДЕТЕЛЬСТВО О РЕГИСТРАЦИИ ТС (СТС)</div>
              <div class="pp-grid-top">
                <div class="pp-field"><span>Регистрационный знак</span><b style="font-size:13px">${d.plate || 'НЕТ'}</b></div>
                <div class="pp-field"><span>Марка, модель ТС</span><b>${d.carName || 'Транспортное средство'}</b></div>
                <div class="pp-field-wide"><span>Собственник (Владелец)</span><b>${pl.lastName.toUpperCase()} ${pl.firstName.toUpperCase()} ${pl.middleName.toUpperCase()}</b></div>
                <div class="pp-field"><span>Регион / Подразделение</span><b>Приморский край (125) • ГИБДД УМВД</b></div>
                <div class="pp-field"><span>Дата регистрации</span><b>${d.regDate || VL_WORLD.formatDate()}</b></div>
              </div>
            </div>
          </div>
        </div>
      `;
    } else if (this.currentDoc === 'military') {
      const pl = VL_STATE.player;
      const d = VL_STATE.documents[VL_UI.selectedDocIdx] || {};
      body.innerHTML = `
        <div class="pp-book-wrapper">
          <div class="pp-spread" style="border-color:#7F1D1D;width:440px">
            <div class="pp-page" style="background:linear-gradient(180deg,#FEF2F2,#FFFFFF)">
              <div class="pp-header-title" style="color:#7F1D1D !important">МИНИСТЕРСТВО ОБОРОНЫ РОССИЙСКОЙ ФЕДЕРАЦИИ<br><span style="font-size:11px">ВОЕННЫЙ БИЛЕТ • СЕРИЯ ВБ № ${d.milNum || '482190'}</span></div>
              <div class="pp-grid-top">
                <div class="pp-field-wide"><span>Фамилия, Имя, Отчество</span><b>${pl.lastName.toUpperCase()} ${pl.firstName.toUpperCase()} ${pl.middleName.toUpperCase()}</b></div>
                <div class="pp-field"><span>Дата и место рождения</span><b>${pl.birthDate}, ${pl.birthPlace}</b></div>
                <div class="pp-field"><span>Категория годности</span><b style="color:#15803D !important">А — ГОДЕН К ВОЕННОЙ СЛУЖБЕ</b></div>
                <div class="pp-field-wide"><span>Военный комиссариат</span><b>ВК Г. ВЛАДИВОСТОКА ПРИМОРСКОГО КРАЯ</b></div>
              </div>
            </div>
          </div>
        </div>
      `;

    } else {
      body.innerHTML = `
        <div class="pp-book-wrapper">
          <div class="doc-card-simple">
            <div class="doc-card-head">ВОДИТЕЛЬСКОЕ УДОСТОВЕРЕНИЕ РФ (КАТЕГОРИЯ B)</div>
            <div class="doc-card-body">
              <p><b>Владелец:</b> ${VL_STATE.player.lastName} ${VL_STATE.player.firstName} ${VL_STATE.player.middleName}</p>
              <p><b>Дата рождения:</b> ${VL_STATE.player.birthDate}</p>
              <p><b>Регион выдачи:</b> Приморский край (250-001)</p>
              <p><b>Статус документа:</b> Действителен</p>
            </div>
          </div>
        </div>
      `;
    }
  }
};

