// The family record. This is the only file to edit when a new person is confirmed.
//
// id       short, unique, never changed once published (links use it)
// name     { en, ur }   leave name out for someone known to exist but not yet named
// sex      'm' | 'f'
// parent   id of the blood parent already in the tree (null for the oldest ancestor)
// spouseOf id of the person they married, for husbands and wives
// late     true only when the family has said so
// facts    short lines: { k: 'work'|'study'|'place'|'service', en, ur }
// story    { en, ur }
// confirm  { en, ur }   something heard in the voice note that a relative should check
//
// This site is public: never put phone numbers or addresses of living people here.

export const SOURCE = 'farooq';

export const PEOPLE = [
  {
    id: 'khairati', sex: 'm', parent: null,
    name: { en: 'Khairati Khan', ur: 'خیراتی خان' },
    facts: [{ k: 'place', en: 'Village Shikarpur, District Gurgaon, India', ur: 'گاؤں شکارپور، ضلع گڑگاؤں، انڈیا' }],
    story: {
      en: 'The family begins with him. He lived in the village of Shikarpur and had six sons, whose families later settled in Pakistan.',
      ur: 'خاندان کا آغاز ان سے ہوتا ہے۔ وہ گاؤں شکارپور کے رہنے والے تھے۔ ان کے چھ بیٹے تھے جن کے خاندان بعد میں پاکستان میں آباد ہوئے۔',
    },
  },
  {
    id: 'rajmal', sex: 'm', parent: 'khairati', name: { en: 'Rajmal', ur: 'راج مل' },
    facts: [{ k: 'place', en: 'Family settled in Chak No. 770', ur: 'خاندان چک نمبر 770 میں آباد ہوا' }],
    story: { en: 'The eldest of the six brothers.', ur: 'چھ بھائیوں میں سب سے بڑے۔' },
    confirm: { en: 'The full name of Chak No. 770.', ur: 'چک نمبر 770 کا پورا نام۔' },
  },
  {
    id: 'khalil', sex: 'm', parent: 'khairati', late: true,
    name: { en: 'Subedar Major Khalil Ahmad Khan', ur: 'صوبیدار میجر خلیل احمد خان' },
    short: { en: 'Khalil Ahmad Khan', ur: 'خلیل احمد خان' },
    facts: [
      { k: 'service', en: 'Subedar Major', ur: 'صوبیدار میجر' },
      { k: 'place', en: 'Descendants live in Chak 681/22', ur: 'ان کی اولاد چک 681/22 میں رہتی ہے' },
    ],
    confirm: { en: 'The chak number. The recording is unclear at this point.', ur: 'چک کا نمبر۔ ریکارڈنگ یہاں صاف نہیں۔' },
  },
  {
    id: 'taj', sex: 'm', parent: 'khairati', name: { en: 'Subedar Taj Khan', ur: 'صوبیدار تاج خان' },
    short: { en: 'Taj Khan', ur: 'تاج خان' },
    facts: [
      { k: 'service', en: 'Subedar', ur: 'صوبیدار' },
      { k: 'work', en: 'Held the nambardari of the village', ur: 'گاؤں کی نمبرداری ان کے پاس تھی' },
      { k: 'place', en: 'Settled in Chak 16', ur: 'چک 16 میں آباد ہوئے' },
    ],
    confirm: { en: 'His rank (Subedar or Subedar Major) and the full name of Chak 16.', ur: 'ان کا عہدہ (صوبیدار یا صوبیدار میجر) اور چک 16 کا پورا نام۔' },
  },
  {
    id: 'shadi', sex: 'm', parent: 'khairati', name: { en: 'Shadi Khan', ur: 'شادی خان' },
    facts: [{ k: 'place', en: 'Family settled in Chak No. 770', ur: 'خاندان چک نمبر 770 میں آباد ہوا' }],
  },
  {
    id: 'subhan', sex: 'm', parent: 'khairati', name: { en: 'Subhan Khan', ur: 'سبحان خان' },
    facts: [{ k: 'place', en: 'Family settled in Chak No. 770', ur: 'خاندان چک نمبر 770 میں آباد ہوا' }],
  },
  {
    id: 'hussain', sex: 'm', parent: 'khairati', name: { en: 'Hussain Khan', ur: 'حسین خان' },
    facts: [
      { k: 'service', en: 'British Army, resigned as Naib Subedar', ur: 'برٹش آرمی، نائب صوبیدار کے عہدے سے استعفیٰ دیا' },
      { k: 'work', en: 'Teacher', ur: 'استاد' },
      { k: 'place', en: 'Family settled in Chak No. 770', ur: 'خاندان چک نمبر 770 میں آباد ہوا' },
    ],
    story: {
      en: 'He served in the British Army first, then left it and became a teacher. His son remembers him and Boori Begum as an ideal couple, extremely hardworking and well respected.',
      ur: 'پہلے فوج میں گئے، پھر استعفیٰ دے کر استاد بنے۔ ان کے بیٹے کے مطابق وہ اور بوری بیگم ایک مثالی جوڑا تھے، انتہائی محنتی اور باعزت۔',
    },
  },
  { id: 'boori', sex: 'f', spouseOf: 'hussain', name: { en: 'Boori Begum', ur: 'بوری بیگم' },
    story: { en: 'Mother of three sons and three daughters.', ur: 'تین بیٹوں اور تین بیٹیوں کی والدہ۔' } },

  {
    id: 'wali', sex: 'm', parent: 'hussain', name: { en: 'Dr. Wali Muhammad Khan', ur: 'ڈاکٹر ولی محمد خان' },
    short: { en: 'Dr. Wali Muhammad', ur: 'ڈاکٹر ولی محمد' },
    facts: [
      { k: 'study', en: 'PhD, Kharkov University', ur: 'پی ایچ ڈی، خارکوف یونیورسٹی' },
      { k: 'work', en: 'Professor, Agricultural (Zarai) University', ur: 'پروفیسر، زرعی یونیورسٹی' },
    ],
    story: {
      en: 'The eldest of the three brothers. His brother describes him as extremely hardworking, able and respected, and says he did a great deal for the community and for his students.',
      ur: 'تین بھائیوں میں سب سے بڑے۔ ان کے بھائی کے الفاظ میں انتہائی محنتی، لائق اور باعزت شخص، جنہوں نے برادری اور اپنے طلبہ کی بہت خدمت کی۔',
    },
  },
  {
    id: 'gulzar', sex: 'm', parent: 'hussain', name: { en: 'Chaudhry Gulzar Ahmad Khan', ur: 'چوہدری گلزار احمد خان' },
    short: { en: 'Ch. Gulzar Ahmad', ur: 'چوہدری گلزار احمد' },
    facts: [{ k: 'study', en: 'MA Persian, Oriental College Lahore', ur: 'ایم اے فارسی، اورینٹل کالج لاہور' }],
  },
  {
    id: 'farooq', sex: 'm', parent: 'hussain', name: { en: 'Lt. Col. (R) Farooq', ur: 'لیفٹیننٹ کرنل (ر) فاروق' },
    short: { en: 'Col. Farooq', ur: 'کرنل فاروق' },
    facts: [
      { k: 'service', en: 'Commissioned officer, retired as Lieutenant Colonel', ur: 'فوج میں کمیشن لیا، لیفٹیننٹ کرنل ریٹائر ہوئے' },
      { k: 'study', en: 'First class at City High School and Government College', ur: 'سٹی ہائی اسکول اور گورنمنٹ کالج سے فرسٹ کلاس' },
    ],
    story: {
      en: 'He topped his middle school, passed matric and intermediate in first class, and then joined the army. The history on this tree comes from his New Year message to the family.',
      ur: 'مڈل میں اسکول ٹاپ کیا، میٹرک اور انٹرمیڈیٹ فرسٹ کلاس میں پاس کیا، پھر فوج میں گئے۔ اس درخت کی تاریخ ان کے نئے سال کے پیغام سے لی گئی ہے۔',
    },
  },
  {
    id: 'rabia', sex: 'f', parent: 'hussain', name: { en: 'Rabia Begum', ur: 'رابعہ بیگم' },
    story: {
      en: 'The eldest of the three sisters. Her brother calls her and Muhammad Khan an ideal couple who raised their children very well.',
      ur: 'تین بہنوں میں سب سے بڑی۔ ان کے بھائی کے مطابق وہ اور محمد خان ایک مثالی جوڑا تھے جنہوں نے بچوں کی بہت اچھی تربیت کی۔',
    },
    confirm: { en: 'Whether there are more sons than the four named here.', ur: 'کیا یہاں درج چار بیٹوں کے علاوہ اور بیٹے بھی ہیں۔' },
  },
  { id: 'mkhan', sex: 'm', spouseOf: 'rabia', name: { en: 'Muhammad Khan', ur: 'محمد خان' } },
  {
    id: 'sakina', sex: 'f', parent: 'hussain', name: { en: 'Sakina', ur: 'سکینہ' },
    facts: [{ k: 'place', en: 'Family lives in Faisalabad', ur: 'خاندان فیصل آباد میں رہتا ہے' }],
  },
  {
    id: 'nooruddin', sex: 'm', spouseOf: 'sakina', late: true, name: { en: 'Nooruddin', ur: 'نورالدین' },
    facts: [{ k: 'work', en: 'Teacher', ur: 'استاد' }, { k: 'study', en: 'FSc', ur: 'ایف ایس سی' }],
    story: { en: 'He died at an early age.', ur: 'کم عمری میں وفات پا گئے۔' },
  },
  {
    id: 'hajra', sex: 'f', parent: 'hussain', name: { en: 'Hajra', ur: 'ہاجرہ' },
    story: {
      en: 'The youngest of the three sisters. She has two sons and six daughters, all married and settled.',
      ur: 'تین بہنوں میں سب سے چھوٹی۔ ان کے دو بیٹے اور چھ بیٹیاں ہیں، سب شادی شدہ اور اپنے گھروں میں آباد۔',
    },
  },
  {
    id: 'pervez', sex: 'm', spouseOf: 'hajra', name: { en: 'Muhammad Akhtar Pervez', ur: 'محمد اختر پرویز' },
    facts: [{ k: 'work', en: 'Headmaster, middle school', ur: 'ہیڈ ماسٹر، مڈل اسکول' }, { k: 'study', en: 'Master’s and MEd', ur: 'ماسٹرز اور ایم ایڈ' }],
  },

  { id: 'usman', sex: 'm', parent: 'rabia', name: { en: 'Usman', ur: 'عثمان' }, story: { en: 'The eldest son.', ur: 'سب سے بڑے بیٹے۔' } },
  { id: 'khalid', sex: 'm', parent: 'rabia', name: { en: 'Khalid', ur: 'خالد' } },
  { id: 'akmal', sex: 'm', parent: 'rabia', name: { en: 'Akmal', ur: 'اکمل' } },
  { id: 'arif', sex: 'm', parent: 'rabia', name: { en: 'Arif', ur: 'عارف' } },
  { id: 'rabia-d1', sex: 'f', parent: 'rabia' },
  { id: 'rabia-d2', sex: 'f', parent: 'rabia' },

  { id: 'zafar', sex: 'm', parent: 'sakina', late: true, name: { en: 'Zafar Iqbal', ur: 'ظفر اقبال' } },
  {
    id: 'muzar', sex: 'm', parent: 'sakina', name: { en: 'Muzar Iqbal', ur: 'مظہر اقبال' },
    facts: [{ k: 'place', en: 'Faisalabad', ur: 'فیصل آباد' }],
    confirm: { en: 'The spelling of his name. The recording is unclear.', ur: 'نام کا درست املا۔ ریکارڈنگ صاف نہیں۔' },
  },

  { id: 'hajra-s1', sex: 'm', parent: 'hajra' },
  { id: 'hajra-s2', sex: 'm', parent: 'hajra' },
  { id: 'hajra-d1', sex: 'f', parent: 'hajra' },
  { id: 'hajra-d2', sex: 'f', parent: 'hajra' },
  { id: 'hajra-d3', sex: 'f', parent: 'hajra' },
  { id: 'hajra-d4', sex: 'f', parent: 'hajra' },
  { id: 'hajra-d5', sex: 'f', parent: 'hajra' },
  { id: 'hajra-d6', sex: 'f', parent: 'hajra' },

  { id: 'faizan', sex: 'm', parent: 'usman', name: { en: 'Faizan', ur: 'فیضان' }, story: { en: 'He started this family tree.', ur: 'اس شجرے کا آغاز انہوں نے کیا۔' } },
];
