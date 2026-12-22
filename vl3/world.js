// world.js — Роутер локаций. Локации регистрируются через WORLD.register()
const WORLD = {
  locations: {},
  current: 'government_floor_1',

  register: function(id, locationObj) {
    this.locations[id] = locationObj;
    console.log(`[WORLD] ✓ Локация "${id}" загружена`);
  },

  render: function(ctx, w, h) {
    const loc = this.locations[this.current];
    if (loc && typeof loc.render === 'function') {
      loc.render(ctx, w, h);
    } else {
      ctx.fillStyle = '#020617';
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#F8FAFC';
      ctx.font = 'bold 20px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(`Локация "${this.current}" не загружена`, w/2, h/2);
    }
  },

  goTo: function(id) {
    if (this.locations[id]) {
      this.current = id;
      if (this.locations[id].onEnter) this.locations[id].onEnter();
      if (window.CHAT) CHAT.addSystem(`Вы переместились: ${this.locations[id].name}`);
      return true;
    }
    return false;
  },

  getCurrentName: function() {
    const loc = this.locations[this.current];
    return loc ? loc.name : this.current;
  },

  getAllLocations: function() {
    return Object.keys(this.locations).map(id => ({ id, name: this.locations[id].name }));
  }
};
