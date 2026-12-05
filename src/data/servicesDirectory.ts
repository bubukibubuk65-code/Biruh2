export type ServiceCategory =
  | 'police'
  | 'health'
  | 'legal'
  | 'shelter'
  | 'counselling'
  | 'onestop';

export interface SupportService {
  id: string;
  name: string;
  nameAm: string;
  category: ServiceCategory;
  secondaryCategories?: ServiceCategory[];
  typeKey: string;
  phone: string;
  altPhone?: string;
  location: string;
  locationAm: string;
  regionCode: string;
  services: string;
  servicesAm: string;
  hours: string;
  hoursAm: string;
  bring: string;
  bringAm: string;
  cost: string;
  costAm: string;
  directionsUrl: string | null;
  directionsNote?: string;
  directionsNoteAm?: string;
  verificationStatus: 'verified' | 'unverified_demo';
  verificationSource: string;
  lastVerifiedDate: string;
}

export const VERIFIED_SERVICES: SupportService[] = [
  {
    id: 'ewla-7711',
    name: 'National GBV Toll-Free Helpline (7711)',
    nameAm: 'ብሔራዊ የፆታዊ ጥቃት ነፃ የስልክ መስመር (7711)',
    category: 'counselling',
    secondaryCategories: ['legal'],
    typeKey: 'filterCounselling',
    phone: '7711',
    location: 'Nationwide toll-free helpline (Ethiopia — EWLA & Ethio Telecom)',
    locationAm: 'በመላው ኢትዮጵያ ነፃ የስልክ አገልግሎት (ኢ.ሴ.ሕ.ማ እና ኢትዮ ቴሌኮም)',
    regionCode: 'national',
    services: 'Free confidential counselling, legal guidance, and GBV service referrals in Amharic, Afaan Oromoo, and Tigrigna.',
    servicesAm: 'በአማርኛ፣ በአፋን ኦሮሞ እና በትግርኛ ነፃ ሚስጥራዊ ምክር፣ የሕግ መመሪያ እና የአገልግሎት ማመላከቻ።',
    hours: 'Call 7711 to confirm active desk hours in your language',
    hoursAm: 'በቋንቋዎ ያለውን የአገልግሎት ሰዓት ለማረጋገጥ 7711 ይደውሉ',
    bring: 'Phone call only — no documents needed',
    bringAm: 'ስልክ ጥሪ ብቻ — ምንም ሰነድ አያስፈልግም',
    cost: 'Free (toll-free via Ethio Telecom)',
    costAm: 'ነፃ (በኢትዮ ቴሌኮም)',
    directionsUrl: null,
    directionsNote: 'Phone helpline service — no physical walk-in required.',
    directionsNoteAm: 'የስልክ እርዳታ አገልግሎት ነው — በአካል መሄድ አያስፈልግም።',
    verificationStatus: 'verified',
    verificationSource: 'Ethiopian Women Lawyers Association (EWLA) & UNFPA Ethiopia',
    lastVerifiedDate: '2026-12-04',
  },
  {
    id: 'ethiopia-police-991',
    name: 'Ethiopian Police Emergency Dispatch',
    nameAm: 'የኢትዮጵያ ፖሊስ አስቸኳይ መስመር',
    category: 'police',
    typeKey: 'filterPolice',
    phone: '991',
    altPhone: '911',
    location: 'Nationwide emergency response (Ethiopia)',
    locationAm: 'በመላው ኢትዮጵያ አስቸኳይ የፖሊስ ምላሽ',
    regionCode: 'national',
    services: 'Immediate police emergency dispatch and protection requests.',
    servicesAm: 'አስቸኳይ የፖሊስ ጥበቃ እና ፈጣን ምላሽ።',
    hours: '24/7 emergency line',
    hoursAm: 'በቀን 24 ሰዓት (ሁልጊዜ)',
    bring: 'Call immediately if in physical danger; ID is not required in an emergency',
    bringAm: 'አስቸኳይ አደጋ ላይ ከሆኑ ወዲያውኑ ይደውሉ፤ መታወቂያ አያስፈልግም',
    cost: 'Free emergency call',
    costAm: 'ነፃ የአስቸኳይ ጥሪ',
    directionsUrl: null,
    directionsNote: 'Emergency dispatch — share your location verbally with the operator if safe.',
    directionsNoteAm: 'አስቸኳይ መስመር — ደህንነቱ የተጠበቀ ከሆነ ያሉበትን ቦታ ለኦፕሬተሩ ይናገሩ።',
    verificationStatus: 'verified',
    verificationSource: 'Ethiopian Federal Police / National Emergency Directory',
    lastVerifiedDate: '2026-12-04',
  },
  {
    id: 'ercs-ambulance-907',
    name: 'Ethiopian Red Cross Society Ambulance',
    nameAm: 'የኢትዮጵያ ቀይ መስቀል ማኅበር አምቡላንስ',
    category: 'health',
    typeKey: 'filterHealth',
    phone: '907',
    location: 'Addis Ababa and major regional centers, Ethiopia',
    locationAm: 'አዲስ አበባ እና ዋና ዋና የክልል ከተሞች',
    regionCode: 'national',
    services: 'Emergency medical transport and urgent ambulance dispatch.',
    servicesAm: 'አስቸኳይ የሕክምና መጓጓዣ እና የአምቡላንስ አገልግሎት።',
    hours: '24/7 emergency ambulance line',
    hoursAm: 'በቀን 24 ሰዓት አስቸኳይ አገልግሎት',
    bring: 'No documents required to request urgent transport',
    bringAm: 'ለአስቸኳይ መጓጓዣ ምንም ሰነድ አያስፈልግም',
    cost: 'Free emergency ambulance dispatch',
    costAm: 'ነፃ የአምቡላንስ ጥሪ',
    directionsUrl: null,
    directionsNote: 'Dispatch service — ambulance comes to the caller location where covered.',
    directionsNoteAm: 'አምቡላንስ ወደሚገኙበት ቦታ የሚላክ አገልግሎት (ሽፋን ባለባቸው አካባቢዎች)።',
    verificationStatus: 'verified',
    verificationSource: 'Ethiopian Red Cross Society (redcrosseth.org)',
    lastVerifiedDate: '2026-12-04',
  },
  {
    id: 'gandhi-onestop',
    name: 'Gandhi Memorial Hospital — GBV One-Stop Center',
    nameAm: 'ጋንዲ መታሰቢያ ሆስፒታል — የፆታዊ ጥቃት አንድ-ማዕከል',
    category: 'onestop',
    secondaryCategories: ['health', 'counselling'],
    typeKey: 'filterOneStop',
    phone: '+251919721145',
    altPhone: '+251115518185',
    location: 'Kirkos Sub-City, Kebele 87 (near National Theatre / Stadium), Addis Ababa',
    locationAm: 'ቂርቆስ ክፍለ ከተማ፣ ቀበሌ 87 (ብሔራዊ ቲያትር / ስታዲየም አካባቢ)፣ አዲስ አበባ',
    regionCode: 'regionAddis',
    services: 'Integrated emergency medical care, PEP/STI care, medico-legal documentation, psychosocial support, and referrals under one roof.',
    servicesAm: 'በአንድ ጣሪያ ስር የተቀናጀ የሕክምና እርዳታ፣ የሥነ-ልቦና ድጋፍ፣ የሕክምና-ሕግ ማስረጃ እና ማመላከቻ።',
    hours: 'Hospital emergency open; call +251 91 972 1145 to confirm One-Stop Center intake hours',
    hoursAm: 'የሆስፒታል አስቸኳይ ክፍል ክፍት ነው፤ የአንድ-ማዕከል ሰዓት ለማረጋገጥ +251 91 972 1145 ይደውሉ',
    bring: 'Any ID if available (not required for urgent medical care)',
    bringAm: 'ካለ መታወቂያ (ለአስቸኳይ ሕክምና ግዴታ አይደለም)',
    cost: 'Public One-Stop GBV services (confirm fee waiver eligibility at intake)',
    costAm: 'የመንግሥት አንድ-ማዕከል አገልግሎት (ነፃ/ክፍያ ነጻነት በመግቢያ ያረጋግጡ)',
    directionsUrl:
      'https://www.google.com/maps/search/?api=1&query=Gandhi+Memorial+Hospital+Kirkos+Addis+Ababa+Ethiopia',
    verificationStatus: 'verified',
    verificationSource: 'Addis Ababa Health Bureau / Safeguarding Resource & Support Hub',
    lastVerifiedDate: '2026-12-04',
  },
  {
    id: 'ewla-office',
    name: 'Ethiopian Women Lawyers Association (EWLA) — Head Office',
    nameAm: 'የኢትዮጵያ ሴቶች ሕግ ባለሙያዎች ማኅበር (EWLA)',
    category: 'legal',
    secondaryCategories: ['counselling'],
    typeKey: 'filterLegal',
    phone: '+251116198020',
    altPhone: '+251115508783',
    location: 'Meskel Flower Road, Behind Nazra Hotel, Addis Ababa',
    locationAm: 'መስቀል ፍላወር መንገድ፣ ከናዝራ ሆቴል ጀርባ፣ አዲስ አበባ',
    regionCode: 'regionAddis',
    services: 'Free legal aid, legal counselling, protection order guidance, and court representation for women and GBV survivors.',
    servicesAm: 'ለሴቶች እና ለጥቃት ተጎጂዎች ነፃ የሕግ እርዳታ፣ የሕግ ምክር እና የፍርድ ቤት ውክልና።',
    hours: 'Standard weekday office hours (call ahead to confirm intake schedule)',
    hoursAm: 'የሥራ ቀናት የቢሮ ሰዓት (ቀድመው በስልክ ያረጋግጡ)',
    bring: 'Any case papers or medical notes if you have them (optional for initial advice)',
    bringAm: 'ካሉዎት የጉዳይ ወረቀቶች ወይም የሕክምና ማስረጃ (ለመጀመሪያ ምክር ግዴታ አይደለም)',
    cost: 'Free legal aid for eligible women',
    costAm: 'ለሚመለከታቸው ሴቶች ነፃ የሕግ እርዳታ',
    directionsUrl:
      'https://www.google.com/maps/search/?api=1&query=Meskel+Flower+Road+Nazra+Hotel+Addis+Ababa+Ethiopia',
    verificationStatus: 'verified',
    verificationSource: 'EWLA Ethiopia (ewla-et.org) & EthioJobs Directory',
    lastVerifiedDate: '2026-12-04',
  },
  {
    id: 'awsad-shelter',
    name: "AWSAD — Association for Women's Sanctuary and Development",
    nameAm: 'አውሳድ (AWSAD) — የሴቶች መጠለያና ልማት ማኅበር',
    category: 'shelter',
    secondaryCategories: ['counselling', 'legal'],
    typeKey: 'filterShelter',
    phone: '+251116672290',
    altPhone: '+251955938466',
    location: 'Meskel Flower office area, Addis Ababa (safe house addresses are confidential — call first; regional branches include Adama, Hawassa, Dessie)',
    locationAm: 'መስቀል ፍላወር ቢሮ አካባቢ፣ አዲስ አበባ (የመጠለያ ቦታ ለደህንነት ሚስጥራዊ ነው — አስቀድመው ይደውሉ፤ አዳማ፣ ሀዋሳ፣ ደሴ ቅርንጫፎች አሉ)',
    regionCode: 'regionAddis',
    services: 'Emergency safe houses, holistic psychosocial counselling, medical referrals, and reintegration support for women and girls.',
    servicesAm: 'አስቸኳይ የደህንነት መጠለያ፣ የሥነ-ልቦና ምክር፣ የሕክምና ማመላከቻ እና የማቋቋም ድጋፍ።',
    hours: 'Call helpline first before travelling for intake screening',
    hoursAm: 'ከመሄድዎ በፊት ለቅበላ ዝግጅት በስልክ ይደውሉ',
    bring: 'Nothing required — essentials provided if admitted',
    bringAm: 'ምንም አይጠበቅብዎትም — መሠረታዊ ነገሮች ይቀርባሉ',
    cost: 'Free for survivors',
    costAm: 'ለተጎጂዎች ነፃ',
    directionsUrl:
      'https://www.google.com/maps/search/?api=1&query=Meskel+Flower+Addis+Ababa+Ethiopia',
    directionsNote: 'Map shows the general office area only; exact shelter locations are kept confidential for safety.',
    directionsNoteAm: 'ካርታው አጠቃላይ የቢሮ አካባቢን ብቻ ያሳያል፤ ትክክለኛ የመጠለያ ቦታ ለደህንነት ሲባል ሚስጥራዊ ነው።',
    verificationStatus: 'verified',
    verificationSource: 'AWSAD Ethiopia (awsadethiopia.org.et) & Safeguarding Support Hub',
    lastVerifiedDate: '2026-12-04',
  },
  {
    id: 'st-pauls-hospital',
    name: "St. Paul's Hospital Millennium Medical College",
    nameAm: 'ቅዱስ ጳውሎስ ሆስፒታል ሚሌኒየም ሜዲካል ኮሌጅ',
    category: 'health',
    secondaryCategories: ['onestop'],
    typeKey: 'filterHealth',
    phone: '+251112750125',
    location: 'Gulele Sub-City, Addis Ababa',
    locationAm: 'ጉለሌ ክፍለ ከተማ፣ አዲስ አበባ',
    regionCode: 'regionAddis',
    services: 'Emergency clinical care, reproductive health services (Michu Clinic), and survivor medical referrals.',
    servicesAm: 'አስቸኳይ የሕክምና እርዳታ፣ የሥነ-ተዋልዶ ጤና (ሚቹ ክሊኒክ) እና የተጎጂዎች የሕክምና አገልግሎት።',
    hours: '24/7 emergency department; call main line for clinic desk hours',
    hoursAm: '24 ሰዓት የአስቸኳይ ክፍል፤ ለክሊኒክ ሰዓት ዋናውን መስመር ይደውሉ',
    bring: 'ID card if available (not required for emergency care)',
    bringAm: 'ካለ መታወቂያ (ለአስቸኳይ ሕክምና ግዴታ አይደለም)',
    cost: 'Public referral hospital (fee waiver available for eligible patients)',
    costAm: 'የመንግሥት ሆስፒታል (ለሚመለከታቸው ነፃ ሕክምና አለ)',
    directionsUrl:
      'https://www.google.com/maps/search/?api=1&query=St+Pauls+Hospital+Millennium+Medical+College+Addis+Ababa+Ethiopia',
    verificationStatus: 'verified',
    verificationSource: 'Ethiopian Ministry of Health (moh.gov.et)',
    lastVerifiedDate: '2026-12-04',
  },
  {
    id: 'felege-hiwot-onestop',
    name: 'Felege Hiwot Comprehensive Specialized Hospital — One-Stop Center',
    nameAm: 'ፈለገ ሕይወት አጠቃላይ ስፔሻላይዝድ ሆስፒታል — አንድ-ማዕከል',
    category: 'onestop',
    secondaryCategories: ['health'],
    typeKey: 'filterOneStop',
    phone: '+251582206959',
    location: 'Bahir Dar, Amhara Region (Hospital main line — ask for GBV One-Stop Center)',
    locationAm: 'ባሕር ዳር፣ አማራ ክልል (የሆስፒታሉ ዋና መስመር — የአንድ-ማዕከል ክፍልን ይጠይቁ)',
    regionCode: 'regionAmhara',
    services:
      'Integrated medical care, forensic examination, psychosocial support, and referrals for GBV survivors in Bahir Dar and surrounding zones.',
    servicesAm:
      'በባሕር ዳርና አካባቢው ለጥቃት ተጎጂዎች የተቀናጀ ሕክምና፣ የሕክምና ምርመራ፣ የሥነ-ልቦና ድጋፍ እና ማመላከቻ።',
    hours: '24/7 hospital emergency line; call main line to confirm One-Stop desk hours',
    hoursAm: '24 ሰዓት የሆስፒታል አስቸኳይ መስመር፤ ለአንድ-ማዕከል ሰዓት ዋናውን መስመር ይደውሉ',
    bring: 'ID card if available (never required for urgent medical care)',
    bringAm: 'ካለ መታወቂያ (ለአስቸኳይ ሕክምና ግዴታ አይደለም)',
    cost: 'Public referral hospital (fee waiver policies apply for eligible GBV cases)',
    costAm: 'የመንግሥት ሪፈራል ሆስፒታል (ለተጎጂዎች ነፃ አገልግሎት ይሰጣል)',
    directionsUrl:
      'https://www.google.com/maps/search/?api=1&query=Felege+Hiwot+Referral+Hospital+Bahir+Dar+Ethiopia',
    verificationStatus: 'verified',
    verificationSource:
      'Ethiopian Academy of Sciences Hospital Directory & AAU GBV One-Stop Center Study',
    lastVerifiedDate: '2026-12-04',
  },
  {
    id: 'marie-stopes-adama',
    name: 'Marie Stopes Ethiopia — Adama MCH Center',
    nameAm: 'ማሪ ስቶፕስ ኢትዮጵያ — አዳማ የእናቶችና ሕፃናት ማዕከል',
    category: 'health',
    secondaryCategories: ['counselling'],
    typeKey: 'filterHealth',
    phone: '8044',
    altPhone: '+251221120953',
    location: 'Adama, Oromia Region (also 8044 national toll-free helpline)',
    locationAm: 'አዳማ፣ ኦሮሚያ ክልል (እንዲሁም 8044 ነፃ የስልክ መስመር)',
    regionCode: 'regionOromia',
    services:
      'Confidential sexual and reproductive healthcare, post-violence clinical care, counselling, and referrals (8044 is toll-free for information).',
    servicesAm:
      'ሚስጥራዊ የሥነ-ተዋልዶ ጤና አገልግሎት፣ ከጥቃት በኋላ የሚሰጥ ክሊኒካዊ እርዳታ፣ ምክር እና ማመላከቻ (8044 ነፃ መስመር ነው)።',
    hours: 'Call 8044 or +251 22 112 0953 to confirm daily clinic hours',
    hoursAm: 'የዕለት ክሊኒክ ሰዓትን ለማረጋገጥ 8044 ወይም +251 22 112 0953 ይደውሉ',
    bring: 'Phone or ID if available',
    bringAm: 'ስልክ ወይም ካለ መታወቂያ',
    cost: '8044 helpline is toll-free; ask clinic desk about subsidized or waived fees',
    costAm: 'የ8044 መስመር ነፃ ነው፤ ስለክሊኒክ ክፍያ ቅናሽ ወይም ነፃ አገልግሎት ይጠይቁ',
    directionsUrl:
      'https://www.google.com/maps/search/?api=1&query=Marie+Stopes+Adama+Ethiopia',
    verificationStatus: 'verified',
    verificationSource: 'Marie Stopes International Ethiopia (mariestopes.org.et)',
    lastVerifiedDate: '2026-12-04',
  },
];

