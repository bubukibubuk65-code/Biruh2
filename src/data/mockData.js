// Application configuration, educational content, and guided assistant rules for BIRUH (ብሩህ).

export const homeCards = [
  { id: 'report', screen: 'report', icon: 'FileWarning' },
  { id: 'findHelp', screen: 'findHelp', icon: 'HeartHandshake' },
  { id: 'record', screen: 'record', icon: 'Lock' },
  { id: 'learn', screen: 'learn', icon: 'BookOpen' },
  { id: 'silenceBreaker', screen: 'silenceBreaker', icon: 'Sparkles' },
  { id: 'neighbourSafe', screen: 'neighbourSafe', icon: 'Users' },
];

export const REPORT_TYPES = [
  { id: 'typePhysical', key: 'typePhysical' },
  { id: 'typeThreats', key: 'typeThreats' },
  { id: 'typeSexual', key: 'typeSexual' },
  { id: 'typeEmotional', key: 'typeEmotional' },
  { id: 'typeEconomic', key: 'typeEconomic' },
  { id: 'typeOther', key: 'typeOther' },
];

export const WHEN_OPTIONS = ['whenToday', 'whenThisWeek', 'whenThisMonth', 'whenLonger'];

export const SAFE_OPTIONS = ['safeYes', 'safeNo', 'safeUnsure'];

export const CONTACT_WHO = ['contactSelf', 'contactTrusted', 'contactService', 'contactNone'];

export const CONTACT_HOW = ['contactHowCall', 'contactHowSms', 'contactHowInPerson', 'contactHowApp'];

export const REGIONS = [
  'regionAddis',
  'regionOromia',
  'regionAmhara',
  'regionTigray',
  'regionSomali',
  'regionAfari',
  'regionOther',
];

export const CONSENT_LEVELS = [
  { id: 'consentAnonymous', noteKey: 'consentAnonymousNote' },
  { id: 'consentConfidential', noteKey: 'consentConfidentialNote' },
  { id: 'consentShare', noteKey: 'consentShareNote' },
];

export const REPORT_STEPS = ['type', 'when', 'safe', 'contact', 'location', 'consent'];

// Honest case lifecycle stages distinguishing local state from connected service state.
export const CASE_STATUS_STAGES = [
  { id: 'local_draft', labelKey: 'stageLocalDraft', descKey: 'stageLocalDraftDesc' },
  { id: 'locally_saved', labelKey: 'stageLocallySaved', descKey: 'stageLocallySavedDesc' },
  { id: 'submitted_remote', labelKey: 'stageSubmittedRemote', descKey: 'stageSubmittedRemoteDesc' },
  { id: 'received_authorized', labelKey: 'stageReceivedAuthorized', descKey: 'stageReceivedAuthorizedDesc' },
  { id: 'awaiting_confirmation', labelKey: 'stageAwaitingConfirmation', descKey: 'stageAwaitingConfirmationDesc' },
];

// Multilingual rule-based assistant matching (English + Amharic keywords).
export const CHAT_RULES = [
  {
    match: ['what counts', 'gbv', 'violence mean', 'definition', 'ጥቃት', 'ምን', 'ዓይነት'],
    answerKey: 'cardWhatGbvBody',
    actionScreen: 'learn',
  },
  {
    match: ['right', 'law', 'legal', 'allowed', 'መብት', 'ሕግ', 'ፍርድ'],
    answerKey: 'cardRightsBody',
    actionScreen: 'findHelp',
  },
  {
    match: ['where', 'help', 'service', 'shelter', 'police', 'hospital', 'report', 'እርዳታ', 'ፖሊስ', 'ሆስፒታል', 'መጠለያ', 'የት'],
    answerKey: 'cardWhereHelpBody',
    actionScreen: 'findHelp',
  },
  {
    match: ['friend', 'sister', 'someone', 'help her', 'neighbour', 'neighbor', 'ጓደኛ', 'እህት', 'ጎረቤት'],
    answerKey: 'cardHelpFriendBody',
    actionScreen: 'neighbourSafe',
  },
  {
    match: ['evidence', 'record', 'photo', 'audio', 'vault', 'proof', 'ማስረጃ', 'ቀረጻ', 'ድምፅ', 'ፎቶ'],
    answerKey: 'assistantEvidenceReply',
    actionScreen: 'record',
  },
  {
    match: ['safe', 'hurt', 'danger', 'now', 'emergency', 'አደጋ', 'አሁን', 'ድረሱ'],
    answerKey: 'cardWhereHelpBody',
    actionScreen: 'findHelp',
  },
];

