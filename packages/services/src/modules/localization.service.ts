import {
  connectToDatabase,
  LanguageModel,
  RegionalSettingsModel,
  UserLanguagePreferenceModel,
  LocalizedContentModel,
} from '@nexus/db';
import {
  LanguageRecord,
  RegionalSettingsRecord,
  SupportedLanguageCode,
} from '@nexus/types';

// =========================================================================
// 1. Initial Master Configuration Records (8 Indian + 8 International)
// =========================================================================
export const SEED_LANGUAGES: LanguageRecord[] = [
  // Indian Regional
  {
    code: 'en-IN',
    name: 'English (India)',
    nativeName: 'English (India)',
    direction: 'ltr',
    enabled: true,
    isDefault: true,
    supportedRegions: ['IN', 'GLOBAL'],
    speechLocale: 'en-IN',
    voiceName: 'en-IN-Standard-A',
  },
  {
    code: 'ta-IN',
    name: 'Tamil',
    nativeName: 'தமிழ்',
    direction: 'ltr',
    enabled: true,
    isDefault: false,
    supportedRegions: ['IN'],
    speechLocale: 'ta-IN',
    voiceName: 'ta-IN-Standard-A',
  },
  {
    code: 'hi-IN',
    name: 'Hindi',
    nativeName: 'हिन्दी',
    direction: 'ltr',
    enabled: true,
    isDefault: false,
    supportedRegions: ['IN'],
    speechLocale: 'hi-IN',
    voiceName: 'hi-IN-Standard-A',
  },
  {
    code: 'te-IN',
    name: 'Telugu',
    nativeName: 'తెలుగు',
    direction: 'ltr',
    enabled: true,
    isDefault: false,
    supportedRegions: ['IN'],
    speechLocale: 'te-IN',
    voiceName: 'te-IN-Standard-A',
  },
  {
    code: 'ml-IN',
    name: 'Malayalam',
    nativeName: 'മലയാളം',
    direction: 'ltr',
    enabled: true,
    isDefault: false,
    supportedRegions: ['IN'],
    speechLocale: 'ml-IN',
    voiceName: 'ml-IN-Standard-A',
  },
  {
    code: 'kn-IN',
    name: 'Kannada',
    nativeName: 'ಕನ್ನಡ',
    direction: 'ltr',
    enabled: true,
    isDefault: false,
    supportedRegions: ['IN'],
    speechLocale: 'kn-IN',
    voiceName: 'kn-IN-Standard-A',
  },
  {
    code: 'bn-IN',
    name: 'Bengali',
    nativeName: 'বাংলা',
    direction: 'ltr',
    enabled: true,
    isDefault: false,
    supportedRegions: ['IN'],
    speechLocale: 'bn-IN',
    voiceName: 'bn-IN-Standard-A',
  },
  {
    code: 'mr-IN',
    name: 'Marathi',
    nativeName: 'मराठी',
    direction: 'ltr',
    enabled: true,
    isDefault: false,
    supportedRegions: ['IN'],
    speechLocale: 'mr-IN',
    voiceName: 'mr-IN-Standard-A',
  },
  // International
  {
    code: 'en-US',
    name: 'English (US)',
    nativeName: 'English (US)',
    direction: 'ltr',
    enabled: true,
    isDefault: false,
    supportedRegions: ['US', 'GLOBAL'],
    speechLocale: 'en-US',
    voiceName: 'en-US-Standard-C',
  },
  {
    code: 'en-GB',
    name: 'English (UK)',
    nativeName: 'English (UK)',
    direction: 'ltr',
    enabled: true,
    isDefault: false,
    supportedRegions: ['GB', 'GLOBAL'],
    speechLocale: 'en-GB',
    voiceName: 'en-GB-Standard-B',
  },
  {
    code: 'ar',
    name: 'Arabic',
    nativeName: 'العربية',
    direction: 'rtl',
    enabled: true,
    isDefault: false,
    supportedRegions: ['AE', 'GLOBAL'],
    speechLocale: 'ar-XA',
    voiceName: 'ar-XA-Standard-A',
  },
  {
    code: 'fr',
    name: 'French',
    nativeName: 'Français',
    direction: 'ltr',
    enabled: true,
    isDefault: false,
    supportedRegions: ['EU', 'GLOBAL'],
    speechLocale: 'fr-FR',
    voiceName: 'fr-FR-Standard-A',
  },
  {
    code: 'de',
    name: 'German',
    nativeName: 'Deutsch',
    direction: 'ltr',
    enabled: true,
    isDefault: false,
    supportedRegions: ['EU', 'GLOBAL'],
    speechLocale: 'de-DE',
    voiceName: 'de-DE-Standard-A',
  },
  {
    code: 'es',
    name: 'Spanish',
    nativeName: 'Español',
    direction: 'ltr',
    enabled: true,
    isDefault: false,
    supportedRegions: ['US', 'EU', 'GLOBAL'],
    speechLocale: 'es-ES',
    voiceName: 'es-ES-Standard-A',
  },
  {
    code: 'ja',
    name: 'Japanese',
    nativeName: '日本語',
    direction: 'ltr',
    enabled: true,
    isDefault: false,
    supportedRegions: ['GLOBAL'],
    speechLocale: 'ja-JP',
    voiceName: 'ja-JP-Standard-A',
  },
  {
    code: 'zh',
    name: 'Chinese (Simplified)',
    nativeName: '简体中文',
    direction: 'ltr',
    enabled: true,
    isDefault: false,
    supportedRegions: ['GLOBAL'],
    speechLocale: 'cmn-CN',
    voiceName: 'cmn-CN-Standard-A',
  },
];

