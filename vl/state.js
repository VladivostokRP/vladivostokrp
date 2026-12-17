window.VL_STATE = {
  location: 'station_square',
    locationNames: {
    station_square: 'Привокзальная площадь',
    station_interior: 'ЖД Вокзал Владивосток',
    station_platform_1: 'Вокзал • Платформа 1',
    shop_247: 'Магазин 24/7',
    bank_plaza_street: 'ДВБанк и ТОЦ «PLAZMA»',
    dvbank_interior: 'Отделение ДВБанка',
    plaza_hall: 'ТОЦ «PLAZMA» • Регистратура',
    plaza_office_101: 'ТОЦ «PLAZMA» • Офис 101',
    plaza_office_102: 'ТОЦ «PLAZMA» • Офис 102',
    plaza_office_103: 'ТОЦ «PLAZMA» • Офис 103',
    plaza_office_104: 'ТОЦ «PLAZMA» • Офис 104',
    plaza_office_105: 'ТОЦ «PLAZMA» • Офис 105',
    plaza_office_201: 'ТОЦ «PLAZMA» • Офис 201',
    plaza_office_202: 'ТОЦ «PLAZMA» • Офис 202',
    plaza_office_203: 'ТОЦ «PLAZMA» • Офис 203',
    plaza_office_204: 'ТОЦ «PLAZMA» • Офис 204',
    plaza_office_205: 'ТОЦ «PLAZMA» • Офис 205',
    plaza_office_301: 'ТОЦ «PLAZMA» • Брифинг-зал 301',
    plaza_office_302: 'ТОЦ «PLAZMA» • Брифинг-зал 302'
  },
  isSitting: false,
  sittingChairType: null,
  sittingOfficeId: null,
  plazaOffices: {},
  businesses: [],

  isRzdEmployee: false,
  isHospitalEmployee: false,
  lastPrecinctCheckMin: -99999,
  cars: [],

  player: {
    lastName: 'Вишневский',
    firstName: 'Денис',
    middleName: 'Григорьевич',
    birthDate: '31.05.2006',
    birthPlace: 'ГОР. ВЛАДИВОСТОК',
    gender: 'МУЖ.',
    x: 420,
    y: 0,
    vy: 0,
    facing: 1,
    isCrouching: false,
    isRunning: false,
    isJumping: false,
    walkFrame: 0,
    activeAnim: null,
    isUnconscious: false
  },
  stats: {
    satiety: 85,
    hp: 100,
    energy: 95,
    tempEffect: 0 // 0..100: обморожение (зима/осень) или перегрев (весна/лето)
  },

  time: {
    year: 2026,
    month: 1,
    day: 1,
    hour: 11,
    minute: 0,
    totalGameMinutes: 0
  },

  weather: {
    type: 'clear', // clear, cloudy, snow, rain, fog
    temp: -9,
    daysUntilChange: 2
  },

  passport: {
    issuedBy: 'УМВД РОССИИ ПО ПРИМОРСКОМУ КРАЮ',
    code: '250-001',
    series: '05 20',
    number: String(Math.floor(100000 + Math.random() * 900000)),
    issueDate: '15.06.2020',
    replacedAt20: false,
    residence: '',
    maritalStatus: ''
  },
  equipped: {
    head: [{ uid: 'eq_1', id: 1, wear: 4 }],
    body: [{ uid: 'eq_2', id: 2, wear: 6 }],
    legs: [{ uid: 'eq_3', id: 3, wear: 5 }],
    shoes: [{ uid: 'eq_4', id: 4, wear: 8 }]
  },

  inventory: [],
  documents: [
    { uid: 'doc_passport', id: 5 }
  ],

  bank: {
    balance: 15000,
    cardNumber: '4276 2500 ' + Math.floor(1000 + Math.random() * 9000) + ' ' + Math.floor(1000 + Math.random() * 9000),
    holder: 'DENIS VISHNEVSKIY',
    history: [
      { title: 'Открытие счёта (стартовый баланс)', amount: 15000, date: '01.01.2026 11:00' }
    ],
    credits: []
  },
  phone: {
    currentTrack: 'Нет активного трека',
    contacts: [
      { id: 'c1', name: 'Такси Максим', number: '444', note: 'Круглосуточный заказ такси по Владивостоку' }
    ],
    callHistory: [],
    sms: [
      {
        id: 'sms_welcome',
        sender: 'ДВБанк',
        short: 'Карта *2500 активна. Баланс: 15 000 ₽',
        full: 'Добро пожаловать в Дальневосточный Банк! Ваша карта активирована. Текущий баланс: 15 000 ₽.',
        time: '01.01.2026 11:00',
        unread: false,
        pendingPayment: null
      }
    ],
    govNotifications: [
      {
        id: 'gov_1',
        title: 'Добро пожаловать на портал Госуслуги',
        text: 'Ваши паспортные данные подтверждены. После 31.05.2026 (достижение 20 лет) паспорт обновляется автоматически.',
        time: '01.01.2026'
      }
    ]
  },

  ui: {
    activeModal: null, // 'clothes', 'inventory', 'anims', 'radial', 'phone', 'passport', 'shop'
    activeCall: null,
    toast: null
  }
};
