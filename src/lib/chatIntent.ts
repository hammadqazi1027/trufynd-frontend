/**
 * FILE: web/src/lib/chatIntent.ts
 * WHAT: Detects greetings/thanks/help messages so they do not run a listing search.
 */
const SALAM = /^(assalam|assalamualaikum|assalam o alaikum|assalamu alaikum|assalam aleikum|salam|salaam|سلام|السلام علیکم)( there| bhai| ji| everyone| trufynd| agent)*$/;
const GREETING = /^(hi+|hello+|hey+|hola|good (morning|afternoon|evening|night)|kya haal hai|kaise ho|kaisi ho|ہیلو|سلام)( there| everyone| trufynd| agent| bhai| ji)*$/;
const THANKS = /^(thanks|thank you|thank u|thx|ty|shukriya|shukria|jazakallah|جزاک اللہ|شکریہ)( so much| a lot| bhai| ji)*$/;
const HELP = /^(help|help me|what can you do|how can you help|how does this work|what do you do|kya kar sakte ho|madad|مدد)$/;
const IDENTITY = /^(who are you|what are you|tum kaun ho|aap kaun hain|kaun ho)$/;

function normalize(text: string) {
  return text
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

const SEARCH_HINT =
  'Try “3 bed house in F-8 under 5 crore”, “flats for rent in Islamabad”, or “cars under 40 lakh”. You can type or use the mic in English or Urdu.';

export function chatIntentReply(text: string): string | null {
  const clean = normalize(text);
  if (!clean) return null;

  if (SALAM.test(clean)) {
    return `Wa Alaikum Assalam! I'm Agent Trufynd. Tell me what you're looking for — ${SEARCH_HINT}`;
  }
  if (GREETING.test(clean)) {
    return `Hello! I'm Agent Trufynd. Tell me what you're looking for — ${SEARCH_HINT}`;
  }
  if (THANKS.test(clean)) {
    return "You're welcome! Ask me anytime if you want to search another area, compare a price, or read a trust report.";
  }
  if (HELP.test(clean)) {
    return `I can search Zameen, PakWheels and OLX for properties and cars, explain the five-part trust score, and find listings by city, sector, type or budget. ${SEARCH_HINT}`;
  }
  if (IDENTITY.test(clean)) {
    return "I'm Agent Trufynd — a conversational search assistant for Pakistan's marketplaces. I don't contact sellers or handle payments; I help you search listings and read the trust report. " + SEARCH_HINT;
  }
  return null;
}