export const SEED_REGIONS: RegionalSettingsRecord[] = [
  {
    regionCode: 'IN',
    name: 'India',
    defaultLanguage: 'en-IN',
    supportedLanguages: [
      'en-IN',
      'ta-IN',
      'hi-IN',
      'te-IN',
      'ml-IN',
      'kn-IN',
      'bn-IN',
      'mr-IN',
    ],
    currency: 'INR',
    currencySymbol: '₹',
    dateFormat: 'DD/MM/YYYY',
    numberFormat: 'en-IN',
    taxRateDefault: 12,
    timeZone: 'Asia/Kolkata',
    isActive: true,
  },
  {
    regionCode: 'US',
    name: 'United States',
    defaultLanguage: 'en-US',
    supportedLanguages: ['en-US', 'es'],
    currency: 'USD',
    currencySymbol: '$',
    dateFormat: 'MM/DD/YYYY',
    numberFormat: 'en-US',
    taxRateDefault: 7,
    timeZone: 'America/New_York',
    isActive: true,
  },
  {
    regionCode: 'GB',
    name: 'United Kingdom',
    defaultLanguage: 'en-GB',
    supportedLanguages: ['en-GB'],
    currency: 'GBP',
    currencySymbol: '£',
    dateFormat: 'DD/MM/YYYY',
    numberFormat: 'en-GB',
    taxRateDefault: 20,
    timeZone: 'Europe/London',
    isActive: true,
  },
  {
    regionCode: 'AE',
    name: 'United Arab Emirates',
    defaultLanguage: 'ar',
    supportedLanguages: ['ar', 'en-US'],
    currency: 'AED',
    currencySymbol: 'د.إ',
    dateFormat: 'DD/MM/YYYY',
    numberFormat: 'ar-AE',
    taxRateDefault: 5,
    timeZone: 'Asia/Dubai',
    isActive: true,
  },
  {
    regionCode: 'EU',
    name: 'European Union',
    defaultLanguage: 'fr',
    supportedLanguages: ['fr', 'de', 'es', 'en-GB'],
    currency: 'EUR',
    currencySymbol: '€',
    dateFormat: 'DD/MM/YYYY',
    numberFormat: 'de-DE',
    taxRateDefault: 19,
    timeZone: 'Europe/Paris',
    isActive: true,
  },
];

