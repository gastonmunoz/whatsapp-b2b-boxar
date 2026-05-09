// Single-tenant demo: Box Caballito (CrossFit + Funcional), Caballito CABA

export interface ClassSlot {
  id: string;
  name: string;
  type: 'crossfit' | 'funcional' | 'open_gym' | 'mobility' | 'olympic';
  capacity: number;
}

export interface Coach {
  id: string;
  name: string;
  alias?: string;
  specialty?: string;
}

export interface Plan {
  code: string;
  name: string;
  classesPerWeek: number | 'unlimited';
  priceArs: number;
}

export interface Tenant {
  id: string;
  name: string;
  address: string;
  phone: string;
  hours: string;
  coaches: Coach[];
  classes: ClassSlot[];
  plans: Plan[];
  weeklySchedule: { day: number; hour: number; classId: string; coachId: string }[];
  cancellationCutoffHours: number;
}

export const DEMO_TENANT: Tenant = {
  id: 'box-caballito',
  name: 'Box Caballito',
  address: 'Av. Avellaneda 1245, Caballito, CABA',
  phone: '+5491140005678',
  hours: 'Lun-Vie 06:30-22:00, Sab 09:00-13:00',
  coaches: [
    { id: 'c1', name: 'Daniela Pereyra', alias: 'Coach Dani', specialty: 'CrossFit L2 + Olympic' },
    { id: 'c2', name: 'Lucas Romero', alias: 'Coach Lucas', specialty: 'CrossFit L2 + Mobility' },
    { id: 'c3', name: 'Mariana Sosa', alias: 'Coach Mari', specialty: 'Funcional + Kettlebell' },
    { id: 'c4', name: 'Federico Ibanez', alias: 'Coach Fede', specialty: 'Olympic Weightlifting' },
  ],
  classes: [
    { id: 'cf', name: 'CrossFit', type: 'crossfit', capacity: 16 },
    { id: 'fun', name: 'Funcional', type: 'funcional', capacity: 14 },
    { id: 'oly', name: 'Olympic Lifting', type: 'olympic', capacity: 8 },
    { id: 'open', name: 'Open Gym', type: 'open_gym', capacity: 20 },
    { id: 'mob', name: 'Mobility & Stretch', type: 'mobility', capacity: 12 },
  ],
  plans: [
    { code: 'p3', name: 'Plan 3 clases/semana', classesPerWeek: 3, priceArs: 38000 },
    { code: 'p5', name: 'Plan 5 clases/semana', classesPerWeek: 5, priceArs: 52000 },
    { code: 'unlimited', name: 'Plan Unlimited', classesPerWeek: 'unlimited', priceArs: 68000 },
    { code: 'drop_in', name: 'Drop-in (clase suelta)', classesPerWeek: 1, priceArs: 8500 },
  ],
  // day: 0=Domingo, 1=Lunes...6=Sabado
  weeklySchedule: [
    { day: 1, hour: 7,  classId: 'cf',  coachId: 'c2' },
    { day: 1, hour: 9,  classId: 'cf',  coachId: 'c1' },
    { day: 1, hour: 18, classId: 'cf',  coachId: 'c1' },
    { day: 1, hour: 19, classId: 'cf',  coachId: 'c1' },
    { day: 1, hour: 20, classId: 'fun', coachId: 'c3' },
    { day: 2, hour: 7,  classId: 'cf',  coachId: 'c2' },
    { day: 2, hour: 18, classId: 'cf',  coachId: 'c2' },
    { day: 2, hour: 19, classId: 'oly', coachId: 'c4' },
    { day: 2, hour: 20, classId: 'mob', coachId: 'c3' },
    { day: 3, hour: 7,  classId: 'cf',  coachId: 'c1' },
    { day: 3, hour: 9,  classId: 'cf',  coachId: 'c1' },
    { day: 3, hour: 18, classId: 'cf',  coachId: 'c1' },
    { day: 3, hour: 19, classId: 'cf',  coachId: 'c2' },
    { day: 3, hour: 20, classId: 'fun', coachId: 'c3' },
    { day: 4, hour: 7,  classId: 'cf',  coachId: 'c2' },
    { day: 4, hour: 18, classId: 'cf',  coachId: 'c2' },
    { day: 4, hour: 19, classId: 'oly', coachId: 'c4' },
    { day: 5, hour: 7,  classId: 'cf',  coachId: 'c1' },
    { day: 5, hour: 18, classId: 'cf',  coachId: 'c1' },
    { day: 5, hour: 19, classId: 'cf',  coachId: 'c1' },
    { day: 5, hour: 20, classId: 'open',coachId: 'c2' },
    { day: 6, hour: 9,  classId: 'cf',  coachId: 'c3' },
    { day: 6, hour: 10, classId: 'fun', coachId: 'c3' },
    { day: 6, hour: 11, classId: 'open',coachId: 'c2' },
  ],
  cancellationCutoffHours: 6,
};
