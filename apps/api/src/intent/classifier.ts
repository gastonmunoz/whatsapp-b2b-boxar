export type Intent =
  | 'book_class'
  | 'cancel_booking'
  | 'list_my_bookings'
  | 'check_dues'
  | 'pay_dues'
  | 'injury_report'
  | 'general_question';

const INJURY_KEYWORDS = [
  'me lesione', 'me lastime', 'me rompi', 'desgarre', 'desgarro',
  'rotura', 'fractura', 'fracture', 'me duele mucho', 'no puedo caminar',
  'esguince', 'tendinitis', 'lumbago', 'me crujio', 'no puedo mover',
];

export function classifyIntentHeuristic(text: string): Intent {
  const t = text.toLowerCase();
  if (INJURY_KEYWORDS.some(k => t.includes(k))) return 'injury_report';
  if (/(cancel|cancelar|no voy|no puedo ir|baja|dar de baja la clase)/.test(t)) return 'cancel_booking';
  if (/(mis reservas|mis clases|que tengo|que reserve|mis turnos)/.test(t)) return 'list_my_bookings';
  if (/(reservar|reserva|anotar|anotarme|sacar.*lugar|hay lugar|cupo|inscribir|turno|me anoto|anotame)/.test(t)) return 'book_class';
  if (/(cuota|debo|adeudo|estoy al dia|moroso|me falta pagar|pague|pagado)/.test(t) && /(pague|pagar|link|cobrar|mercado.?pago|mp|transferi)/.test(t)) return 'pay_dues';
  if (/(cuota|debo|adeudo|estoy al dia|moroso|me falta pagar|al dia|cuanto sale|mensualidad)/.test(t)) return 'check_dues';
  if (/(pague|pagar|link|cobrar|mercado.?pago|mp|transferi|comprobante)/.test(t)) return 'pay_dues';
  return 'general_question';
}