// =========================================================================
// 2. Comprehensive Core UI Translations (Dictionaries)
// =========================================================================
export const UI_TRANSLATIONS: Record<string, Record<string, string>> = {
  'nav.shop': {
    'en-IN': 'Shop',
    'ta-IN': 'ஷாப்பிங்',
    'hi-IN': 'खरीदें',
    'te-IN': 'షాపింగ్',
    'ml-IN': 'ഷോപ്പിംഗ്',
    'kn-IN': 'ಶಾಪಿಂಗ್',
    'bn-IN': 'কেনাকাটা',
    'mr-IN': 'खरेदी',
    ar: 'تسوق',
    fr: 'Boutique',
    de: 'Einkaufen',
    es: 'Tienda',
    ja: 'ショップ',
    zh: '商店',
  },
  'nav.collections': {
    'en-IN': 'Collections',
    'ta-IN': 'தொகுப்புகள்',
    'hi-IN': 'कलेक्शन',
    'te-IN': 'సేకరణలు',
    'ml-IN': 'ശേഖരങ്ങൾ',
    'kn-IN': 'ಸಂಗ್ರಹಗಳು',
    'bn-IN': 'সংগ্রহ',
    'mr-IN': 'संग्रह',
    ar: 'المجموعات',
    fr: 'Collections',
    de: 'Kollektionen',
    es: 'Colecciones',
    ja: 'コレクション',
    zh: '系列',
  },
  'nav.cart': {
    'en-IN': 'Shopping Bag',
    'ta-IN': 'பை',
    'hi-IN': 'शॉपिंग बैग',
    'te-IN': 'షాపింగ్ బ్యాగ్',
    'ml-IN': 'ഷോപ്പിംഗ് ബാഗ്',
    'kn-IN': 'ಶಾಪಿಂಗ್ ಬ್ಯಾಗ್',
    'bn-IN': 'শপিং ব্যাগ',
    'mr-IN': 'शॉपिंग बॅग',
    ar: 'حقيبة التسوق',
    fr: 'Panier',
    de: 'Warenkorb',
    es: 'Bolsa de compras',
    ja: 'ショッピングバッグ',
    zh: '购物袋',
  },
  'nav.wishlist': {
    'en-IN': 'Wishlist',
    'ta-IN': 'விருப்பப்பட்டியல்',
    'hi-IN': 'विशलिस्ट',
    'te-IN': 'కోరికల జాబితా',
    'ml-IN': 'ആഗ്രഹപ്പട്ടിക',
    'kn-IN': 'ಇಷ್ಟಪಟ್ಟಿ',
    'bn-IN': 'পছন্দের তালিকা',
    'mr-IN': 'आवडते',
    ar: 'قائمة الرغبات',
    fr: 'Liste d’envies',
    de: 'Wunschliste',
    es: 'Lista de deseos',
    ja: 'ウィッシュリスト',
    zh: '愿望清单',
  },
  'product.listen': {
    'en-IN': 'Listen in English',
    'ta-IN': 'தமிழில் கேட்கவும்',
    'hi-IN': 'हिन्दी में सुनें',
    'te-IN': 'తెలుగులో వినండి',
    'ml-IN': 'മലയാളത്തിൽ കേൾക്കുക',
    'kn-IN': 'ಕನ್ನಡದಲ್ಲಿ ಕೇಳಿ',
    'bn-IN': 'বাংলায় শুনুন',
    'mr-IN': 'मराठीत ऐका',
    ar: 'استمع باللغة العربية',
    fr: 'Écouter en français',
    de: 'Auf Deutsch anhören',
    es: 'Escuchar en español',
    ja: '日本語で聴く',
    zh: '用中文聆听',
  },
  'product.addToBag': {
    'en-IN': 'Add to Shopping Bag',
    'ta-IN': 'பையில் சேர்க்கவும்',
    'hi-IN': 'बैग में जोड़ें',
    'te-IN': 'బ్యాగ్‌కు జోడించండి',
    'ml-IN': 'ബാഗിലേക്ക് ചേർക്കുക',
    'kn-IN': 'ಬ್ಯಾಗ್ಗೆ ಸೇರಿಸಿ',
    'bn-IN': 'ব্যাগে যোগ করুন',
    'mr-IN': 'बॅगमध्ये जोडा',
    ar: 'أضف إلى حقيبة التسوق',
    fr: 'Ajouter au panier',
    de: 'In den Warenkorb',
    es: 'Añadir a la bolsa',
    ja: 'バッグに追加',
    zh: '加入购物袋',
  },
  'voice.listening': {
    'en-IN': 'Listening... Speak your request',
    'ta-IN': 'கேட்கிறது... உங்கள் தேவையை கூறவும்',
    'hi-IN': 'सुन रहे हैं... कृपया बोलें',
    'te-IN': 'వింటున్నాము... మీ అభ్యర్థన చెప్పండి',
    'ml-IN': 'കേൾക്കുന്നു... ദയവായി പറയുക',
    'kn-IN': 'ಕೇಳುತ್ತಿದ್ದೇವೆ... ದಯವಿಟ್ಟು ಮಾತನಾಡಿ',
    'bn-IN': 'শুনছি... আপনার অনুরোধ বলুন',
    'mr-IN': 'ऐकत आहे... कृपया बोला',
    ar: 'جارٍ الاستماع... يرجى التحدث',
    fr: 'À l’écoute... Parlez maintenant',
    de: 'Zuhören... Bitte sprechen',
    es: 'Escuchando... Hable ahora',
    ja: '聞き取り中... 話してください',
    zh: '正在聆听... 请说话',
  },
  'voice.micPrompt': {
    'en-IN': 'Search with voice or assistant',
    'ta-IN': 'குரல் மூலம் தேடுங்கள்',
    'hi-IN': 'आवाज़ से खोजें',
    'te-IN': 'వాయిస్‌తో వెతకండి',
    'ml-IN': 'വോയ്‌സ് വഴി തിരയുക',
    'kn-IN': 'ಧ್ವನಿ ಮೂಲಕ ಹುಡುಕಿ',
    'bn-IN': 'কণ্ঠ দিয়ে খুঁজুন',
    'mr-IN': 'आवाजाने शोधा',
    ar: 'ابحث بالصوت أو المساعد',
    fr: 'Recherche vocale',
    de: 'Sprachsuche',
    es: 'Búsqueda por voz',
    ja: '音声で検索',
    zh: '语音搜索',
  },
  'checkout.placeOrder': {
    'en-IN': 'Confirm & Place Order',
    'ta-IN': 'ஆர்டரை உறுதிப்படுத்துங்கள்',
    'hi-IN': 'ऑर्डर की पुष्टि करें',
    'te-IN': 'ఆర్డర్‌ను నిర్ధారించండి',
    'ml-IN': 'ഓർഡർ സ്ഥിരീകരിക്കുക',
    'kn-IN': 'ಆರ್ಡರ್ ದೃಢೀಕರಿಸಿ',
    'bn-IN': 'অর্ডার নিশ্চিত করুন',
    'mr-IN': 'ऑर्डर निश्चित करा',
    ar: 'تأكيد وإتمام الطلب',
    fr: 'Confirmer la commande',
    de: 'Bestellung bestätigen',
    es: 'Confirmar pedido',
    ja: '注文を確定する',
    zh: '确认并下单',
  },
  'cart.empty': {
    'en-IN': 'Your shopping bag is empty.',
    'ta-IN': 'உங்கள் ஷாப்பிங் பை காலியாக உள்ளது.',
    'hi-IN': 'आपका शॉपिंग बैग खाली है।',
    'te-IN': 'మీ షాపింగ్ బ్యాగ్ ఖాళీగా ఉంది.',
    'ml-IN': 'നിങ്ങളുടെ ഷോപ്പിംഗ് ബാഗ് ശൂന്യമാണ്.',
    'kn-IN': 'ನಿಮ್ಮ ಶಾಪಿಂಗ್ ಬ್ಯಾಗ್ ಖಾಲಿಯಾಗಿದೆ.',
    'bn-IN': 'আপনার শপিং ব্যাগ খালি।',
    'mr-IN': 'तुमची शॉपिंग बॅग रिकामी आहे.',
    ar: 'حقيبة التسوق الخاصة بك فارغة.',
    fr: 'Votre panier est vide.',
    de: 'Ihr Warenkorb ist leer.',
    es: 'Su bolsa de compras está vacía.',
    ja: 'ショッピングバッグは空です。',
    zh: '您的购物袋是空的。',
  },
};

