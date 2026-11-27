/* ===== Query helpers — lookups, slot generation, appointment queries, metrics =====
   Ports React src/data/query.ts. */
(function (global) {
  const CATEGORIES = ['corte', 'barba', 'coloracao', 'manicure', 'escova'];

  // ---- Lookups ----
  function serviceById(list, id) {
    return list.find((s) => s.id === id);
  }
  function serviceBySlug(list, slug) {
    return list.find((s) => s.slug === slug);
  }
  function professionalById(list, id) {
    return list.find((p) => p.id === id);
  }
  function clientById(list, id) {
    return list.find((c) => c.id === id);
  }
  function productById(list, id) {
    return list.find((p) => p.id === id);
  }
  /** Active professionals that can perform a given service. */
  function professionalsForService(pros, serviceId) {
    return pros.filter((p) => p.active && p.serviceIds.includes(serviceId));
  }

  // ---- Service search / filter ----
  function searchServices(list, query) {
    const q = (query || '').trim().toLowerCase();
    if (!q) return list;
    return list.filter((s) => s.name.toLowerCase().includes(q) || s.description.toLowerCase().includes(q));
  }
  function servicesByCategory(list) {
    const out = {};
    for (const c of CATEGORIES) out[c] = [];
    for (const s of list) {
      (out[s.category] || (out[s.category] = [])).push(s);
    }
    return out;
  }

  // ---- Date helpers ----
  function ymd(d) {
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }
  function dateFromYmd(key) {
    const parts = key.split('-').map(Number);
    return new Date(parts[0], parts[1] - 1, parts[2]);
  }
  function isToday(iso) {
    return ymd(new Date(iso)) === ymd(new Date());
  }
  function minutesToLabel(mins) {
    const h = Math.floor(mins / 60);
    const m = mins % 60;
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
  }

  // ---- Slot generation ----
  function generateSlots(professional, service, dayKey, appointments, step) {
    step = step || 30;
    const date = dateFromYmd(dayKey);
    const weekday = date.getDay();
    const window = professional.schedule[weekday];
    if (!window) return [];

    const open = window[0] * 60;
    const close = window[1] * 60;

    const busy = appointments
      .filter((a) => a.professionalId === professional.id && a.status !== 'cancelado' && ymd(new Date(a.datetime)) === dayKey)
      .map((a) => {
        const d = new Date(a.datetime);
        const s = d.getHours() * 60 + d.getMinutes();
        return [s, s + a.duration];
      });

    const now = new Date();
    const isTodayKey = dayKey === ymd(now);
    const nowMins = now.getHours() * 60 + now.getMinutes();

    const slots = [];
    for (let t = open; t + service.duration <= close; t += step) {
      const overlaps = busy.some((b) => t < b[1] && t + service.duration > b[0]);
      const past = isTodayKey && t <= nowMins;
      slots.push({ label: minutesToLabel(t), start: t, available: !overlaps && !past });
    }
    return slots;
  }

  function availableSlotCount(professional, service, dayKey, appointments) {
    return generateSlots(professional, service, dayKey, appointments).filter((s) => s.available).length;
  }

  // ---- Appointment queries ----
  function appointmentsForDay(list, dayKey) {
    return list
      .filter((a) => ymd(new Date(a.datetime)) === dayKey)
      .sort((a, b) => +new Date(a.datetime) - +new Date(b.datetime));
  }
  function appointmentsByProfessional(list, dayKey) {
    const out = new Map();
    for (const a of appointmentsForDay(list, dayKey)) {
      const arr = out.get(a.professionalId) || [];
      arr.push(a);
      out.set(a.professionalId, arr);
    }
    return out;
  }
  function appointmentsForClient(list, clientId) {
    return list
      .filter((a) => a.clientId === clientId)
      .sort((a, b) => +new Date(b.datetime) - +new Date(a.datetime));
  }

  function filterAppointments(list, services, clients, f) {
    let out = list;
    if (f.query) {
      const q = f.query.trim().toLowerCase();
      out = out.filter((a) => {
        const svc = serviceById(services, a.serviceId);
        const cli = clientById(clients, a.clientId);
        return (svc && svc.name.toLowerCase().includes(q)) || (cli && cli.name.toLowerCase().includes(q));
      });
    }
    if (f.professionalId != null) out = out.filter((a) => a.professionalId === f.professionalId);
    if (f.status) out = out.filter((a) => a.status === f.status);
    return out;
  }

  function paginate(list, page, pageSize) {
    const start = (page - 1) * pageSize;
    return list.slice(start, start + pageSize);
  }

  // ---- Dashboard metrics ----
  function computeMetrics(appointments, commands, professionals) {
    const todayKey = ymd(new Date());

    const todayAppointments = appointments.filter(
      (a) => ymd(new Date(a.datetime)) === todayKey && a.status !== 'cancelado'
    ).length;

    const closedToday = commands.filter(
      (c) => c.status === 'fechada' && c.closedAt && ymd(new Date(c.closedAt)) === todayKey
    );
    const revenue = closedToday.reduce((s, c) => s + c.total, 0);
    const avgTicket = closedToday.length ? revenue / closedToday.length : 0;

    const occ = occupancy(appointments, professionals);
    const totalBooked = occ.reduce((s, o) => s + o.booked, 0);
    const totalAvail = occ.reduce((s, o) => s + o.available, 0);
    const occupancyRate = totalAvail > 0 ? Math.round((totalBooked / totalAvail) * 100) : 0;

    return {
      todayAppointments,
      revenue: Math.round(revenue * 100) / 100,
      avgTicket: Math.round(avgTicket * 100) / 100,
      occupancy: occupancyRate,
    };
  }

  /** Per-professional occupancy for today (booked vs. available minutes). */
  function occupancy(appointments, professionals) {
    const todayKey = ymd(new Date());
    const weekday = new Date().getDay();
    return professionals
      .filter((p) => p.active)
      .map((p) => {
        const window = p.schedule[weekday];
        const available = window ? (window[1] - window[0]) * 60 : 0;
        const booked = appointments
          .filter((a) => a.professionalId === p.id && a.status !== 'cancelado' && ymd(new Date(a.datetime)) === todayKey)
          .reduce((s, a) => s + a.duration, 0);
        return {
          professionalId: p.id,
          name: p.name,
          booked,
          available,
          rate: available > 0 ? Math.round((booked / available) * 100) : 0,
        };
      });
  }

  /** Top requested services across non-cancelled appointments. */
  function topServices(appointments, services, limit) {
    limit = limit || 5;
    const map = new Map();
    for (const a of appointments) {
      if (a.status === 'cancelado') continue;
      const svc = serviceById(services, a.serviceId);
      if (!svc) continue;
      const cur = map.get(a.serviceId) || { serviceId: a.serviceId, name: svc.name, count: 0, revenue: 0 };
      cur.count += 1;
      cur.revenue += a.price;
      map.set(a.serviceId, cur);
    }
    return [...map.values()].sort((a, b) => b.count - a.count).slice(0, limit);
  }

  /** Daily revenue from closed commands for the last `days` days. */
  function revenueSeries(commands, days) {
    days = days || 14;
    const points = [];
    const now = new Date();
    for (let i = days - 1; i >= 0; i--) {
      const d = new Date(now);
      d.setDate(d.getDate() - i);
      const dayStr = ymd(d);
      const onDay = commands.filter((c) => c.status === 'fechada' && c.closedAt && ymd(new Date(c.closedAt)) === dayStr);
      points.push({
        date: dayStr,
        total: Math.round(onDay.reduce((s, c) => s + c.total, 0) * 100) / 100,
        count: onDay.length,
      });
    }
    return points;
  }

  /** Commission owed per professional based on services in closed commands. */
  function commissions(commands, professionals) {
    const revenueByPro = new Map();
    for (const c of commands) {
      if (c.status !== 'fechada') continue;
      for (const it of c.items) {
        if (it.kind !== 'servico' || it.professionalId == null) continue;
        revenueByPro.set(it.professionalId, (revenueByPro.get(it.professionalId) || 0) + it.price * it.qty);
      }
    }
    return professionals
      .map((p) => {
        const revenue = Math.round((revenueByPro.get(p.id) || 0) * 100) / 100;
        return {
          professionalId: p.id,
          name: p.name,
          revenue,
          percent: p.commission,
          amount: Math.round(revenue * (p.commission / 100) * 100) / 100,
        };
      })
      .filter((r) => r.revenue > 0)
      .sort((a, b) => b.amount - a.amount);
  }

  function countByStatus(appointments) {
    const out = { agendado: 0, confirmado: 0, em_atendimento: 0, concluido: 0, cancelado: 0 };
    for (const a of appointments) out[a.status]++;
    return out;
  }

  // ---- Client filters ----
  function filterClients(list, query) {
    const q = (query || '').trim().toLowerCase();
    if (!q) return list;
    return list.filter(
      (c) => c.name.toLowerCase().includes(q) || c.email.toLowerCase().includes(q) || c.phone.includes(q)
    );
  }

  global.Query = {
    CATEGORIES,
    serviceById,
    serviceBySlug,
    professionalById,
    clientById,
    productById,
    professionalsForService,
    searchServices,
    servicesByCategory,
    ymd,
    dateFromYmd,
    isToday,
    generateSlots,
    availableSlotCount,
    appointmentsForDay,
    appointmentsByProfessional,
    appointmentsForClient,
    filterAppointments,
    paginate,
    computeMetrics,
    occupancy,
    topServices,
    revenueSeries,
    commissions,
    countByStatus,
    filterClients,
  };
})(window);
