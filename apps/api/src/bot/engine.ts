import { classifyIntentHeuristic, Intent } from '../intent/classifier';
import { generateBotReply } from '../llm/client';
import { store } from '../state/store';

export interface ProcessResult {
  botResponse: string;
  intent: Intent;
  escalated: boolean;
  latencyMs: number;
}

export async function processMessage(phone: string, message: string, memberName?: string): Promise<ProcessResult> {
  const start = Date.now();
  const intent = classifyIntentHeuristic(message);

  let convo = store.conversations.get(phone);
  if (!convo) {
    const member = store.members.get(phone);
    convo = {
      phone,
      memberName: memberName || member?.name,
      messages: [],
      status: 'active',
      startedAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    store.conversations.set(phone, convo);
    store.metrics.totalConversations++;
  }
  if (memberName && !convo.memberName) convo.memberName = memberName;

  convo.messages.push({ role: 'user', text: message, intent, ts: new Date().toISOString() });
  convo.lastIntent = intent;

  const history = convo.messages.slice(-6).map(m => ({
    role: (m.role === 'user' ? 'user' : 'assistant') as 'user' | 'assistant',
    content: m.text,
  }));

  const reply = await generateBotReply({ intent, conversationHistory: history, userMessage: message });

  convo.messages.push({ role: 'bot', text: reply, ts: new Date().toISOString() });
  convo.updatedAt = new Date().toISOString();

  const escalated = intent === 'injury_report';
  if (escalated) {
    convo.status = 'escalated';
    store.metrics.escalations++;
  } else {
    store.metrics.resolvedWithoutHuman++;
  }

  const latency = Date.now() - start;
  store.metrics.latencies.push(latency);
  if (store.metrics.latencies.length > 100) store.metrics.latencies.shift();

  return { botResponse: reply, intent, escalated, latencyMs: latency };
}
