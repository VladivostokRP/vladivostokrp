// 3d/dps_traffic_3d.js — Пост ДПС, плавный разгон до 80 км/ч, 3 требования в мегафон, погоня и КПЗ (v4)
(function () {
  'use strict';

  const VLDpsSystem = {
    initialized: false,
    world: null,
    scene: null,
    car: null,
    officers: [],
    bullets: [],
    sparks: [],
    bannerEl: null,
    // POST_WATCH | DEMAND_STOP | CHASE | CPR_REVIVE | ESCORT_TO_CAR | DRIVE_TO_KPZ | ARREST_DIALOG
    state: 'POST_WATCH',
    violationReason: '',
    demandTimer: 0,
    escapeTimer: 0,
    phaseTimer: 0,
    warningCount: 0,      // 1, 2, 3 законных требования во время погони
    warningTimer: 0,
    weaponsFree: false,   // Огонь разрешён только после 3-го требования
    disobedienceFinePending: false,
    shootCooldown: 0,
    ramCooldown: 0,
    isHandcuffed: false,
    cuffedByName: '',
    activeOfficerIdx: 0,
    audioCtx: null,
    sirenOsc: null,
    sirenGain: null,
    postPos: new THREE.Vector3(-4, 0, 28.4),
    carState: {
      pos: new THREE.Vector3(-4, 0, 28.4),
      rotY: Math.PI / 2,
      speed: 0,
      maxSpeed: 17.8, // 17.8 * 4.5 = 80 км/ч
      accel: 4.5,     // Плавный разгон с места
      sirenOn: false,
      strobePhase: 0
    },
    init(worldRef) {
      if (this.initialized) return;
      this.world = worldRef || window.VLWorld;
      if (!this.world || !this.world.scene) return;
      this.scene = this.world.scene;
      this.initialized = true;

      this._createBottomGradientBanner();
      this._buildDpsCar();
      this._spawnOfficers();
      this._installCuffLocks();
      this._startLoop();
      VLHud.addChatMessage('[ДПС] Экипаж ДПС № 0125 на посту у Ж/Д Вокзала. Остановка производится только при нарушении ПДД.', '#60a5fa');
    },

    _speakMegaphone(text) {
      try {
        if (!('speechSynthesis' in window)) return;
        window.speechSynthesis.cancel();
        const utter = new SpeechSynthesisUtterance(text);
        utter.lang = 'ru-RU';
        utter.rate = 1.06;
        utter.pitch = 0.85; // Более низкий, строгий мужской тембр СГУ
        utter.volume = 0.95;
        const voices = window.speechSynthesis.getVoices();
        const ruMale = voices.find(v => v.lang.includes('ru') && /dmitry|pavel|maxim|yuri|male/i.test(v.name))
          || voices.find(v => v.lang.includes('ru'));
        if (ruMale) utter.voice = ruMale;
        window.speechSynthesis.speak(utter);
      } catch (e) {}
    },
    _createBottomGradientBanner() {
      if (document.getElementById('vl-dps-gradient-banner')) return;
      const el = document.createElement('div');
      el.id = 'vl-dps-gradient-banner';
      el.style.cssText = [
        'position:fixed;left:0;right:0;bottom:0;height:145px;pointer-events:none;z-index:45;',
        'display:none;flex-direction:column;align-items:center;justify-content:flex-end;padding-bottom:26px;',
        'background:linear-gradient(to top, rgba(185,28,28,0.88) 0%, rgba(220,38,38,0.45) 55%, rgba(220,38,38,0) 100%);',
        'text-align:center;transition:opacity 0.25s ease;'
      ].join('');
      el.innerHTML = [
        '<div id="vl-dps-banner-title" style="font-size:23px;font-weight:900;letter-spacing:0.6px;color:#ffffff;text-shadow:0 2px 10px rgba(0,0,0,0.9);"></div>',
        '<div id="vl-dps-banner-sub" style="font-size:13px;font-weight:700;color:#fecaca;margin-top:4px;text-shadow:0 1px 6px rgba(0,0,0,0.95);"></div>'
      ].join('');
      document.body.appendChild(el);
      this.bannerEl = el;
    },

    _showBanner(title, sub = '') {
      if (!this.bannerEl) return;
      document.getElementById('vl-dps-banner-title').textContent = title;
      document.getElementById('vl-dps-banner-sub').textContent = sub;
      this.bannerEl.style.display = 'flex';
    },

    _hideBanner() {
      if (this.bannerEl) this.bannerEl.style.display = 'none';
    },

    _installCuffLocks() {
      window.addEventListener('mousedown', (e) => {
        if (this.isHandcuffed && e.button === 0) { e.stopImmediatePropagation(); e.preventDefault(); }
      }, true);
      window.addEventListener('keydown', (e) => {
        if (!this.isHandcuffed) return;
        if (['Space', 'ControlLeft', 'ControlRight', 'KeyF', 'KeyW', 'KeyA', 'KeyS', 'KeyD'].includes(e.code)) {
          e.stopImmediatePropagation(); e.preventDefault();
        }
      }, true);
    },
    _createDpsSideTexture() {
      const c = document.createElement('canvas');
      c.width = 512; c.height = 256;
      const ctx = c.getContext('2d');
      ctx.fillStyle = '#f8fafc'; ctx.fillRect(0, 0, 512, 256);
      ctx.fillStyle = '#1d4ed8'; ctx.fillRect(0, 108, 512, 50);
      ctx.fillStyle = '#facc15'; ctx.fillRect(0, 103, 512, 5); ctx.fillRect(0, 158, 512, 5);
      ctx.fillStyle = '#ffffff'; ctx.font = '900 36px Arial, sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('ДПС', 256, 146);
      ctx.fillStyle = '#1e3a8a'; ctx.font = 'bold 15px Arial, sans-serif';
      ctx.fillText('УМВД РОССИИ ПО Г. ВЛАДИВОСТОКУ • 102', 256, 90);
      ctx.font = '900 21px Arial, sans-serif';
      ctx.fillText('БОРТ 0125 • 125 RUS', 256, 188);
      const tex = new THREE.CanvasTexture(c);
      tex.anisotropy = 8;
      return tex;
    },

    _buildDpsCar() {
      const group = new THREE.Group();
      const sideMat = new THREE.MeshStandardMaterial({ map: this._createDpsSideTexture(), roughness: 0.25, metalness: 0.35 });
      const whiteMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.25, metalness: 0.35 });
      const blueMat = new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.3, metalness: 0.3 });
      const darkMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.75, metalness: 0.2 });
      const glassMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.1, metalness: 0.85, transparent: true, opacity: 0.78 });

      const body = new THREE.Mesh(new THREE.BoxGeometry(2.04, 0.62, 4.65), [sideMat, sideMat, whiteMat, darkMat, whiteMat, whiteMat]);
      body.position.y = 0.62; body.castShadow = true; group.add(body);

      const hoodBlue = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.04, 1.32), blueMat);
      hoodBlue.position.set(0, 0.94, 1.52);
      const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.76, 0.56, 2.24), whiteMat);
      cabin.position.set(0, 1.18, -0.15);
      const windshield = new THREE.Mesh(new THREE.BoxGeometry(1.66, 0.46, 2.29), glassMat);
      windshield.position.set(0, 1.17, -0.15);
      group.add(hoodBlue, cabin, windshield);

      const fBumper = new THREE.Mesh(new THREE.BoxGeometry(2.08, 0.34, 0.28), darkMat);
      fBumper.position.set(0, 0.46, 2.34);
      const rBumper = fBumper.clone(); rBumper.position.z = -2.34;
      group.add(fBumper, rBumper);
      const barBase = new THREE.Mesh(new THREE.BoxGeometry(1.28, 0.08, 0.24), darkMat);
      barBase.position.set(0, 1.49, -0.1);
      const redBeaconMat = new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0xef4444, emissiveIntensity: 0.2 });
      const blueBeaconMat = new THREE.MeshStandardMaterial({ color: 0x3b82f6, emissive: 0x3b82f6, emissiveIntensity: 0.2 });
      const redBox = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.11, 0.22), redBeaconMat);
      redBox.position.set(-0.38, 1.56, -0.1);
      const blueBox = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.11, 0.22), blueBeaconMat);
      blueBox.position.set(0.38, 1.56, -0.1);
      const redLight = new THREE.PointLight(0xff2222, 0, 15); redLight.position.set(-0.4, 1.85, -0.1);
      const blueLight = new THREE.PointLight(0x2266ff, 0, 15); blueLight.position.set(0.4, 1.85, -0.1);
      group.add(barBase, redBox, blueBox, redLight, blueLight);

      const wheels = [];
      const tireGeo = new THREE.CylinderGeometry(0.36, 0.36, 0.26, 20); tireGeo.rotateZ(Math.PI / 2);
      const rimGeo = new THREE.CylinderGeometry(0.21, 0.21, 0.27, 12); rimGeo.rotateZ(Math.PI / 2);
      const rimMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.85, roughness: 0.22 });

      [[-0.96, 0.36, 1.42], [0.96, 0.36, 1.42], [-0.96, 0.36, -1.42], [0.96, 0.36, -1.42]].forEach(([wx, wy, wz]) => {
        const wg = new THREE.Group();
        wg.add(new THREE.Mesh(tireGeo, darkMat), new THREE.Mesh(rimGeo, rimMat));
        wg.position.set(wx, wy, wz); group.add(wg); wheels.push(wg);
      });

      group.position.copy(this.carState.pos);
      group.rotation.y = this.carState.rotY;
      this.scene.add(group);

      const collider = {
        minX: this.carState.pos.x - 2.35, maxX: this.carState.pos.x + 2.35,
        minZ: this.carState.pos.z - 1.15, maxZ: this.carState.pos.z + 1.15
      };
      this.world.colliders.push(collider);
      this.car = { group, wheels, redBeaconMat, blueBeaconMat, redLight, blueLight, collider };
    },
    _spawnOfficers() {
      const spots = [
        { name: 'Артем Соколов', rank: 'Лейтенант', pos: new THREE.Vector3(-0.6, 0, 29.8), rotY: 0, hasBaton: true },
        { name: 'Дмитрий Волков', rank: 'Старший лейтенант', pos: new THREE.Vector3(-4.2, 0, 26.8), rotY: 0.25, hasBaton: false }
      ];

      spots.forEach((sp, idx) => {
        const rig = VLPlayerRig.createCharacter();
        const mesh = rig.root;
        this._equipDpsUniform(mesh, sp.hasBaton);
        mesh.position.copy(sp.pos);
        mesh.rotation.y = sp.rotY;
        this.scene.add(mesh);

        this.officers.push({
          id: idx, name: sp.name, rank: sp.rank, rig, mesh, inCar: false,
          homePos: sp.pos.clone(), homeRotY: sp.rotY
        });
      });
    },

    _equipDpsUniform(mesh, hasBaton) {
      const uniformBlue = new THREE.MeshStandardMaterial({ color: 0x172554, roughness: 0.65 });
      const neonVest = new THREE.MeshStandardMaterial({ color: 0xa3e635, emissive: 0x4d7c0f, emissiveIntensity: 0.25, roughness: 0.35 });
      const vest = new THREE.Mesh(new THREE.BoxGeometry(0.43, 0.44, 0.27), neonVest); vest.position.set(0, 1.16, 0);
      const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.12, 0.085, 16), uniformBlue); crown.position.set(0, 1.77, 0);
      const band = new THREE.Mesh(new THREE.CylinderGeometry(0.124, 0.124, 0.038, 16), new THREE.MeshStandardMaterial({ color: 0xdc2626 })); band.position.set(0, 1.725, 0);
      const visor = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.014, 0.10), new THREE.MeshStandardMaterial({ color: 0x090d16, roughness: 0.2 })); visor.position.set(0, 1.705, 0.115);
      mesh.add(vest, crown, band, visor);

      if (hasBaton) {
        const baton = new THREE.Group();
        for (let i = 0; i < 6; i++) {
          const mat = new THREE.MeshStandardMaterial({ color: i % 2 === 0 ? 0xf8fafc : 0x0f172a });
          const seg = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.062, 10), mat);
          seg.position.y = i * 0.062; baton.add(seg);
        }
        baton.position.set(-0.27, 0.94, 0.18); baton.rotation.x = Math.PI / 3; mesh.add(baton);
      }
    },

    _checkViolations() {
      if (!VLState.inVehicle || !VLState.vehicle) return;
      const sc = VLState.vehicle;
      const pos = sc.mesh.group.position;
      if (pos.distanceTo(this.postPos) > 45) return;

      const absSpeed = Math.abs(sc.speed);
      if (absSpeed < 1.8) return;

      const speedKmh = absSpeed * 4.5;
      const dirX = Math.sin(sc.mesh.group.rotation.y);
      let reason = '';

      if (pos.z < 26.6 && pos.x < 26.8 && absSpeed > 2.4) {
        reason = 'Движение на транспорте по пешеходной Привокзальной площади';
      } else if (Math.abs(pos.z - 41.0) < 0.72 && absSpeed > 3.2) {
        reason = 'Пересечение двойной сплошной линии разметки';
      } else if (pos.z > 41.6 && dirX < -0.3 && absSpeed > 3.5) {
        reason = 'Выезд на полосу встречного движения';
      } else if (speedKmh > 62) {
        reason = `Превышение скорости (${Math.round(speedKmh)} км/ч при лимите 60 км/ч)`;
      } else if (!sc.lightsOn && absSpeed > 3.8) {
        reason = 'Езда без включённого ближнего света фар';
      }

      if (reason) this._demandStop(reason);
    },
    _demandStop(reason) {
      this.state = 'DEMAND_STOP';
      this.violationReason = reason;
      this.demandTimer = 5.0;
      this.disobedienceFinePending = false;
      this.carState.sirenOn = true;
      if (this.officers[0] && this.officers[0].rig) this.officers[0].rig.playAnim('wave_hand');

      const msg = `Водитель, прижмитесь к обочине и остановитесь! Нарушение: ${reason}.`;
      VLHud.addChatMessage(`[ДПС | Жест] ${msg}`, '#facc15');
      this._speakMegaphone('Водитель, прижмитесь к обочине и остановитесь!');
    },

    _beginChase() {
      if (this.state === 'CHASE') return;
      this.state = 'CHASE';
      this.carState.sirenOn = true;
      this.carState.speed = 0; // Стартуем плавно с 0 км/ч!
      this.escapeTimer = 20.0;
      this.warningCount = 0;
      this.warningTimer = 0.4; // Сразу даём 1-е требование через 0.4 сек
      this.weaponsFree = false;
      this.disobedienceFinePending = false;
      this._startSirenAudio();

      this.officers.forEach(off => {
        off.inCar = true;
        off.mesh.visible = false;
      });

      VLState.wanted = 5;
      this._showBanner('Вас преследуют!', 'Остановитесь по требованию ДПС или оторвитесь на 10 игровых минут');
      VLHud.addChatMessage('[ДПС | Рация] Экипаж 0125 начинает преследование! Выдано 5 звёзд розыска.', '#ef4444');
    },

    _issueNextMegaphoneWarning() {
      if (this.warningCount >= 3) return;
      this.warningCount += 1;
      this.warningTimer = 5.5; // Интервал между 1, 2 и 3 требованиями

      if (this.warningCount === 1) {
        VLHud.addChatMessage('[ДПС | СГУ 1/3] Законное требование №1! Водитель, прижмитесь к обочине и остановите транспортное средство!', '#facc15');
        this._speakMegaphone('Внимание! Законное требование номер один! Водитель, прижмитесь к обочине и остановитесь!');
      } else if (this.warningCount === 2) {
        VLHud.addChatMessage('[ДПС | СГУ 2/3] Законное требование №2! Повторяю, немедленно остановите транспортное средство!', '#fb923c');
        this._speakMegaphone('Законное требование номер два! Немедленно остановите транспортное средство!');
      } else if (this.warningCount === 3) {
        VLHud.addChatMessage('[ДПС | СГУ 3/3] Третье, последнее законное требование! Остановитесь или мы открываем огонь на поражение!', '#ef4444');
        this._speakMegaphone('Последнее, третье законное требование! Остановитесь, иначе открываем огонь!');
      }
    },
    _updateChase(dt) {
      const sc = this.world.getScooter();
      const targetPos = (VLState.inVehicle && sc) ? sc.mesh.group.position : this.world.player.position;
      const playerSpeed = (VLState.inVehicle && sc) ? Math.abs(sc.speed) : 0;

      const toTarget = new THREE.Vector3().subVectors(targetPos, this.carState.pos);
      toTarget.y = 0;
      const dist = toTarget.length();

      // Таймер 1, 2, 3 законного требования и разрешение на огонь только после 3-го
      if (this.warningCount < 3) {
        this.warningTimer -= dt;
        if (this.warningTimer <= 0 && dist < 50) {
          this._issueNextMegaphoneWarning();
        }
      } else if (!this.weaponsFree) {
        this.warningTimer -= dt;
        if (this.warningTimer <= 1.5) {
          this.weaponsFree = true;
          VLHud.addChatMessage('[ДПС | Рация] Водитель проигнорировал 3 законных требования! Разрешён огонь на поражение и задержание в КПЗ!', '#ef4444');
        }
      }

      // Проверка ухода от погони (10 игровых минут = 20 сек вне видимости)
      if (dist > 52) {
        this.escapeTimer -= dt;
        const gameMinsLeft = Math.max(1, Math.ceil(this.escapeTimer / 2));
        this._showBanner('Вас преследуют!', `Вы вне зоны видимости • До ухода от погони: ~${gameMinsLeft} мин.`);
        if (this.escapeTimer <= 0) {
          this._endChaseEscaped();
          return;
        }
      } else {
        this.escapeTimer = 20.0;
        const statusText = this.weaponsFree
          ? '3 требования проигнорированы — открыт огонь! При остановке — КПЗ!'
          : `Законных требований: ${this.warningCount} из 3 • Остановитесь сейчас (штраф + 15 000 ₽)`;
        this._showBanner('Вас преследуют!', statusText);
      }

      // Если игрок остановился во время погони рядом с патрулём
      if (playerSpeed < 0.45 && dist < 9.5) {
        if (!this.weaponsFree) {
          // Остановился на 1-м или 2-м требовании -> БЕЗ тюряги, идем на штраф ПДД + 15 000 ₽!
          this._stopChaseForFine();
        } else {
          // Проигнорировал 3 требования -> наручники и тюряга (КПЗ)
          this._startCuffSequence(false);
        }
        return;
      }

      // Плавный поворот и плавный разгон до 80 км/ч
      const desiredAngle = Math.atan2(toTarget.x, toTarget.z);
      let diff = desiredAngle - this.carState.rotY;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      const turnFactor = Math.min(1, Math.max(0.28, this.carState.speed / 10));
      this.carState.rotY += Math.sign(diff) * Math.min(Math.abs(diff), dt * 2.1 * turnFactor);

      const sharpTurn = Math.abs(diff) > 0.7;
      let targetSpeed = dist > 5.2 ? this.carState.maxSpeed : 11.5;
      if (sharpTurn) targetSpeed *= 0.65;

      if (this.carState.speed < targetSpeed) {
        this.carState.speed = Math.min(targetSpeed, this.carState.speed + this.carState.accel * dt);
      } else {
        this.carState.speed = Math.max(targetSpeed, this.carState.speed - 7.5 * dt);
      }

      const fwd = new THREE.Vector3(Math.sin(this.carState.rotY), 0, Math.cos(this.carState.rotY));
      const nx = Math.max(-125, Math.min(145, this.carState.pos.x + fwd.x * this.carState.speed * dt));
      const nz = Math.max(-18, Math.min(53, this.carState.pos.z + fwd.z * this.carState.speed * dt));
      this.carState.pos.set(nx, 0, nz);

      this.car.group.position.copy(this.carState.pos);
      this.car.group.rotation.y = this.carState.rotY;
      this.car.wheels.forEach(w => { w.rotation.x += this.carState.speed * dt * 2.6; });
      this.car.collider.minX = nx - 1.5; this.car.collider.maxX = nx + 1.5;
      this.car.collider.minZ = nz - 1.5; this.car.collider.maxZ = nz + 1.5;

      // Таран разрешён только после 2-го требования
      this.ramCooldown = Math.max(0, this.ramCooldown - dt);
      if (this.warningCount >= 2 && dist < 3.6 && this.ramCooldown <= 0) {
        this.ramCooldown = 1.6;
        const pushX = targetPos.x + fwd.x * 2.0;
        const pushZ = targetPos.z + fwd.z * 2.0;
        if (this.world.canMoveTo(pushX, pushZ)) targetPos.set(pushX, targetPos.y, pushZ);
        if (sc) sc.speed *= 0.45;
        this._spawnImpactSparks(targetPos);
        this._damagePlayer(10, '[ДПС] Патрульный автомобиль прижимает вас к обочине!');
      }

      // Стрельба ТОЛЬКО после 3-го законного требования (weaponsFree === true)
      this.shootCooldown = Math.max(0, this.shootCooldown - dt);
      if (this.weaponsFree && dist > 6 && dist < 36 && this.shootCooldown <= 0) {
        this.shootCooldown = 0.75;
        this._fireShot(targetPos);
      }
    },
    _stopChaseForFine() {
      this.carState.speed = 0;
      this._stopSirenAudio();
      this._hideBanner();
      VLState.wanted = 0;

      // Высаживаем инспектора рядом с остановившимся игроком для РП-диалога и штрафа + 15к
      const sc = this.world.getScooter();
      const pPos = (VLState.inVehicle && sc) ? sc.mesh.group.position : this.world.player.position;
      const off = this.officers[0];
      if (off) {
        off.inCar = false;
        off.mesh.visible = true;
        off.mesh.position.set(this.carState.pos.x + 1.3, 0, this.carState.pos.z - 0.8);
        off.mesh.lookAt(pPos.x, 0, pPos.z);
      }

      this.disobedienceFinePending = true;
      this.state = 'ARREST_DIALOG';
      VLHud.addChatMessage('[ДПС] Вы остановились до открытия огня! Инспектор подходит для оформления штрафа за ПДД и неподчинение (+15 000 ₽).', '#facc15');
    },
    _startCuffSequence(afterShootout) {
      this._stopSirenAudio();
      if (VLState.inVehicle && VLState.vehicle) {
        const scPos = VLState.vehicle.mesh.group.position;
        VLState.inVehicle = false;
        VLState.vehicle = null;
        this.world.player.position.set(scPos.x + 1.0, 0, scPos.z);
      }

      const off = this.officers[0];
      this.activeOfficerIdx = 0;
      off.inCar = false;
      off.mesh.visible = true;
      off.mesh.position.set(this.world.player.position.x + 0.85, 0, this.world.player.position.z + 0.4);
      off.mesh.lookAt(this.world.player.position);

      if (afterShootout) {
        this.state = 'CPR_REVIVE';
        this.phaseTimer = 4.2;
        this._showBanner('Вы тяжело ранены!', 'Сотрудники ДПС проводят сердечно-лёгочную реанимацию (СЛР)...');
        VLHud.addChatMessage(`/me ${off.name} опустился на колени возле раненого и приступил к непрямому массажу сердца (СЛР)`, '#c084fc');
        VLHud.addChatMessage('/do Дыхание и пульс задержанного восстановлены.', '#38bdf8');
      } else {
        this._applyHandcuffs(off);
      }
    },

    _applyHandcuffs(off) {
      this.isHandcuffed = true;
      this.cuffedByName = off.name;
      this.state = 'ESCORT_TO_CAR';
      this.phaseTimer = 3.2;

      VLHud.addChatMessage(`/me ${off.name} резким движением заломил руки задержанному за спину и защёлкнул стальные наручники`, '#c084fc');
      VLHud.addChatMessage('/do Наручники плотно зафиксированы на запястьях.', '#38bdf8');

      this._showBanner(
        'Ваши руки скованы наручниками',
        `На вас надел наручники - ${off.name}`
      );
    },

    _updateArrestStages(dt) {
      const off = this.officers[this.activeOfficerIdx];
      const player = this.world.player;

      if (this.state === 'CPR_REVIVE') {
        this.phaseTimer -= dt;
        off.rig.playAnim('crouch_idle');
        off.rig.update(dt, { isMoving: false, isSprinting: false, isCrouching: true });
        if (this.phaseTimer <= 0) {
          VLState.hp = 35;
          VLHud.addChatMessage(`[ДПС] ${off.rank} ${off.name}: Откачали! Теперь в наручники и в тюрягу!`, '#facc15');
          this._applyHandcuffs(off);
        }
      } else if (this.state === 'ESCORT_TO_CAR') {
        const doorTarget = new THREE.Vector3(this.carState.pos.x, 0, this.carState.pos.z - 1.4);
        const dir = new THREE.Vector3().subVectors(doorTarget, player.position);
        dir.y = 0;
        const dist = dir.length();

        if (dist > 0.6) {
          dir.normalize();
          player.position.addScaledVector(dir, 2.6 * dt);
          player.rotation.y = Math.atan2(dir.x, dir.z);
          off.mesh.position.set(player.position.x + 0.65, 0, player.position.z + 0.35);
          off.mesh.rotation.y = player.rotation.y;
          off.rig.update(dt, { isMoving: true, isSprinting: false, isCrouching: false });
        } else {
          this.state = 'DRIVE_TO_KPZ';
          this.phaseTimer = 4.5;
          this.carState.speed = 0; // Плавное трогание в КПЗ
          off.inCar = true;
          off.mesh.visible = false;
          VLHud.addChatMessage(`/me ${off.name} открыл заднюю дверь патрульного автомобиля и усадил задержанного внутрь`, '#c084fc');
        }
      } else if (this.state === 'DRIVE_TO_KPZ') {
        this.phaseTimer -= dt;
        this.carState.speed = Math.min(14.5, this.carState.speed + 4.0 * dt);
        const fwd = new THREE.Vector3(Math.sin(this.carState.rotY), 0, Math.cos(this.carState.rotY));
        this.carState.pos.addScaledVector(fwd, this.carState.speed * dt);
        this.car.group.position.copy(this.carState.pos);
        this.car.wheels.forEach(w => { w.rotation.x += this.carState.speed * dt * 2.5; });
        player.position.set(this.carState.pos.x, 0.35, this.carState.pos.z);
        player.rotation.y = this.carState.rotY;

        if (this.phaseTimer <= 0) this._finishKpzStub();
      }
    },
    _endChaseEscaped() {
      this.state = 'POST_WATCH';
      this.carState.sirenOn = false;
      this._stopSirenAudio();
      this._hideBanner();
      VLState.wanted = 0;
      this._resetPatrolToPost();
      VLHud.addChatMessage('[Розыск] Вы успешно оторвались от погони! Все звёзды розыска сняты.', '#4ade80');
    },

    _finishKpzStub() {
      this.isHandcuffed = false;
      this.cuffedByName = '';
      this.state = 'POST_WATCH';
      this.carState.sirenOn = false;
      this._stopSirenAudio();
      this._hideBanner();
      VLState.wanted = 0;
      VLState.hp = 100;
      this.world.player.position.set(-14, 0, 8);
      this._resetPatrolToPost();
      VLHud.addChatMessage('[КПЗ • Заглушка] Экипаж ДПС доставил вас в тюрягу и оформил арест. Звёзды и наручники сняты.', '#38bdf8');
    },

    _resetPatrolToPost() {
      this.carState.pos.copy(this.postPos);
      this.carState.rotY = Math.PI / 2;
      this.carState.speed = 0;
      this.car.group.position.copy(this.carState.pos);
      this.car.group.rotation.y = this.carState.rotY;
      this.car.redLight.intensity = 0;
      this.car.blueLight.intensity = 0;
      this.car.redBeaconMat.emissiveIntensity = 0.2;
      this.car.blueBeaconMat.emissiveIntensity = 0.2;
      this.car.collider.minX = this.postPos.x - 2.35; this.car.collider.maxX = this.postPos.x + 2.35;
      this.car.collider.minZ = this.postPos.z - 1.15; this.car.collider.maxZ = this.postPos.z + 1.15;

      this.officers.forEach(off => {
        off.inCar = false;
        off.mesh.visible = true;
        off.mesh.position.copy(off.homePos);
        off.mesh.rotation.y = off.homeRotY;
      });
    },
    _fireShot(targetPos) {
      const muzzle = this.carState.pos.clone().add(new THREE.Vector3(0, 1.25, 0));
      const dir = new THREE.Vector3().subVectors(targetPos, muzzle).normalize();
      dir.x += (Math.random() - 0.5) * 0.09;
      dir.z += (Math.random() - 0.5) * 0.09;
      dir.normalize();

      const tracer = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.05, 0.75), new THREE.MeshBasicMaterial({ color: 0xfef08a }));
      tracer.position.copy(muzzle);
      tracer.lookAt(muzzle.clone().add(dir));
      this.scene.add(tracer);
      this.bullets.push({ mesh: tracer, dir, life: 0.65 });

      if (Math.random() < 0.48) {
        this._damagePlayer(14, '[ДПС] По вам ведётся огонь на поражение!');
      }
    },

    _spawnImpactSparks(pos) {
      for (let i = 0; i < 8; i++) {
        const sp = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 0.08), new THREE.MeshBasicMaterial({ color: 0xfacc15 }));
        sp.position.set(pos.x, 0.5, pos.z);
        this.scene.add(sp);
        this.sparks.push({
          mesh: sp,
          vel: new THREE.Vector3((Math.random() - 0.5) * 8, 2 + Math.random() * 4, (Math.random() - 0.5) * 8),
          life: 0.4
        });
      }
    },

    _damagePlayer(amount, chatMsg) {
      VLState.hp = Math.max(0, (VLState.hp || 100) - amount);
      if (VLState.vehicle) VLState.vehicle.hp = Math.max(0, (VLState.vehicle.hp || 100) - amount);
      if (chatMsg) VLHud.addChatMessage(chatMsg, '#f87171');

      if (VLState.hp <= 0 && this.state === 'CHASE') {
        VLState.hp = 1;
        this._startCuffSequence(true);
      }
    },

    _startSirenAudio() {
      try {
        if (!this.audioCtx) this.audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        if (this.sirenOsc) return;
        this.sirenOsc = this.audioCtx.createOscillator();
        this.sirenGain = this.audioCtx.createGain();
        this.sirenOsc.type = 'sawtooth';
        this.sirenGain.gain.value = 0.025;
        this.sirenOsc.connect(this.sirenGain);
        this.sirenGain.connect(this.audioCtx.destination);
        this.sirenOsc.start();
      } catch (e) {}
    },

    _stopSirenAudio() {
      try {
        if (this.sirenOsc) { this.sirenOsc.stop(); this.sirenOsc.disconnect(); this.sirenOsc = null; }
      } catch (e) {}
    },

    _startLoop() {
      let last = performance.now();
      const tick = (now) => {
        requestAnimationFrame(tick);
        const dt = Math.min((now - last) / 1000, 0.05);
        last = now;

        if (this.carState.sirenOn && this.car) {
          this.carState.strobePhase += dt * 15;
          const isRed = Math.sin(this.carState.strobePhase) > 0;
          this.car.redLight.intensity = isRed ? 3.8 : 0;
          this.car.blueLight.intensity = !isRed ? 3.8 : 0;
          this.car.redBeaconMat.emissiveIntensity = isRed ? 2.6 : 0.2;
          this.car.blueBeaconMat.emissiveIntensity = !isRed ? 2.6 : 0.2;
          if (this.sirenOsc && this.audioCtx) {
            this.sirenOsc.frequency.setValueAtTime(690 + Math.sin(this.carState.strobePhase * 0.35) * 230, this.audioCtx.currentTime);
          }
        }

        for (let i = this.bullets.length - 1; i >= 0; i--) {
          const b = this.bullets[i]; b.life -= dt;
          b.mesh.position.addScaledVector(b.dir, 68 * dt);
          if (b.life <= 0) { this.scene.remove(b.mesh); this.bullets.splice(i, 1); }
        }
        for (let i = this.sparks.length - 1; i >= 0; i--) {
          const s = this.sparks[i]; s.life -= dt;
          s.mesh.position.addScaledVector(s.vel, dt);
          if (s.life <= 0) { this.scene.remove(s.mesh); this.sparks.splice(i, 1); }
        }

        this.officers.forEach(off => {
          if (!off.inCar && this.state === 'POST_WATCH' && off.rig) {
            off.rig.update(dt, { isMoving: false, isSprinting: false, isCrouching: false });
          }
        });

        if (this.state === 'POST_WATCH') {
          this._checkViolations();
        } else if (this.state === 'DEMAND_STOP') {
          const sc = this.world.getScooter();
          const pPos = (VLState.inVehicle && sc) ? sc.mesh.group.position : this.world.player.position;
          const speed = (VLState.inVehicle && sc) ? Math.abs(sc.speed) : 0;
          this.demandTimer -= dt;

          if (speed < 0.6 && pPos.distanceTo(this.postPos) < 22) {
            this.state = 'ARREST_DIALOG';
            VLHud.addChatMessage('[ДПС] Вы остановились по требованию. Инспектор подходит для проверки...', '#4ade80');
          } else if (this.demandTimer <= 0 || pPos.distanceTo(this.postPos) > 36) {
            this._beginChase();
          }
        } else if (this.state === 'CHASE') {
          this._updateChase(dt);
        } else if (['CPR_REVIVE', 'ESCORT_TO_CAR', 'DRIVE_TO_KPZ'].includes(this.state)) {
          this._updateArrestStages(dt);
        }
      };
      requestAnimationFrame(tick);
    }
  };

  window.VLDpsSystem = VLDpsSystem;
  if (window.VLWorld) VLDpsSystem.init(window.VLWorld);
})();