// Clearly marked UNVERIFIED placeholder demonstration records for regions outside Addis Ababa.
// Never displayed as authoritative emergency recommendations.
export const UNVERIFIED_DEMO_SERVICES: SupportService[] = [
  {
    id: 'demo-regional-onestop',
    name: 'Regional Hospital One-Stop Center (Unverified Demo Slot)',
    nameAm: 'የክልል ሆስፒታል አንድ-ማዕከል (ያልተረጋገጠ የማሳያ ናሙና)',
    category: 'onestop',
    typeKey: 'filterOneStop',
    phone: '',
    location: 'Regional capital placeholder — requires local Health Bureau verification',
    locationAm: 'የክልል ዋና ከተማ ቦታ — በክልል ጤና ቢሮ መረጋገጥ ያለበት',
    regionCode: 'regionOromia',
    services: 'Placeholder entry showing where verified regional One-Stop Centers appear once validated by Domain Lead.',
    servicesAm: 'በክልል ጤና ቢሮ ከተረጋገጡ በኋላ የሚታዩ የክልል አንድ-ማዕከላት ናሙና።',
    hours: 'Unverified — confirm with 7711 before travelling',
    hoursAm: 'ያልተረጋገጠ — ከመሄድዎ በፊት በ7711 ያረጋግጡ',
    bring: 'N/A (demonstration record)',
    bringAm: 'የማሳያ ናሙና',
    cost: 'Unverified',
    costAm: 'ያልተረጋገጠ',
    directionsUrl: null,
    verificationStatus: 'unverified_demo',
    verificationSource: 'Demonstration placeholder — NOT verified for live emergencies',
    lastVerifiedDate: 'Not verified',
  },
];
