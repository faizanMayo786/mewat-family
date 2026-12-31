const S = {
  en: {
    title: 'Mewat Family', tagline: 'The family of Khairati Khan, village Shikarpur',
    search: 'Find a name', noResult: 'No one by that name yet.', tree: 'Tree', list: 'List', story: 'Story', whole: 'Whole tree', zoomIn: 'Zoom in', zoomOut: 'Zoom out',
    hint: 'Tap a name to open it. Drag to turn the tree.', close: 'Close',
    gen: (n) => `Generation ${n}`, late: 'Late', marriedInto: (n) => `Married to ${n}`,
    lineTitle: (n) => `${n}’s line to the root`, you: 'here', family: 'Family',
    father: 'Father', mother: 'Mother', husband: 'Husband', wife: 'Wife', sons: 'Sons', daughters: 'Daughters', brothers: 'Brothers', sisters: 'Sisters',
    son: 'Son', daughter: 'Daughter', relOf: (r, n) => `${r} of ${n}`,
    contact: 'Contact', whatsapp: 'WhatsApp', call: 'Call', noContact: 'No contact number added.',
    gens: 'Generations', genName: ['Eldest ancestor', 'Children', 'Grandchildren', 'Great-grandchildren'], missing: (n) => (n === 1 ? '+ 1 name to add' : `+ ${n} names to add`),
    confirm: 'To confirm', add: 'Add a family member', edit: 'Correct or add details', undo: 'Remove my change', undoSure: 'Tap again to remove', local: 'Only on this device until you send it',
    addName: { m: 'Add son’s name', f: 'Add daughter’s name' }, unnamed: { m: 'Son, name not known yet', f: 'Daughter, name not known yet' },
    unnamedNote: 'The family has told us this person exists, but not the name. If you know it, please add it.', giveName: 'Add the name',
    plus: (n) => `Add family of ${n}`, share: 'Share this person',
    who: (n) => `Who are you adding to ${n}?`, sName: 'What is the name?', sMore: 'A little about them', sContact: 'How can family reach them?', sCheck: 'Is this right?',
    nameEn: 'Name in English', nameUr: 'Name in Urdu', optional: 'optional', isLate: 'This person has passed away',
    born: 'Year of birth', place: 'Where they live or lived', work: 'Work or education', note: 'Something to remember them by', phone: 'WhatsApp or phone number',
    phoneNote: 'The number stays on this device and inside the link you send. It is not published on the website. Ask the person first.',
    back: 'Back', next: 'Next', save: 'Add to the tree', saveEdit: 'Save', needName: 'Please write a name in English or Urdu.', step: (a, b) => `Step ${a} of ${b}`,
    added: (n) => `${n} is on the tree on this device.`, sendNow: 'Send to family', notSaved: 'This browser would not store the change. Send it now, or it will be lost.',
    pending: (n) => `${n} to send`,
    sendTitle: 'Send your additions', sendBody: 'Your additions are only on this device. Send the link to Faizan so they can be put on the website for everyone.',
    sendWa: 'Send on WhatsApp', copy: 'Copy link', copied: 'Copied', copyFail: 'Select the link and copy it.', hasPhone: 'This link contains a phone number. Send it only to people you trust.',
    waText: 'Assalam o alaikum. I have added to our family tree. Please open this link:',
    inTitle: 'Someone sent you family additions', inBody: 'Put these people on the tree on this device?', inYes: 'Put them on the tree', inNo: 'Not now', inBad: 'This link could not be read. Ask for it to be sent again.',
    storyTitle: 'Where we come from', storyBy: 'From the New Year 2027 message of Lt. Col. (R) Farooq, son of Hussain Khan',
    storyParas: [
      'Our family begins with Khairati Khan, who lived in the village of Shikarpur in District Gurgaon, India. He had six sons: Rajmal, Khalil Ahmad Khan, Taj Khan, Shadi Khan, Subhan Khan and Hussain Khan.',
      'In Pakistan the brothers’ families settled in different villages. Khalil Ahmad Khan’s descendants live in Chak 681/22, Taj Khan settled in Chak 16, and the other four families settled in Chak No. 770.',
      'Hussain Khan and Boori Begum had three sons and three daughters. Their children, grandchildren and great-grandchildren are the branches you see here.',
    ],
    storyAsk: 'His request to the young generation: meet each other and travel. When you come to Lahore, meet the family in Lahore. When you go to Faisalabad, meet them there. When you go to the village, meet them there too.',
    storyPray: 'May Allah keep this family joined together and help all its members move forward side by side.',
    storyCheck: 'Some village numbers and spellings were hard to hear in the recording. They are marked “To confirm” on each person.',
    noGl: 'This device cannot show the 3D tree, so here is the family as a list.', langBtn: 'اردو',
    and: 'and', skip: 'Go to the family list',
  },
  ur: {
    title: 'میوات فیملی', tagline: 'خیراتی خان کا خاندان، گاؤں شکارپور',
    search: 'نام تلاش کریں', noResult: 'اس نام کا کوئی فرد ابھی درج نہیں۔', tree: 'درخت', list: 'فہرست', story: 'کہانی', whole: 'پورا درخت', zoomIn: 'قریب', zoomOut: 'دور',
    hint: 'نام پر ٹچ کریں۔ گھمانے کے لیے انگلی پھیریں۔', close: 'بند کریں',
    gen: (n) => `نسل ${n}`, late: 'مرحوم', lateF: 'مرحومہ', marriedInto: (n) => `شریکِ حیات: ${n}`,
    lineTitle: (n) => `${n} سے جڑ تک`, you: 'یہاں', family: 'خاندان',
    father: 'والد', mother: 'والدہ', husband: 'شوہر', wife: 'اہلیہ', sons: 'بیٹے', daughters: 'بیٹیاں', brothers: 'بھائی', sisters: 'بہنیں',
    son: 'بیٹا', daughter: 'بیٹی', relOf: (r, n) => `${r}، ${n}`,
    contact: 'رابطہ', whatsapp: 'واٹس ایپ', call: 'کال', noContact: 'رابطہ نمبر درج نہیں۔',
    gens: 'نسلیں', genName: ['جدِ امجد', 'بیٹے بیٹیاں', 'پوتے نواسے', 'پڑپوتے پڑنواسے'], missing: (n) => `+ ${n} نام درکار`,
    confirm: 'تصدیق درکار', add: 'خاندان کا فرد شامل کریں', edit: 'درستی یا مزید معلومات', undo: 'میری تبدیلی ہٹائیں', undoSure: 'ہٹانے کے لیے دوبارہ ٹچ کریں', local: 'بھیجنے تک صرف اسی فون پر ہے',
    addName: { m: 'بیٹے کا نام لکھیں', f: 'بیٹی کا نام لکھیں' }, unnamed: { m: 'بیٹا، نام معلوم نہیں', f: 'بیٹی، نام معلوم نہیں' },
    unnamedNote: 'خاندان نے بتایا ہے کہ یہ فرد موجود ہے مگر نام نہیں بتایا۔ آپ کو معلوم ہو تو لکھ دیں۔', giveName: 'نام لکھیں',
    plus: (n) => `${n} کے خاندان میں شامل کریں`, share: 'یہ فرد شیئر کریں',
    who: (n) => `${n} کے ساتھ کس کو شامل کرنا ہے؟`, sName: 'نام کیا ہے؟', sMore: 'ان کے بارے میں کچھ', sContact: 'خاندان ان سے کیسے رابطہ کرے؟', sCheck: 'کیا یہ درست ہے؟',
    nameEn: 'نام انگریزی میں', nameUr: 'نام اردو میں', optional: 'اختیاری', isLate: 'ان کا انتقال ہو چکا ہے',
    born: 'پیدائش کا سال', place: 'رہائش', work: 'کام یا تعلیم', note: 'ان کی کوئی یاد', phone: 'واٹس ایپ یا فون نمبر',
    phoneNote: 'نمبر صرف اسی فون پر اور آپ کے بھیجے ہوئے لنک میں رہے گا۔ ویب سائٹ پر شائع نہیں ہوگا۔ پہلے ان سے اجازت لیں۔',
    back: 'پیچھے', next: 'آگے', save: 'درخت میں شامل کریں', saveEdit: 'محفوظ کریں', needName: 'براہِ کرم انگریزی یا اردو میں نام لکھیں۔', step: (a, b) => `مرحلہ ${a} از ${b}`,
    added: (n) => `${n} اس فون پر درخت میں شامل ہو گئے۔`, sendNow: 'خاندان کو بھیجیں', notSaved: 'اس براؤزر نے تبدیلی محفوظ نہیں کی۔ ابھی بھیج دیں ورنہ ختم ہو جائے گی۔',
    pending: (n) => `${n} بھیجنے ہیں`,
    sendTitle: 'اپنے اضافے بھیجیں', sendBody: 'آپ کے اضافے صرف اس فون پر ہیں۔ یہ لنک فیضان کو بھیجیں تاکہ وہ سب کے لیے ویب سائٹ پر آ سکیں۔',
    sendWa: 'واٹس ایپ پر بھیجیں', copy: 'لنک کاپی کریں', copied: 'کاپی ہو گیا', copyFail: 'لنک کو منتخب کر کے کاپی کریں۔', hasPhone: 'اس لنک میں فون نمبر ہے۔ صرف قابلِ اعتماد لوگوں کو بھیجیں۔',
    waText: 'السلام علیکم۔ میں نے اپنے خاندانی درخت میں اضافہ کیا ہے۔ یہ لنک کھولیں:',
    inTitle: 'آپ کو خاندان کے نئے نام بھیجے گئے ہیں', inBody: 'کیا انہیں اس فون پر درخت میں شامل کریں؟', inYes: 'درخت میں شامل کریں', inNo: 'ابھی نہیں', inBad: 'یہ لنک پڑھا نہیں جا سکا۔ دوبارہ منگوائیں۔',
    storyTitle: 'ہم کہاں سے آئے', storyBy: 'لیفٹیننٹ کرنل (ر) فاروق ولد حسین خان کے نئے سال 2027 کے پیغام سے',
    storyParas: [
      'ہمارے خاندان کا آغاز خیراتی خان سے ہوتا ہے جو انڈیا کے ضلع گڑگاؤں کے گاؤں شکارپور میں رہتے تھے۔ ان کے چھ بیٹے تھے: راج مل، خلیل احمد خان، تاج خان، شادی خان، سبحان خان اور حسین خان۔',
      'پاکستان میں بھائیوں کے خاندان مختلف دیہات میں آباد ہوئے۔ خلیل احمد خان کی اولاد چک 681/22 میں رہتی ہے، تاج خان چک 16 میں آباد ہوئے، اور باقی چار خاندان چک نمبر 770 میں۔',
      'حسین خان اور بوری بیگم کے تین بیٹے اور تین بیٹیاں تھیں۔ ان کی اولاد، پوتے نواسے اور آگے کی نسل وہ شاخیں ہیں جو آپ یہاں دیکھ رہے ہیں۔',
    ],
    storyAsk: 'نوجوان نسل سے ان کی گزارش: آپس میں ملیں جلیں اور سفر کریں۔ لاہور آئیں تو لاہور والوں سے ملیں، فیصل آباد جائیں تو وہاں ملیں، گاؤں جائیں تو وہاں بھی ملیں۔',
    storyPray: 'اللہ تعالیٰ اس خاندان کو آپس میں جوڑے رکھے اور سب کو مل جل کر آگے بڑھنے کی توفیق دے۔',
    storyCheck: 'ریکارڈنگ میں کچھ چک نمبر اور نام صاف نہیں تھے۔ ایسے افراد پر ”تصدیق درکار“ لکھا ہے۔',
    noGl: 'یہ فون تھری ڈی درخت نہیں دکھا سکتا، اس لیے خاندان کی فہرست حاضر ہے۔', langBtn: 'English',
    and: 'اور', skip: 'خاندان کی فہرست پر جائیں',
  },
};

let lang = 'en';
try { if (localStorage.getItem('mewat-family.lang') === 'ur') lang = 'ur'; } catch { /* private mode */ }
export const getLang = () => lang;
export function setLang(l) { lang = l; try { localStorage.setItem('mewat-family.lang', l); } catch { /* private mode */ } }
export const t = (k, ...a) => { const v = S[lang][k] ?? S.en[k]; return typeof v === 'function' ? v(...a) : v; };
export const pick = (o) => (o ? o[lang] || o.en || o.ur || '' : '');
export const other = (o) => (o ? (lang === 'en' ? o.ur : o.en) || '' : '');
export const fullName = (p) => (p.name ? pick(p.name) : t('unnamed')[p.sex]);
export const tagName = (p) => (p.name ? pick(p.short || p.name) : t('addName')[p.sex]);
export const lateWord = (p) => (p.sex === 'f' && S[lang].lateF) || t('late');
export const S_KEYS = [Object.keys(S.en), Object.keys(S.ur)];
