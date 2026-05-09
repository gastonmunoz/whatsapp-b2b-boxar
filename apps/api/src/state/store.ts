import { DEMO_TENANT } from '../tenant/demo-tenant';

export interface Member {
  phone: string;
  name: string;
  planCode: string;
  joinedAt: string;
  duesStatus: 'paid' | 'due_soon' | 'overdue';
  duesMonth: string;
  duesPaidAt?: string;
}

export interface Booking {
  id: string;
  memberPhone: string;
  memberName: string;
  classId: string;
  className: string;
  coachId: string;
  coachName: string;
  datetimeIso: string;
  status: 'reserved' | 'confirmed' | 'attended' | 'cancelled' | 'no_show' | 'waitlist';
  createdAt: string;
}

export interface ConversationMessage {
  role: 'user' | 'bot';
  text: string;
  intent?: string;
  ts: string;
}

export interface Conversation {
  phone: string;
  memberName?: string;
  messages: ConversationMessage[];
  lastIntent?: string;
  status: 'active' | 'escalated' | 'closed';
  startedAt: string;
  updatedAt: string;
}

class Store {
  members: Map<string, Member> = new Map();
  bookings: Booking[] = [];
  conversations: Map<string, Conversation> = new Map();
  processedMessageIds: Set<string> = new Set();
  metrics = { totalConversations: 0, resolvedWithoutHuman: 0, escalations: 0, latencies: [] as number[] };
  startedAt = new Date().toISOString();

  constructor() {
    this.seedDemo();
  }

  private seedDemo() {
    const today = new Date();
    const iso = (d: Date) => d.toISOString();
    const addDays = (n: number) => { const d = new Date(today); d.setDate(d.getDate() + n); return d; };
    const atHour = (d: Date, h: number) => { const x = new Date(d); x.setHours(h, 0, 0, 0); return x; };
    const month = today.toISOString().slice(0, 7);

    const seedMember = (m: Member) => this.members.set(m.phone, m);

    seedMember({ phone: '+5491133331111', name: 'Mati Suarez', planCode: 'p5', joinedAt: '2024-08-12', duesStatus: 'paid', duesMonth: month, duesPaidAt: iso(addDays(-7)) });
    seedMember({ phone: '+5491144442222', name: 'Lu Ferreyra', planCode: 'p3', joinedAt: '2025-02-03', duesStatus: 'paid', duesMonth: month, duesPaidAt: iso(addDays(-3)) });
    seedMember({ phone: '+5491155553333', name: 'Pablo Diaz', planCode: 'unlimited', joinedAt: '2023-11-20', duesStatus: 'due_soon', duesMonth: month });
    seedMember({ phone: '+5491166664444', name: 'Romi Caceres', planCode: 'p3', joinedAt: '2025-09-01', duesStatus: 'overdue', duesMonth: month });
    seedMember({ phone: '+5491177775555', name: 'Nico Aguirre', planCode: 'p5', joinedAt: '2024-04-15', duesStatus: 'paid', duesMonth: month, duesPaidAt: iso(addDays(-12)) });
    seedMember({ phone: '+5491188886666', name: 'Vale Pichot', planCode: 'unlimited', joinedAt: '2024-01-08', duesStatus: 'overdue', duesMonth: month });

    const book = (id: string, dayOffset: number, hour: number, classId: string, coachId: string, phone: string, status: Booking['status']) => {
      const member = this.members.get(phone)!;
      const cls = DEMO_TENANT.classes.find(c => c.id === classId)!;
      const coach = DEMO_TENANT.coaches.find(c => c.id === coachId)!;
      this.bookings.push({
        id,
        memberPhone: phone,
        memberName: member.name,
        classId,
        className: cls.name,
        coachId,
        coachName: coach.alias || coach.name,
        datetimeIso: atHour(addDays(dayOffset), hour).toISOString(),
        status,
        createdAt: iso(addDays(dayOffset - 2)),
      });
    };

    book('b1', 0, 18, 'cf',  'c1', '+5491133331111', 'confirmed');
    book('b2', 0, 18, 'cf',  'c1', '+5491144442222', 'confirmed');
    book('b3', 0, 18, 'cf',  'c1', '+5491155553333', 'confirmed');
    book('b4', 0, 19, 'cf',  'c1', '+5491177775555', 'reserved');
    book('b5', 0, 19, 'cf',  'c1', '+5491188886666', 'waitlist');
    book('b6', 0, 7,  'cf',  'c2', '+5491133331111', 'attended');
    book('b7', 1, 19, 'oly', 'c4', '+5491155553333', 'reserved');
    book('b8', 1, 7,  'cf',  'c2', '+5491177775555', 'reserved');
    book('b9', 2, 18, 'cf',  'c1', '+5491144442222', 'reserved');
    book('b10', -1, 18, 'cf','c2', '+5491166664444', 'no_show');
    book('b11', -1, 19, 'oly','c4', '+5491177775555', 'attended');
    book('b12', -2, 18, 'cf','c1', '+5491133331111', 'attended');

    const convo = (phone: string, memberName: string, msgs: ConversationMessage[], status: Conversation['status'] = 'closed', intent = 'book_class') => {
      this.conversations.set(phone, {
        phone, memberName, messages: msgs, lastIntent: intent, status,
        startedAt: msgs[0]?.ts || iso(today), updatedAt: msgs[msgs.length - 1]?.ts || iso(today),
      });
      this.metrics.totalConversations++;
      if (status !== 'escalated') this.metrics.resolvedWithoutHuman++;
      else this.metrics.escalations++;
    };
    const tsAgo = (mins: number) => { const d = new Date(today); d.setMinutes(d.getMinutes() - mins); return iso(d); };

    convo('+5491133331111', 'Mati Suarez', [
      { role: 'user', text: 'hola tengo lugar para las 19 hoy?', ts: tsAgo(180), intent: 'book_class' },
      { role: 'bot', text: '¡Hola, Mati! Soy el asistente de Box Caballito 🏋️ Hoy 19:00 — CrossFit con Coach Dani: 3 cupos libres. ¿Te reservo?', ts: tsAgo(179) },
      { role: 'user', text: 'dale', ts: tsAgo(178) },
      { role: 'bot', text: 'Listo, reservado para hoy 19:00 ✅ Llega 5min antes para el warm-up.', ts: tsAgo(177) },
    ], 'closed', 'book_class');

    convo('+5491166664444', 'Romi Caceres', [
      { role: 'user', text: 'estoy al dia con la cuota?', ts: tsAgo(95), intent: 'check_dues' },
      { role: 'bot', text: 'Hola, Romi. Tu cuota de mayo esta vencida (venció el 05/05). Te paso link de pago: mp.li/box-caballito-romi', ts: tsAgo(94) },
    ], 'active', 'check_dues');

    convo('+5491177775555', 'Nico Aguirre', [
      { role: 'user', text: 'me lesione el tobillo en la del lunes, no voy a poder ir esta semana', ts: tsAgo(25), intent: 'injury_report' },
      { role: 'bot', text: 'Uh, Nico, que bajón. Te cancelo todas las reservas de la semana y te aviso a Coach Lucas. Dejame que te conteste el coach.', ts: tsAgo(24) },
    ], 'escalated', 'injury_report');

    this.metrics.latencies.push(820, 950, 1100, 780, 1340, 690, 880, 1020);
  }

  getDemoTenant() { return DEMO_TENANT; }
}

export const store = new Store();
