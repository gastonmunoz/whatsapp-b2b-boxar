import Anthropic from '@anthropic-ai/sdk';
import { systemPrompt } from './prompts';
import { Intent } from '../intent/classifier';

const apiKey = process.env.ANTHROPIC_API_KEY;
const client = apiKey ? new Anthropic({ apiKey }) : null;

export interface LlmContext {
  intent: Intent;
  conversationHistory: { role: 'user' | 'assistant'; content: string }[];
  userMessage: string;
}

export async function generateBotReply(ctx: LlmContext): Promise<string> {
  if (!client) {
    return mockReply(ctx);
  }
  try {
    const resp = await client.messages.create({
      model: 'claude-sonnet-4-5',
      max_tokens: 350,
      system: systemPrompt(),
      messages: [
        ...ctx.conversationHistory.slice(-6).map(m => ({ role: m.role, content: m.content })),
        { role: 'user', content: `[intent=${ctx.intent}] ${ctx.userMessage}` },
      ],
    });
    const block = resp.content[0];
    if (block.type === 'text') return block.text;
    return mockReply(ctx);
  } catch (e) {
    console.error('llm_error', e);
    return mockReply(ctx);
  }
}

function mockReply(ctx: LlmContext): string {
  switch (ctx.intent) {
    case 'injury_report':
      return 'Uh, que bajón. Te cancelo las reservas de esta semana y te paso a hablar con tu coach. Cuidate, recuperate bien.';
    case 'book_class':
      return '¡Hola! Soy el asistente de Box Caballito 🏋️ Tengo: hoy 19:00 CrossFit con Coach Dani (3 cupos), manana 07:00 CrossFit con Coach Lucas (8 cupos), o jueves 18:00 (5 cupos). ¿Cual te reservo?';
    case 'cancel_booking':
      return 'Listo, te cancelo la reserva. Si era para hoy o manana en menos de 6hs, recordá que cuenta como ausente. ¿Algo más?';
    case 'list_my_bookings':
      return 'Tus proximas clases reservadas: hoy 19:00 CrossFit (Coach Dani) y manana 07:00 CrossFit (Coach Lucas). ¿Querés cancelar alguna?';
    case 'check_dues':
      return 'Tu cuota de este mes esta al dia ✅. Próximo vencimiento: dia 5 del mes que viene. Te recuerdo unos dias antes.';
    case 'pay_dues':
      return 'Te paso el link de MercadoPago para abonar la cuota: mp.li/box-caballito-pago. Cuando confirmes, te lo registro al instante.';
    default:
      return 'Hola, soy el asistente de Box Caballito 🏋️ Atendemos lun-vie 06:30-22:00 y sabados 09:00-13:00 en Av. Avellaneda 1245. ¿Querés reservar clase, ver tus reservas o consultar la cuota?';
  }
}