export class LocalizationService {
  /**
   * Seed / Sync Languages and Regions in MongoDB
   */
  static async seedDefaults() {
    await connectToDatabase();

    // 1. Seed Languages
    const langCount = await LanguageModel.countDocuments();
    if (langCount === 0) {
      await LanguageModel.insertMany(SEED_LANGUAGES);
    } else {
      // Ensure missing seeds are upserted
      for (const lang of SEED_LANGUAGES) {
        await LanguageModel.updateOne(
          { code: lang.code },
          { $setOnInsert: lang },
          { upsert: true }
        );
      }
    }

    // 2. Seed Regions
    const regionCount = await RegionalSettingsModel.countDocuments();
    if (regionCount === 0) {
      await RegionalSettingsModel.insertMany(SEED_REGIONS);
    } else {
      for (const reg of SEED_REGIONS) {
        await RegionalSettingsModel.updateOne(
          { regionCode: reg.regionCode },
          { $setOnInsert: reg },
          { upsert: true }
        );
      }
    }
  }

  /**
   * Get all active languages, optionally filtered by regionCode
   */
  static async getLanguages(regionCode?: string): Promise<LanguageRecord[]> {
    await connectToDatabase();
    await this.seedDefaults();

    let query: Record<string, any> = { enabled: true };
    if (regionCode) {
      const region = await RegionalSettingsModel.findOne({
        regionCode: regionCode.toUpperCase(),
        isActive: true,
      }).lean<any>();

      if (region && region.supportedLanguages?.length) {
        query.code = { $in: region.supportedLanguages };
      }
    }

    const docs = await LanguageModel.find(query).sort({ isDefault: -1, name: 1 }).lean();
    return docs as unknown as LanguageRecord[];
  }

