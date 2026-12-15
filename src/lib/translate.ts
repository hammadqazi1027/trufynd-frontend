/**
 * FILE: web/src/lib/translate.ts
 * WHAT: Urdu-to-English translation via MyMemory API with local dictionary fallback.
 */
const MYMEMORY_ENDPOINT = 'https://api.mymemory.translated.net/get';

/**
 * Common Urdu property/car vocabulary. This is only a fallback for when the
 * translation service is unavailable; it is not a full translation model.
 */
const URDU_EN: Array<[string, string]> = [
  ['اسلام آباد', 'Islamabad'],
  ['راولپنڈی', 'Rawalpindi'],
  ['فیصل آباد', 'Faisalabad'],
  ['گوجرانوالہ', 'Gujranwala'],
  ['ایبٹ آباد', 'Abbottabad'],
  ['بہاولپور', 'Bahawalpur'],
  ['حیدرآباد', 'Hyderabad'],
  ['سیالکوٹ', 'Sialkot'],
  ['پشاور', 'Peshawar'],
  ['ملتان', 'Multan'],
  ['کوئٹہ', 'Quetta'],
  ['لاہور', 'Lahore'],
  ['کراچی', 'Karachi'],
  ['ٹیکسلا', 'Taxila'],
  ['ڈی ایچ اے', 'DHA'],
  ['بہریہ', 'Bahria'],
  ['گلبرگ', 'Gulberg'],
  ['جوہر ٹاؤن', 'Johar Town'],
  ['ماڈل ٹاؤن', 'Model Town'],
  ['کلفٹن', 'Clifton'],
  ['گلشن', 'Gulshan'],
  ['موٹر سائیکل', 'bike'],
  ['اپارٹمنٹ', 'apartment'],
  ['اپارٹمنٹس', 'apartments'],
  ['مربع فٹ', 'sq ft'],
  ['مربع گز', 'sq yd'],
  ['باتھ روم', 'bath'],
  ['سے کم', 'under'],
  ['کے نیچے', 'under'],
  ['کے قریب', 'near'],
  ['کے لیے', 'for'],
  ['فروخت', 'sale'],
  ['خریدنا', 'buy'],
  ['بیچنا', 'sell'],
  ['کرائے', 'rent'],
  ['کرایہ', 'rent'],
  ['رینٹ', 'rent'],
  ['خرید', 'buy'],
  ['گاڑیاں', 'cars'],
  ['گاڑی', 'car'],
  ['پلاٹس', 'plots'],
  ['پلاٹ', 'plot'],
  ['فلیٹس', 'flats'],
  ['فلیٹ', 'flat'],
  ['گھروں', 'houses'],
  ['گھر', 'house'],
  ['مکان', 'house'],
  ['زمین', 'land'],
  ['دکان', 'shop'],
  ['دفتر', 'office'],
  ['کار', 'car'],
  ['کمرے', 'beds'],
  ['کمرہ', 'bed'],
  ['بیڈ', 'bed'],
  ['باتھ', 'bath'],
  ['مارلہ', 'marla'],
  ['کنال', 'kanal'],
  ['مہینے', 'months'],
  ['مہینہ', 'month'],
  ['ماہ', 'month'],
  ['لاکھ', 'lakh'],
  ['کروڑ', 'crore'],
  ['ہزار', 'thousand'],
  ['قیمت', 'price'],
  ['بجٹ', 'budget'],
  ['علاقہ', 'area'],
  ['شہر', 'city'],
  ['پاکستان', 'Pakistan'],
  ['سیف', 'safe'],
  ['خطرناک', 'risky'],
  ['زیادہ', 'above'],
  ['کم', 'under'],
  ['قریب', 'near'],
  ['اور', 'and'],
  ['یا', 'or'],
  ['میں', 'in'],
  ['ایک', '1'],
  ['دو', '2'],
  ['تین', '3'],
  ['چار', '4'],
  ['پانچ', '5'],
  ['چھ', '6'],
  ['سات', '7'],
  ['آٹھ', '8'],
  ['نو', '9'],
  ['دس', '10'],
  ['گیارہ', '11'],
  ['بارہ', '12'],
  ['بیس', '20'],
];

const SORTED_URDU = [...URDU_EN].sort((a, b) => b[0].length - a[0].length);

function fallbackTranslate(text: string): string {
  let output = text;
  let hits = 0;
  for (const [urdu, english] of SORTED_URDU) {
    if (output.includes(urdu)) {
      output = output.split(urdu).join(` ${english} `);
      hits += 1;
    }
  }
  if (!hits) return '';
  return output
    .replace(/[۔،؟!]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function decodeEntities(value: string) {
  return value
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>');
}

export interface TranslationResult {
  text: string;
  translated: boolean;
  provider: 'MyMemory' | 'local-dictionary' | 'none';
}

export async function translateToEnglish(text: string, from: 'en' | 'ur'): Promise<TranslationResult> {
  const clean = text.trim();
  if (!clean || from === 'en') {
    return { text: clean, translated: false, provider: 'none' };
  }

  try {
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 8000);
    const response = await fetch(
      `${MYMEMORY_ENDPOINT}?q=${encodeURIComponent(clean)}&langpair=ur%7Cen`,
      { signal: controller.signal },
    );
    window.clearTimeout(timer);
    if (response.ok) {
      const data = (await response.json()) as {
        responseStatus?: number;
        quotaFinished?: boolean;
        responseData?: { translatedText?: string };
      };
      const translated = data.responseData?.translatedText;
      if (
        data.responseStatus === 200 &&
        !data.quotaFinished &&
        typeof translated === 'string' &&
        translated.trim() &&
        !/MYMEMORY WARNING|QUERY LENGTH LIMIT/i.test(translated)
      ) {
        let translatedText = decodeEntities(translated).trim();
        const monthInOriginal = /(?:ماہ|مہین|mahin|mahina|mahine|month)/i.test(clean);
        const marlaInOriginal = /(?:مارلہ|marla)/i.test(clean);
        if (monthInOriginal && !marlaInOriginal) {
          translatedText = translatedText.replace(/\bmarlas?\b/gi, 'months');
        }
        return {
          text: translatedText,
          translated: true,
          provider: 'MyMemory',
        };
      }
    }
  } catch {
    // Fall through to the local dictionary.
  }

  const fallback = fallbackTranslate(clean);
  if (fallback) {
    return { text: fallback, translated: true, provider: 'local-dictionary' };
  }
  return { text: clean, translated: false, provider: 'none' };
}