export const URGENT_WORDS = [
  'hurt',
  'danger',
  'now',
  'kill',
  'hit',
  'bleeding',
  'threat',
  'weapon',
  'አደጋ',
  'መታኝ',
  'ደም',
  'ሊገድለኝ',
  'ዛቻ',
];

export const CHAT_FALLBACK = 'chatFallback';

export const LEARN_CARDS = [
  { id: 'c1', titleKey: 'cardWhatGbv', bodyKey: 'cardWhatGbvBody' },
  { id: 'c2', titleKey: 'cardRights', bodyKey: 'cardRightsBody' },
  { id: 'c3', titleKey: 'cardWhereHelp', bodyKey: 'cardWhereHelpBody' },
  { id: 'c4', titleKey: 'cardHelpFriend', bodyKey: 'cardHelpFriendBody' },
];

export const SILENCE_BREAKER_AFFIRMATIONS = [
  {
    id: 'a1',
    en: 'You deserve to feel safe in your home, your community, and your body.',
    am: 'በቤትዎ፣ በማኅበረሰብዎ እና በሰውነትዎ ውስጥ ደህንነት እንዲሰማዎት ይገባዎታል።',
  },
  {
    id: 'a2',
    en: 'Your voice matters. What happened to you is never your fault.',
    am: 'ድምፅዎ ዋጋ አለው። የደረሰብዎት ነገር በፍጹም የእርስዎ ስህተት አይደለም።',
  },
  {
    id: 'a3',
    en: 'You are not alone. Support services and people who care exist across Ethiopia.',
    am: 'ብቻዎን አይደሉም። በመላው ኢትዮጵያ የሚረዱ አገልግሎቶች እና የሚያስቡ ሰዎች አሉ።',
  },
  {
    id: 'a4',
    en: 'You decide your own pace. Seeking information is already a strong step.',
    am: 'ፍጥነትዎን የሚወስኑት እርስዎ ነዎት። መረጃ መፈለግ በራሱ ጠንካራ እርምጃ ነው።',
  },
  {
    id: 'a5',
    en: 'Your boundaries, dignity, and future belong to you.',
    am: 'ድንበርዎ፣ ክብርዎ እና የወደፊት ሕይወትዎ የእርስዎ ናቸው።',
  },
];

export const SILENCE_BREAKER_TOPICS = [
  {
    id: 'dignity',
    titleEn: 'Your Dignity & Worth',
    titleAm: 'ክብርዎ እና ዋጋዎ',
    bodyEn:
      'No one has the right to humiliate, control, or harm you. Respect is not something you have to earn—it is your human right.',
    bodyAm:
      'ማንም ሰው ሊያዋርድዎት፣ ሊቆጣጠርዎት ወይም ሊጎዳዎት መብት የለውም። ክብር ሰብዓዊ መብትዎ ነው።',
  },
  {
    id: 'boundaries',
    titleEn: 'Healthy Boundaries',
    titleAm: 'ጤናማ ድንበሮች',
    bodyEn:
      'Saying no to unwanted touch, threats, financial control, or insults is healthy and valid. Fear and intimidation are not part of care.',
    bodyAm:
      'ያልተፈለገ ንክኪ፣ ማስፈራሪያ፣ የገንዘብ ቁጥጥር ወይም ስድብን «አይሆንም» ማለት ትክክለኛ መብት ነው።',
  },
  {
    id: 'choices',
    titleEn: 'Small Safe Steps',
    titleAm: 'አነስተኛ ደህንነታዊ እርምጃዎች',
    bodyEn:
      'You do not have to decide everything today. You can speak to 7711 just to ask questions, save notes privately, or plan with a trusted person.',
    bodyAm:
      'ሁሉንም ነገር ዛሬ መወሰን አያስፈልግም። ጥያቄ ለመጠየቅ 7711 መደወል፣ ማስታወሻ በግል ማስቀመጥ ወይም ከታመነ ሰው ጋር ማቀድ ይችላሉ።',
  },
];