  /**
   * Get all active regions
   */
  static async getRegions(): Promise<RegionalSettingsRecord[]> {
    await connectToDatabase();
    await this.seedDefaults();

    const docs = await RegionalSettingsModel.find({ isActive: true })
      .sort({ regionCode: 1 })
      .lean();
    return docs as unknown as RegionalSettingsRecord[];
  }

  /**
   * Get a specific region by code
   */
  static async getRegionByCode(code: string): Promise<RegionalSettingsRecord | null> {
    await connectToDatabase();
    const clean = code.toUpperCase();
    let reg = await RegionalSettingsModel.findOne({ regionCode: clean, isActive: true }).lean();
    if (!reg) {
      reg = await RegionalSettingsModel.findOne({ regionCode: 'IN' }).lean();
    }
    return reg as RegionalSettingsRecord | null;
  }

  /**
   * Get user language & voice preferences
   */
  static async getUserPreferences(userId: string) {
    await connectToDatabase();
    const pref = await UserLanguagePreferenceModel.findOne({ userId }).lean();
    if (pref) return pref;

    // Default fallback
    return {
      userId,
      preferredLanguage: 'en-IN',
      preferredRegion: 'IN',
      preferredVoice: 'en-IN-Standard-A',
      speechLanguage: 'en-IN',
      playbackSpeed: 1.0,
      voiceEnabled: true,
    };
  }

  /**
   * Save user language & voice preferences
   */
  static async saveUserPreferences(userId: string, data: Partial<any>) {
    await connectToDatabase();
    const updated = await UserLanguagePreferenceModel.findOneAndUpdate(
      { userId },
      {
        $set: {
          ...data,
          updatedAt: new Date(),
        },
      },
      { upsert: true, new: true }
    );
    return updated;
  }

  /**
   * Currency formatter according to Region & Locale
   */
  static formatCurrency(
    amountPaise: number,
    regionCode = 'IN',
    overrideCurrency?: string
  ): string {
    const rupees = amountPaise / 100;
    const cleanRegion = regionCode.toUpperCase();

    if (cleanRegion === 'IN' || overrideCurrency === 'INR') {
      return `₹${rupees.toLocaleString('en-IN', {
        minimumFractionDigits: rupees % 1 === 0 ? 0 : 2,
        maximumFractionDigits: 2,
      })}`;
    }

    if (cleanRegion === 'US' || overrideCurrency === 'USD') {
      return `$${rupees.toLocaleString('en-US', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      })}`;
    }

    if (cleanRegion === 'GB' || overrideCurrency === 'GBP') {
      return `£${rupees.toLocaleString('en-GB', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      })}`;
    }

    if (cleanRegion === 'AE' || overrideCurrency === 'AED') {
      return `${rupees.toLocaleString('ar-AE', {
        minimumFractionDigits: 2,
      })} د.إ`;
    }

    if (cleanRegion === 'EU' || overrideCurrency === 'EUR') {
      return `€${rupees.toLocaleString('de-DE', {
        minimumFractionDigits: 2,
      })}`;
    }

    return `₹${rupees.toLocaleString('en-IN')}`;
  }

  /**
   * Format date according to Region & Locale
   */
  static formatDate(date: Date | string, regionCode = 'IN', locale = 'en-IN'): string {
    const d = typeof date === 'string' ? new Date(date) : date;
    const cleanRegion = regionCode.toUpperCase();

    if (cleanRegion === 'US') {
      return d.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      });
    }

    return d.toLocaleDateString(locale || 'en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  }

  /**
   * Translate a UI key using in-memory dictionary or DB
   */
  static translateUiKey(key: string, languageCode = 'en-IN'): string {
    const entry = UI_TRANSLATIONS[key];
    if (!entry) return key;

    // Check exact match (e.g. 'ta-IN')
    if (entry[languageCode]) return entry[languageCode];

    // Check language prefix (e.g. 'ta' from 'ta-IN')
    const prefix = languageCode.split('-')[0];
    if (entry[prefix]) return entry[prefix];

    // Fallback to English
    return entry['en-IN'] || entry['en-US'] || Object.values(entry)[0] || key;
  }

  /**
   * Get all UI translation strings for a language
   */
  static getUiBundle(languageCode = 'en-IN'): Record<string, string> {
    const bundle: Record<string, string> = {};
    for (const key of Object.keys(UI_TRANSLATIONS)) {
      bundle[key] = this.translateUiKey(key, languageCode);
    }
    return bundle;
  }
}
