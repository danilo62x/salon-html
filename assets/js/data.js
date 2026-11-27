/* ===== Mock data — ports React src/data/mock.ts =====
   i18n keys render translated labels; raw values (names, prices) live here. */
(function (global) {
  // Curated Unsplash sets — beauty/salon theme (IDs verificados).
  const IMG = {
    beauty: ['1521590832167-7bcbfaa6381f','1562322140-8baeececf3df','1503951914875-452162b0f3f1','1604654894610-df63bc536371','1522337360788-8b13dee7a37e','1596755389378-c31d21fd1273','1470259078422-826894b933aa','1600948836101-f9ffda59d250','1516975080664-ed2fc6a32937','1571290274554-6a2eaa771e5f','1522338242992-e1a54906a8da','1633681926022-84c23e8cb2d6'],
    people: ['1500648767791-00dcc994a43e','1494790108377-be9c29b29330','1507003211169-0a1dd7228f2d','1438761681033-6461ffad8d80','1633332755192-727a05c4013d','1573496359142-b8d87734a5a2'],
  };
  function imgHash(s) { s = String(s); var h = 0; for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0; return h; }
  function imgCategory(seed) {
    var s = String(seed).toLowerCase();
    if (/agent|client|user|person|team|member|author|testi|review|avatar|profile|staff|pro-|cli-/.test(s)) return 'people';
    return 'beauty';
  }
  function unsplash(id, w, h) {
    return `https://images.unsplash.com/photo-${id}?w=${w}&h=${h}&fit=crop&q=70&auto=format`;
  }
  /** Deterministic image URL for a service card (Unsplash, beauty theme). */
  function serviceImage(seed, w, h) {
    w = w || 800;
    h = h || 600;
    var ids = IMG[imgCategory(seed)];
    return unsplash(ids[imgHash('sl-svc-' + seed) % ids.length], w, h);
  }
  const av = (seed) => unsplash(IMG.people[imgHash('sl-' + seed) % IMG.people.length], 120, 120);
  const prod = (seed) => unsplash(IMG.beauty[imgHash('sl-prod-' + seed) % IMG.beauty.length], 200, 200);

  // Weekly work schedules: weekday(0=Sun..6=Sat) -> [startHour, endHour] or null.
  const FULL = { 0: null, 1: [9, 19], 2: [9, 19], 3: [9, 19], 4: [9, 20], 5: [9, 20], 6: [9, 16] };
  const MORNINGS = { 0: null, 1: [8, 14], 2: [8, 14], 3: [8, 14], 4: [8, 14], 5: [8, 14], 6: [8, 13] };
  const AFTERNOONS = { 0: null, 1: [13, 21], 2: [13, 21], 3: [13, 21], 4: [13, 21], 5: [13, 21], 6: null };

  const SERVICES = [
    // ---- Corte ----
    { id: 1, slug: 'corte-feminino', name: 'Corte feminino', category: 'corte', duration: 60, price: 120, description: 'Corte personalizado com lavagem, finalização e dicas de manutenção.', photo: serviceImage('corte-fem'), active: true, professionalIds: [1, 3] },
    { id: 2, slug: 'corte-masculino', name: 'Corte masculino', category: 'corte', duration: 30, price: 60, description: 'Corte na tesoura ou máquina com acabamento e finalização.', photo: serviceImage('corte-masc'), active: true, professionalIds: [2, 1] },
    { id: 3, slug: 'corte-infantil', name: 'Corte infantil', category: 'corte', duration: 30, price: 45, description: 'Corte tranquilo e divertido para os pequenos.', photo: serviceImage('corte-kids'), active: true, professionalIds: [2, 1] },
    // ---- Barba ----
    { id: 4, slug: 'barba-terapia', name: 'Barboterapia', category: 'barba', duration: 30, price: 50, description: 'Modelagem de barba com toalha quente, óleos e finalização.', photo: serviceImage('barba'), active: true, professionalIds: [2] },
    { id: 5, slug: 'barba-simples', name: 'Barba simples', category: 'barba', duration: 20, price: 35, description: 'Aparo e desenho da barba com navalha.', photo: serviceImage('barba2'), active: true, professionalIds: [2] },
    { id: 6, slug: 'combo-corte-barba', name: 'Combo corte + barba', category: 'barba', duration: 50, price: 85, description: 'Corte masculino completo com barboterapia.', photo: serviceImage('combo'), active: true, professionalIds: [2] },
    // ---- Coloração ----
    { id: 7, slug: 'coloracao', name: 'Coloração completa', category: 'coloracao', duration: 120, price: 280, description: 'Coloração profissional com produtos premium e tratamento pós-cor.', photo: serviceImage('coloracao'), active: true, professionalIds: [3] },
    { id: 8, slug: 'mechas-luzes', name: 'Mechas / luzes', category: 'coloracao', duration: 150, price: 360, description: 'Mechas e iluminado com técnica de balayage e matização.', photo: serviceImage('mechas'), active: true, professionalIds: [3] },
    { id: 9, slug: 'retoque-raiz', name: 'Retoque de raiz', category: 'coloracao', duration: 60, price: 140, description: 'Retoque de coloração na raiz para manutenção da cor.', photo: serviceImage('raiz'), active: true, professionalIds: [3, 1] },
    // ---- Manicure ----
    { id: 10, slug: 'manicure', name: 'Manicure & esmaltação', category: 'manicure', duration: 45, price: 65, description: 'Cuidado completo das unhas com esmaltação tradicional ou em gel.', photo: serviceImage('manicure'), active: true, professionalIds: [5] },
    { id: 11, slug: 'pedicure', name: 'Pedicure spa', category: 'manicure', duration: 60, price: 85, description: 'Pedicure relaxante com escalda-pés, esfoliação e hidratação.', photo: serviceImage('pedicure'), active: true, professionalIds: [5] },
    { id: 12, slug: 'unhas-gel', name: 'Alongamento em gel', category: 'manicure', duration: 90, price: 160, description: 'Alongamento de unhas em gel com acabamento e nail art opcional.', photo: serviceImage('gel'), active: true, professionalIds: [5] },
    // ---- Escova ----
    { id: 13, slug: 'escova', name: 'Escova modeladora', category: 'escova', duration: 45, price: 70, description: 'Escova com finalização modeladora para todos os tipos de cabelo.', photo: serviceImage('escova'), active: true, professionalIds: [1, 4] },
    { id: 14, slug: 'hidratacao', name: 'Hidratação + escova', category: 'escova', duration: 75, price: 130, description: 'Tratamento de hidratação profunda com escova de finalização.', photo: serviceImage('hidratacao'), active: true, professionalIds: [4] },
  ];

  const PROFESSIONALS = [
    { id: 1, slug: 'ana-paula', name: 'Ana Paula Ferraz', avatar: av('pro-ana'), specialty: 'hairstylist', bio: 'Cabeleireira com 12 anos de experiência em cortes e finalização.', rating: 4.9, serviceIds: [1, 2, 9, 13], schedule: FULL, commission: 40, active: true },
    { id: 2, slug: 'bruno-cardoso', name: 'Bruno Cardoso', avatar: av('pro-bruno'), specialty: 'barber', bio: 'Barbeiro especialista em cortes masculinos e barboterapia.', rating: 4.8, serviceIds: [2, 3, 4, 5, 6], schedule: AFTERNOONS, commission: 45, active: true },
    { id: 3, slug: 'carla-nunes', name: 'Carla Nunes', avatar: av('pro-carla'), specialty: 'colorist', bio: 'Colorista certificada, referência em coloração e mechas.', rating: 5.0, serviceIds: [1, 7, 8, 9], schedule: FULL, commission: 50, active: true },
    { id: 4, slug: 'daniela-souza', name: 'Daniela Souza', avatar: av('pro-dani'), specialty: 'hairstylist', bio: 'Especialista em escovas, hidratação e tratamentos capilares.', rating: 4.7, serviceIds: [13, 14], schedule: MORNINGS, commission: 38, active: true },
    { id: 5, slug: 'elaine-martins', name: 'Elaine Martins', avatar: av('pro-elaine'), specialty: 'manicurist', bio: 'Manicure e pedicure com técnicas de spa e nail art.', rating: 4.9, serviceIds: [10, 11, 12], schedule: FULL, commission: 42, active: true },
    { id: 6, slug: 'felipe-rocha', name: 'Felipe Rocha', avatar: av('pro-felipe'), specialty: 'barber', bio: 'Barbeiro versátil, atendimento ágil e acabamento impecável.', rating: 4.6, serviceIds: [2, 3, 4, 5], schedule: AFTERNOONS, commission: 40, active: false },
  ];

  const PRODUCTS = [
    { id: 201, name: 'Shampoo hidratante 300ml', sku: 'SH-300', price: 48, stock: 24, image: prod('shampoo'), active: true },
    { id: 202, name: 'Condicionador 300ml', sku: 'CO-300', price: 46, stock: 18, image: prod('cond'), active: true },
    { id: 203, name: 'Máscara de reconstrução 250g', sku: 'MA-250', price: 72, stock: 12, image: prod('mascara'), active: true },
    { id: 204, name: 'Pomada modeladora 120g', sku: 'PO-120', price: 39, stock: 30, image: prod('pomada'), active: true },
    { id: 205, name: 'Óleo para barba 30ml', sku: 'OB-030', price: 55, stock: 16, image: prod('oleo'), active: true },
    { id: 206, name: 'Cera fixadora 100g', sku: 'CE-100', price: 42, stock: 9, image: prod('cera'), active: true },
    { id: 207, name: 'Leave-in protetor 200ml', sku: 'LI-200', price: 58, stock: 14, image: prod('leavein'), active: true },
    { id: 208, name: 'Esmalte premium', sku: 'ES-001', price: 22, stock: 40, image: prod('esmalte'), active: true },
    { id: 209, name: 'Base fortalecedora', sku: 'BA-001', price: 26, stock: 22, image: prod('base'), active: true },
    { id: 210, name: 'Spray finalizador 250ml', sku: 'SP-250', price: 49, stock: 6, image: prod('spray'), active: true },
    { id: 211, name: 'Tônico capilar 120ml', sku: 'TO-120', price: 64, stock: 11, image: prod('tonico'), active: true },
    { id: 212, name: 'Kit pincéis nail art', sku: 'KP-NA', price: 89, stock: 5, image: prod('pinceis'), active: false },
  ];

  const CLIENTS = [
    { id: 1, name: 'Juliana Reis', email: 'juliana@email.com', phone: '+55 11 98700-2001', avatar: av('cli-ju'), since: '2024-09-12', points: 320, notes: 'Prefere atendimento pela manhã.' },
    { id: 2, name: 'Marcos Andrade', email: 'marcos@email.com', phone: '+55 11 98700-2002', avatar: av('cli-marcos'), since: '2024-11-03', points: 80, notes: '' },
    { id: 3, name: 'Patrícia Lima', email: 'patricia@email.com', phone: '+55 11 98700-2003', avatar: av('cli-paty'), since: '2025-01-20', points: 540, notes: 'Alergia a esmaltes com formol.' },
    { id: 4, name: 'Ricardo Gomes', email: 'ricardo@email.com', phone: '+55 11 98700-2004', avatar: av('cli-ricardo'), since: '2025-02-14', points: 150, notes: '' },
    { id: 5, name: 'Sofia Albuquerque', email: 'sofia@email.com', phone: '+55 11 98700-2005', avatar: av('cli-sofia'), since: '2025-03-08', points: 720, notes: 'Cliente VIP — desconto de 10%.' },
    { id: 6, name: 'Thiago Barros', email: 'thiago@email.com', phone: '+55 11 98700-2006', avatar: av('cli-thiago'), since: '2025-04-01', points: 60, notes: '' },
    { id: 7, name: 'Vanessa Pires', email: 'vanessa@email.com', phone: '+55 11 98700-2007', avatar: av('cli-vanessa'), since: '2025-04-22', points: 210, notes: '' },
    { id: 8, name: 'Carlos Eduardo', email: 'carlos@email.com', phone: '+55 11 98700-2008', avatar: av('cli-carlos'), since: '2025-05-15', points: 95, notes: '' },
    { id: 9, name: 'Beatriz Moraes', email: 'beatriz@email.com', phone: '+55 11 98700-2009', avatar: av('cli-bia'), since: '2025-06-02', points: 410, notes: 'Gosta de coloração ousada.' },
    { id: 10, name: 'Gustavo Henrique', email: 'gustavo@email.com', phone: '+55 11 98700-2010', avatar: av('cli-gustavo'), since: '2025-06-19', points: 130, notes: '' },
    { id: 11, name: 'Larissa Fonseca', email: 'larissa@email.com', phone: '+55 11 98700-2011', avatar: av('cli-larissa'), since: '2025-07-05', points: 280, notes: '' },
    { id: 12, name: 'Pedro Henrique', email: 'pedroh@email.com', phone: '+55 11 98700-2012', avatar: av('cli-pedro'), since: '2025-07-21', points: 45, notes: '' },
    { id: 13, name: 'Amanda Castro', email: 'amanda@email.com', phone: '+55 11 98700-2013', avatar: av('cli-amanda'), since: '2025-08-09', points: 360, notes: '' },
    { id: 14, name: 'Rafael Teixeira', email: 'rafael@email.com', phone: '+55 11 98700-2014', avatar: av('cli-rafael'), since: '2025-08-27', points: 70, notes: '' },
    { id: 15, name: 'Camila Duarte', email: 'camila@email.com', phone: '+55 11 98700-2015', avatar: av('cli-camila'), since: '2025-09-14', points: 500, notes: 'Sempre agenda mechas a cada 2 meses.' },
    { id: 16, name: 'Felipe Nogueira', email: 'felipen@email.com', phone: '+55 11 98700-2016', avatar: av('cli-felipen'), since: '2025-10-01', points: 110, notes: '' },
    { id: 17, name: 'Isabela Cunha', email: 'isabela@email.com', phone: '+55 11 98700-2017', avatar: av('cli-isa'), since: '2025-10-23', points: 190, notes: '' },
    { id: 18, name: 'Lucas Pereira', email: 'lucas@email.com', phone: '+55 11 98700-2018', avatar: av('cli-lucas'), since: '2025-11-11', points: 35, notes: '' },
    { id: 19, name: 'Mariana Lopes', email: 'mariana@email.com', phone: '+55 11 98700-2019', avatar: av('cli-mariana'), since: '2025-12-02', points: 260, notes: '' },
    { id: 20, name: 'André Vasconcelos', email: 'andre@email.com', phone: '+55 11 98700-2020', avatar: av('cli-andre'), since: '2026-01-08', points: 50, notes: 'Novo cliente.' },
  ];

  // Build appointments around "today" so dashboard and agenda always look live.
  function isoAt(dayOffset, hour, minute) {
    minute = minute || 0;
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    d.setDate(d.getDate() + dayOffset);
    d.setHours(hour, minute, 0, 0);
    return d.toISOString();
  }

  const svc = (id) => SERVICES.find((s) => s.id === id);

  let apptSeq = 0;
  function appt(dayOffset, hour, minute, serviceId, professionalId, clientId, status) {
    const s = svc(serviceId);
    return {
      id: 1000 + apptSeq++,
      serviceId, professionalId, clientId,
      datetime: isoAt(dayOffset, hour, minute),
      duration: s.duration,
      price: s.price,
      status,
      notes: '',
      commandId: null,
    };
  }

  const APPOINTMENTS = [
    // ---- Today (mixed statuses) ----
    appt(0, 9, 0, 1, 1, 1, 'concluido'),
    appt(0, 9, 30, 2, 2, 2, 'concluido'),
    appt(0, 10, 0, 7, 3, 9, 'em_atendimento'),
    appt(0, 10, 0, 10, 5, 3, 'em_atendimento'),
    appt(0, 10, 30, 6, 2, 4, 'confirmado'),
    appt(0, 11, 0, 13, 1, 5, 'confirmado'),
    appt(0, 11, 30, 4, 2, 6, 'agendado'),
    appt(0, 13, 0, 8, 3, 15, 'agendado'),
    appt(0, 14, 0, 11, 5, 7, 'confirmado'),
    appt(0, 14, 30, 2, 2, 10, 'agendado'),
    appt(0, 15, 0, 1, 1, 11, 'agendado'),
    appt(0, 15, 0, 12, 5, 13, 'agendado'),
    appt(0, 16, 0, 9, 1, 8, 'cancelado'),
    appt(0, 16, 30, 5, 2, 12, 'agendado'),
    appt(0, 17, 0, 14, 4, 17, 'agendado'),
    // ---- Tomorrow ----
    appt(1, 9, 0, 7, 3, 19, 'confirmado'),
    appt(1, 9, 30, 2, 2, 14, 'agendado'),
    appt(1, 10, 0, 1, 1, 16, 'confirmado'),
    appt(1, 11, 0, 10, 5, 5, 'agendado'),
    appt(1, 13, 30, 6, 2, 18, 'agendado'),
    appt(1, 14, 0, 8, 3, 15, 'confirmado'),
    appt(1, 15, 0, 13, 4, 1, 'agendado'),
    // ---- Day after ----
    appt(2, 10, 0, 12, 5, 3, 'agendado'),
    appt(2, 11, 0, 4, 2, 20, 'agendado'),
    appt(2, 14, 0, 9, 3, 9, 'confirmado'),
    // ---- Yesterday (history) ----
    appt(-1, 10, 0, 1, 1, 2, 'concluido'),
    appt(-1, 11, 0, 7, 3, 5, 'concluido'),
    appt(-1, 14, 0, 6, 2, 6, 'concluido'),
    appt(-1, 15, 0, 11, 5, 11, 'concluido'),
    appt(-1, 16, 0, 13, 4, 9, 'cancelado'),
    // ---- Two days ago ----
    appt(-2, 9, 30, 2, 2, 4, 'concluido'),
    appt(-2, 11, 0, 8, 3, 15, 'concluido'),
    appt(-2, 14, 0, 10, 5, 7, 'concluido'),
  ];

  let cmdItemSeq = 0;
  function item(kind, refId, name, price, qty, professionalId) {
    return { id: 5000 + cmdItemSeq++, kind, refId, name, price, qty, professionalId };
  }

  function commandTotal(items, discount) {
    const sub = items.reduce((s, i) => s + i.price * i.qty, 0);
    return Math.max(0, Math.round((sub - discount) * 100) / 100);
  }

  const openCmdItems1 = [
    item('servico', 7, 'Coloração completa', 280, 1, 3),
    item('produto', 203, 'Máscara de reconstrução 250g', 72, 1, null),
  ];
  const openCmdItems2 = [
    item('servico', 10, 'Manicure & esmaltação', 65, 1, 5),
    item('produto', 208, 'Esmalte premium', 22, 1, null),
  ];
  const closedCmdItems1 = [
    item('servico', 1, 'Corte feminino', 120, 1, 1),
    item('servico', 13, 'Escova modeladora', 70, 1, 1),
    item('produto', 201, 'Shampoo hidratante 300ml', 48, 1, null),
  ];
  const closedCmdItems2 = [
    item('servico', 2, 'Corte masculino', 60, 1, 2),
  ];

  const COMMANDS = [
    { id: 9001, code: 'C-009001', clientId: 9, professionalId: 3, items: openCmdItems1, status: 'aberta', discount: 0, total: commandTotal(openCmdItems1, 0), payment: null, appointmentId: 1002, openedAt: isoAt(0, 10, 5), closedAt: null },
    { id: 9002, code: 'C-009002', clientId: 3, professionalId: 5, items: openCmdItems2, status: 'aberta', discount: 0, total: commandTotal(openCmdItems2, 0), payment: null, appointmentId: 1003, openedAt: isoAt(0, 10, 10), closedAt: null },
    { id: 9003, code: 'C-009003', clientId: 1, professionalId: 1, items: closedCmdItems1, status: 'fechada', discount: 20, total: commandTotal(closedCmdItems1, 20), payment: 'cartao', appointmentId: 1000, openedAt: isoAt(0, 9, 0), closedAt: isoAt(0, 10, 5) },
    { id: 9004, code: 'C-009004', clientId: 2, professionalId: 2, items: closedCmdItems2, status: 'fechada', discount: 0, total: commandTotal(closedCmdItems2, 0), payment: 'pix', appointmentId: 1001, openedAt: isoAt(0, 9, 30), closedAt: isoAt(0, 10, 0) },
  ];

  // Mark the appointments that already spawned a command.
  APPOINTMENTS.forEach((a) => {
    const c = COMMANDS.find((cmd) => cmd.appointmentId === a.id);
    if (c) a.commandId = c.id;
  });

  global.Data = {
    serviceImage,
    SERVICES,
    PROFESSIONALS,
    PRODUCTS,
    CLIENTS,
    APPOINTMENTS,
    COMMANDS,
  };
})(window);
