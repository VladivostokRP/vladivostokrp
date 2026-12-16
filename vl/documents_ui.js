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
    book.classList.remove('closing');
    book.classList.remove('opening');
    void book.offsetWidth;
    book.classList.add('opening');
  },

  closeDocument: function() {
    if (!this.isOpen) return;
    const overlay = document.getElementById('vl-doc-overlay');
    const book = document.getElementById('vl-passport-book');
    if (!overlay || !book) return;
    book.classList.remove('opening');
    book.classList.add('closing');
    setTimeout(() => {
      overlay.style.display = 'none';
      book.classList.remove('closing');
      this.isOpen = false;
      this.currentDoc = null;
    }, 360);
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

      body.innerHTML = `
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
                  <svg viewBox="0 0 120 34" width="105" height="28">
                    <path d="M8 24 C18 6, 24 28, 32 14 C38 8, 42 26, 54 16 C64 10, 72 24, 88 15 C96 11, 106 18, 114 14" stroke="#1E3A8A" stroke-width="1.8" fill="none" stroke-linecap="round"/>
                  </svg>
                  <span>Личный код / Подпись</span>
                </div>
                <div class="pp-stamp">
                  <div class="pp-stamp-inner">МВД РОССИИ<br>250-001<br>ПРИМОРСКИЙ КРАЙ</div>
                </div>
              </div>
            </div>
            <div class="pp-series-vert">${ps.series} &nbsp; ${ps.number}</div>
          </div>
      `;
      body.innerHTML += `
          <div class="pp-fold"></div>
          <div class="pp-page pp-bottom">
            <div class="pp-watermark">РОССИЯ • РФ</div>
            <div class="pp-bottom-flex">
              <div class="pp-photo-box">
                <svg viewBox="0 0 90 115" width="88" height="112">
                  <rect width="90" height="115" fill="#E2E8F0"/>
                  <path d="M18 115 C18 86, 72 86, 72 115 Z" fill="#64748B"/>
                  <rect x="37" y="66" width="16" height="18" fill="#F3C6A5"/>
                  <ellipse cx="45" cy="48" rx="19" ry="23" fill="#F3C6A5"/>
                  <path d="M26 44 C26 24, 64 24, 64 44 C60 34, 30 34, 26 44 Z" fill="#292524"/>
                  <circle cx="38" cy="46" r="2.1" fill="#1E293B"/>
                  <circle cx="52" cy="46" r="2.1" fill="#1E293B"/>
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
      `;
    } else {
      const titles = {
        medcard: 'МЕДИЦИНСКАЯ КАРТА ГРАЖДАНИНА № 25-0481',
        license: 'ВОДИТЕЛЬСКОЕ УДОСТОВЕРЕНИЕ РФ (КАТЕГОРИЯ B)'
      };
      body.innerHTML = `
        <div class="doc-card-simple">
          <div class="doc-card-head">${titles[this.currentDoc] || 'ДОКУМЕНТ'}</div>
          <div class="doc-card-body">
            <p><b>Владелец:</b> ${VL_STATE.player.lastName} ${VL_STATE.player.firstName} ${VL_STATE.player.middleName}</p>
            <p><b>Дата рождения:</b> ${VL_STATE.player.birthDate}</p>
            <p><b>Регион выдачи:</b> Приморский край (125 / 250-001)</p>
            <p><b>Статус документа:</b> Действителен</p>
          </div>
        </div>
      `;
    }
  }
};
