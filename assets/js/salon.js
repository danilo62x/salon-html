/* ===== Salon store — mirrors React useSalonStore + useBookingStore =====
   Domain data persisted under "sl-salon"; wizard draft under "sl-booking". */
(function (global) {
  const STORAGE_KEY = 'sl-salon';
  const BOOKING_KEY = 'sl-booking';

  function clone(v) {
    return JSON.parse(JSON.stringify(v));
  }
  function slugify(name) {
    return name
      .toLowerCase()
      .normalize('NFD')
      .replace(/[̀-ͯ]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
  }
  const round = (n) => Math.round(n * 100) / 100;
  function recompute(items, discount) {
    const sub = items.reduce((s, i) => s + i.price * i.qty, 0);
    return Math.max(0, round(sub - discount));
  }

  let state = {
    services: clone(Data.SERVICES),
    professionals: clone(Data.PROFESSIONALS),
    products: clone(Data.PRODUCTS),
    appointments: clone(Data.APPOINTMENTS),
    commands: clone(Data.COMMANDS),
    clients: clone(Data.CLIENTS),
  };

  const listeners = new Set();
  let idSeq = 6000;
  const nextId = () => ++idSeq;
  let cmdSeq = 9100;
  let lineSeq = 7000;

  function load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const p = JSON.parse(raw);
        state = {
          services: p.services || state.services,
          professionals: p.professionals || state.professionals,
          products: p.products || state.products,
          appointments: p.appointments || state.appointments,
          commands: p.commands || state.commands,
          clients: p.clients || state.clients,
        };
        const ids = []
          .concat(state.services.map((x) => x.id))
          .concat(state.professionals.map((x) => x.id))
          .concat(state.appointments.map((x) => x.id))
          .concat(state.clients.map((x) => x.id))
          .concat(state.products.map((x) => x.id));
        const maxId = Math.max(0, ...ids);
        if (maxId >= idSeq) idSeq = maxId + 1;
        const maxCmd = Math.max(0, ...state.commands.map((c) => c.id));
        if (maxCmd >= cmdSeq) cmdSeq = maxCmd + 1;
        const lineIds = [];
        state.commands.forEach((c) => c.items.forEach((i) => lineIds.push(i.id)));
        const maxLine = Math.max(0, ...lineIds);
        if (maxLine >= lineSeq) lineSeq = maxLine + 1;
      }
    } catch (_) {}
  }

  function persist() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (_) {}
  }
  function emit() {
    persist();
    listeners.forEach((cb) => cb(state));
  }
  function get() {
    return state;
  }
  function subscribe(cb) {
    listeners.add(cb);
    return () => listeners.delete(cb);
  }

  // ---- Services ----
  function addService(s) {
    const id = nextId();
    const service = { ...s, id, slug: `${slugify(s.name)}-${id}`, photo: s.photo || Data.serviceImage(`${id}`) };
    state.services = [service, ...state.services];
    emit();
    return service;
  }
  function updateService(id, patch) {
    state.services = state.services.map((s) => (s.id === id ? { ...s, ...patch } : s));
    emit();
  }
  function toggleServiceActive(id) {
    state.services = state.services.map((s) => (s.id === id ? { ...s, active: !s.active } : s));
    emit();
  }

  // ---- Professionals ----
  function addProfessional(p) {
    const id = nextId();
    const pro = { ...p, id, slug: `${slugify(p.name)}-${id}` };
    state.professionals = [pro, ...state.professionals];
    emit();
    return pro;
  }
  function updateProfessional(id, patch) {
    state.professionals = state.professionals.map((p) => (p.id === id ? { ...p, ...patch } : p));
    emit();
  }

  // ---- Clients ----
  function addClient(c) {
    const id = nextId();
    const client = {
      ...c,
      id,
      avatar: c.avatar || `https://images.unsplash.com/photo-${'1500648767791-00dcc994a43e,1494790108377-be9c29b29330,1507003211169-0a1dd7228f2d,1438761681033-6461ffad8d80,1633332755192-727a05c4013d,1573496359142-b8d87734a5a2'.split(',')[id % 6]}?w=120&h=120&fit=crop&q=70&auto=format`,
      since: new Date().toISOString().slice(0, 10),
      points: 0,
    };
    state.clients = [client, ...state.clients];
    emit();
    return client;
  }
  function updateClient(id, patch) {
    state.clients = state.clients.map((c) => (c.id === id ? { ...c, ...patch } : c));
    emit();
  }

  // ---- Appointments ----
  function bookAppointment(a) {
    const id = nextId();
    const appointment = { commandId: null, ...a, id };
    state.appointments = [appointment, ...state.appointments];
    emit();
    return appointment;
  }
  function updateAppointment(id, patch) {
    state.appointments = state.appointments.map((a) => (a.id === id ? { ...a, ...patch } : a));
    emit();
  }
  function setAppointmentStatus(id, status) {
    state.appointments = state.appointments.map((a) => (a.id === id ? { ...a, status } : a));
    emit();
  }
  function removeAppointment(id) {
    state.appointments = state.appointments.filter((a) => a.id !== id);
    emit();
  }

  // ---- Commands (comandas) ----
  function openCommand(clientId, professionalId, appointmentId) {
    appointmentId = appointmentId == null ? null : appointmentId;
    const id = ++cmdSeq;
    const command = {
      id,
      code: `C-${String(id).padStart(6, '0')}`,
      clientId,
      professionalId,
      items: [],
      status: 'aberta',
      discount: 0,
      total: 0,
      payment: null,
      appointmentId,
      openedAt: new Date().toISOString(),
      closedAt: null,
    };
    state.commands = [command, ...state.commands];
    if (appointmentId) {
      state.appointments = state.appointments.map((a) =>
        a.id === appointmentId ? { ...a, commandId: id, status: 'em_atendimento' } : a
      );
    }
    emit();
    return command;
  }

  function addCommandItem(commandId, kind, refId, qty) {
    qty = qty || 1;
    let name = '';
    let price = 0;
    let professionalId = null;
    if (kind === 'servico') {
      const s = state.services.find((x) => x.id === refId);
      if (!s) return;
      name = s.name;
      price = s.price;
      const cmd = state.commands.find((c) => c.id === commandId);
      professionalId = cmd ? cmd.professionalId : null;
    } else {
      const p = state.products.find((pr) => pr.id === refId);
      if (!p) return;
      name = p.name;
      price = p.price;
    }
    state.commands = state.commands.map((c) => {
      if (c.id !== commandId) return c;
      const existing = c.items.find((i) => i.kind === kind && i.refId === refId);
      let items;
      if (existing) {
        items = c.items.map((i) => (i.id === existing.id ? { ...i, qty: i.qty + qty } : i));
      } else {
        items = [...c.items, { id: ++lineSeq, kind, refId, name, price, qty, professionalId }];
      }
      return { ...c, items, total: recompute(items, c.discount) };
    });
    emit();
  }
  function removeCommandItem(commandId, itemId) {
    state.commands = state.commands.map((c) => {
      if (c.id !== commandId) return c;
      const items = c.items.filter((i) => i.id !== itemId);
      return { ...c, items, total: recompute(items, c.discount) };
    });
    emit();
  }
  function setCommandItemQty(commandId, itemId, qty) {
    state.commands = state.commands.map((c) => {
      if (c.id !== commandId) return c;
      const items = c.items.map((i) => (i.id === itemId ? { ...i, qty: Math.max(1, qty) } : i));
      return { ...c, items, total: recompute(items, c.discount) };
    });
    emit();
  }
  function setCommandDiscount(commandId, discount) {
    state.commands = state.commands.map((c) => {
      if (c.id !== commandId) return c;
      const sub = c.items.reduce((s, i) => s + i.price * i.qty, 0);
      const d = Math.max(0, Math.min(sub, round(discount)));
      return { ...c, discount: d, total: recompute(c.items, d) };
    });
    emit();
  }
  function closeCommand(commandId, payment) {
    const cmd = state.commands.find((c) => c.id === commandId);
    if (!cmd || cmd.status === 'fechada') return cmd;
    const closed = { ...cmd, status: 'fechada', payment, closedAt: new Date().toISOString() };
    // decrement stock, complete linked appointment, award loyalty (1 pt / R$10).
    state.products = state.products.map((p) => {
      const line = cmd.items.find((i) => i.kind === 'produto' && i.refId === p.id);
      return line ? { ...p, stock: Math.max(0, p.stock - line.qty) } : p;
    });
    if (cmd.appointmentId) {
      state.appointments = state.appointments.map((a) =>
        a.id === cmd.appointmentId ? { ...a, status: 'concluido' } : a
      );
    }
    const earned = Math.floor(closed.total / 10);
    state.clients = state.clients.map((c) =>
      c.id === cmd.clientId ? { ...c, points: c.points + earned } : c
    );
    state.commands = state.commands.map((c) => (c.id === commandId ? closed : c));
    emit();
    return closed;
  }

  function reset() {
    state = {
      services: clone(Data.SERVICES),
      professionals: clone(Data.PROFESSIONALS),
      products: clone(Data.PRODUCTS),
      appointments: clone(Data.APPOINTMENTS),
      commands: clone(Data.COMMANDS),
      clients: clone(Data.CLIENTS),
    };
    emit();
  }

  load();

  // ---- Booking wizard state (separate store, key "sl-booking") ----
  const EMPTY_CONTACT = { name: '', email: '', phone: '', notes: '' };
  let booking = { step: 0, serviceId: null, professionalId: null, date: null, time: null, contact: { ...EMPTY_CONTACT } };
  const bookingListeners = new Set();
  try {
    const raw = localStorage.getItem(BOOKING_KEY);
    if (raw) {
      const p = JSON.parse(raw);
      booking = {
        step: p.step || 0,
        serviceId: p.serviceId != null ? p.serviceId : null,
        professionalId: p.professionalId != null ? p.professionalId : null,
        date: p.date || null,
        time: p.time || null,
        contact: { ...EMPTY_CONTACT, ...(p.contact || {}) },
      };
    }
  } catch (_) {}

  function bookingPersist() {
    try {
      localStorage.setItem(BOOKING_KEY, JSON.stringify(booking));
    } catch (_) {}
  }
  function bookingEmit() {
    bookingPersist();
    bookingListeners.forEach((cb) => cb(booking));
  }
  const Booking = {
    get: () => booking,
    subscribe(cb) {
      bookingListeners.add(cb);
      return () => bookingListeners.delete(cb);
    },
    setStep(step) { booking = { ...booking, step }; bookingEmit(); },
    next() { booking = { ...booking, step: Math.min(booking.step + 1, 4) }; bookingEmit(); },
    back() { booking = { ...booking, step: Math.max(booking.step - 1, 0) }; bookingEmit(); },
    setService(id) {
      const changed = booking.serviceId !== id;
      booking = { ...booking, serviceId: id, ...(changed ? { professionalId: null, time: null } : {}) };
      bookingEmit();
    },
    setProfessional(id) { booking = { ...booking, professionalId: id, time: null }; bookingEmit(); },
    setDate(date) { booking = { ...booking, date, time: null }; bookingEmit(); },
    setTime(time) { booking = { ...booking, time }; bookingEmit(); },
    setContact(patch) { booking = { ...booking, contact: { ...booking.contact, ...patch } }; bookingEmit(); },
    reset() {
      booking = { step: 0, serviceId: null, professionalId: null, date: null, time: null, contact: { ...EMPTY_CONTACT } };
      bookingEmit();
    },
  };

  global.Salon = {
    get,
    subscribe,
    addService,
    updateService,
    toggleServiceActive,
    addProfessional,
    updateProfessional,
    addClient,
    updateClient,
    bookAppointment,
    updateAppointment,
    setAppointmentStatus,
    removeAppointment,
    openCommand,
    addCommandItem,
    removeCommandItem,
    setCommandItemQty,
    setCommandDiscount,
    closeCommand,
    reset,
    Booking,
  };
})(window);
