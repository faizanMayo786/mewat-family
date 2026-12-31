const S = {
  en: {
    title: 'Mewat Family', famOf: (n) => `${n}’s family`, famPart: (n) => `Part of ${n}’s family`,
    search: 'Find a name', noResult: 'No one by that name yet.', tree: 'Tree', list: 'List', story: 'Story', whole: 'Whole tree', zoomIn: 'Zoom in', zoomOut: 'Zoom out',
    hint: 'Tap a name to open it. Drag to turn the tree.', close: 'Close',
    gen: (n) => `Generation ${n}`, late: 'Late', marriedInto: (n) => `Married to ${n}`,
    lineTitle: (n) => `${n}’s line to the root`, you: 'here', family: 'Family',
    father: 'Father', mother: 'Mother', husband: 'Husband', wife: 'Wife', sons: 'Sons', daughters: 'Daughters', brothers: 'Brothers', sisters: 'Sisters',
    son: 'Son', daughter: 'Daughter', relOf: (r, n) => `${r} of ${n}`,
    contact: 'Contact', whatsapp: 'WhatsApp', call: 'Call', noContact: 'No contact number added.',
    gens: 'Generations', genName: ['Eldest', 'Children', 'Grandchildren', 'Great-grandchildren'], missing: (n) => (n === 1 ? '+ 1 name to add' : `+ ${n} names to add`),
    confirm: 'To confirm', add: 'Add a family member', edit: 'Correct or add details', undo: 'Remove my change', undoSure: 'Tap again to remove', local: { waiting: 'Not sent yet, only on this device', new: 'Sent, waiting to be checked', approved: 'Accepted, will appear on the website soon', declined: 'Not accepted, still on this device' },
    addName: { m: 'Add son’s name', f: 'Add daughter’s name' }, unnamed: { m: 'Son, name not known yet', f: 'Daughter, name not known yet' },
    unnamedNote: 'The family has told us this person exists, but not the name. If you know it, please add it.', giveName: 'Add the name',
    plus: (n) => `Add family of ${n}`, share: 'Share this person',
    who: (n) => `Who are you adding to ${n}?`, sName: 'What is the name?', sMore: 'A little about them', sContact: 'How can family reach them?', sCheck: 'Is this right?',
    nameEn: 'Name in English', nameUr: 'Name in Urdu', optional: 'optional', isLate: 'This person has passed away',
    born: 'Year of birth', place: 'Where they live or lived', work: 'Work or education', note: 'Something to remember them by', phone: 'WhatsApp or phone number',
    phoneNote: 'The number goes only to the family’s private inbox. It is never shown on the website. Ask the person first.',
    back: 'Back', next: 'Next', save: 'Add and send', saveEdit: 'Save and send', needName: 'Please write a name in English or Urdu.', step: (a, b) => `Step ${a} of ${b}`,
    sending: (n) => `${n} is on your tree. Sending…`, sentOk: (n) => `${n} was sent. It appears for everyone once it is checked.`, sentLater: (n) => `${n} is saved here but could not be sent. We will try again by itself.`, otherWay: 'Send another way', seeMine: 'My additions', notSaved: 'This browser would not store the change. Send it now, or it will be lost.',
    mine: 'My additions',
    sendTitle: 'My additions', sendBody: 'Every entry is checked first, then it appears on the website for everyone. You can still correct it by opening the person.', sendWait: 'Some entries have not reached us. Try again, or send this link to Faizan.', tryAgain: 'Try again', trying: 'Sending…',
    senderTitle: 'Who is sending this?', senderName: 'Your name', senderPhone: 'Your WhatsApp number', senderNote: 'So the family knows whom to ask. It is not shown on the website.', needSender: 'Please write your name.', sendingAs: (n) => `Sent by ${n}`, change: 'Change',
    families: 'Families', famTitle: 'Families', famBody: 'Open one family on its own. When two families are joined by a marriage, you can cross from one to the other through that couple.', famHere: 'Open now', people: (n) => (n === 1 ? '1 person' : `${n} people`), famStart: 'Start your family’s tree', famFind: 'Find a family', famNone: 'No family by that name yet. You can start it.',
    onlyThis: 'Show only this family', wholeOf: (n) => `Show ${n}’s whole family`, shareFam: 'Share', shareText: (n) => `${n} on our Mewat family tree:`, linkCopied: 'Link copied',
    founderTitle: 'Who is the oldest person you know of?', founderNote: 'Start with your grandfather or anyone before him. You can add his father later.', clan: 'Got or pal', sFounder: 'Where was he from?', founderPlace: 'Village and district',
    already: 'Already on the tree? Tap to use the same person:', childOf: (n) => `child of ${n}`, marriedTo: (n) => `married to ${n}`,
    related: 'How are we related?', whoAreYou: 'Which one is you?', whoOther: 'Compare with whom?', youAre: (n) => `You: ${n}`, isYour: (n, r) => `${n} is your ${r}`, isOf: (n, m, r) => `${n} is ${m}’s ${r}`, isYou: 'This is you', noLink: (n, m) => `No link between ${n} and ${m} is recorded yet.`, showPath: 'Show on the tree', notMe: 'I am someone else', another: 'Compare with someone else', done: 'Done', meetAt: (n) => `The two lines meet at ${n}`,
    askContact: 'Ask for contact', askTitle: (n) => `Reach ${n}`, askBody: 'We do not show phone numbers. Leave yours, and the family will pass it on so they can call you.', askMsg: 'Message', askSend: 'Send request', askSent: 'Your request was sent.', askFail: 'It could not be sent. Check your internet and try again.', needPhone: 'Please write your number.',
    sendWa: 'Send on WhatsApp', copy: 'Copy link', copied: 'Copied', copyFail: 'Select the link and copy it.', hasPhone: 'This link contains a phone number. Send it only to people you trust.',
    waText: 'Assalam o alaikum. I have added to our family tree. Please open this link:',
    inTitle: 'Someone sent you family additions', inBody: 'Put these people on the tree on this device?', inYes: 'Put them on the tree', inNo: 'Not now', inBad: 'This link could not be read. Ask for it to be sent again.',
    history: 'History', noGl: 'This device cannot show the 3D tree, so here is the family as a list.', langBtn: 'اردو',
    and: 'and', skip: 'Go to the family list',
  },
  ur: {
    title: 'میوات فیملی', famOf: (n) => `${n} کا خاندان`, famPart: (n) => `${n} کے خاندان کا حصہ`,
    search: 'نام تلاش کریں', noResult: 'اس نام کا کوئی فرد ابھی درج نہیں۔', tree: 'درخت', list: 'فہرست', story: 'کہانی', whole: 'پورا درخت', zoomIn: 'قریب', zoomOut: 'دور',
    hint: 'نام پر ٹچ کریں۔ گھمانے کے لیے انگلی پھیریں۔', close: 'بند کریں',
    gen: (n) => `نسل ${n}`, late: 'مرحوم', lateF: 'مرحومہ', marriedInto: (n) => `شریکِ حیات: ${n}`,
    lineTitle: (n) => `${n} سے جڑ تک`, you: 'یہاں', family: 'خاندان',
    father: 'والد', mother: 'والدہ', husband: 'شوہر', wife: 'اہلیہ', sons: 'بیٹے', daughters: 'بیٹیاں', brothers: 'بھائی', sisters: 'بہنیں',
    son: 'بیٹا', daughter: 'بیٹی', relOf: (r, n) => `${r}، ${n}`,
    contact: 'رابطہ', whatsapp: 'واٹس ایپ', call: 'کال', noContact: 'رابطہ نمبر درج نہیں۔',
    gens: 'نسلیں', genName: ['بزرگ', 'بیٹے بیٹیاں', 'پوتے نواسے', 'پڑپوتے پڑنواسے'], missing: (n) => `+ ${n} نام درکار`,
    confirm: 'تصدیق درکار', add: 'خاندان کا فرد شامل کریں', edit: 'درستی یا مزید معلومات', undo: 'میری تبدیلی ہٹائیں', undoSure: 'ہٹانے کے لیے دوبارہ ٹچ کریں', local: { waiting: 'ابھی بھیجا نہیں گیا، صرف اس فون پر ہے', new: 'بھیج دیا گیا، تصدیق باقی ہے', approved: 'قبول ہو گیا، جلد ویب سائٹ پر آئے گا', declined: 'قبول نہیں ہوا، اس فون پر موجود ہے' },
    addName: { m: 'بیٹے کا نام لکھیں', f: 'بیٹی کا نام لکھیں' }, unnamed: { m: 'بیٹا، نام معلوم نہیں', f: 'بیٹی، نام معلوم نہیں' },
    unnamedNote: 'خاندان نے بتایا ہے کہ یہ فرد موجود ہے مگر نام نہیں بتایا۔ آپ کو معلوم ہو تو لکھ دیں۔', giveName: 'نام لکھیں',
    plus: (n) => `${n} کے خاندان میں شامل کریں`, share: 'یہ فرد شیئر کریں',
    who: (n) => `${n} کے ساتھ کس کو شامل کرنا ہے؟`, sName: 'نام کیا ہے؟', sMore: 'ان کے بارے میں کچھ', sContact: 'خاندان ان سے کیسے رابطہ کرے؟', sCheck: 'کیا یہ درست ہے؟',
    nameEn: 'نام انگریزی میں', nameUr: 'نام اردو میں', optional: 'اختیاری', isLate: 'ان کا انتقال ہو چکا ہے',
    born: 'پیدائش کا سال', place: 'رہائش', work: 'کام یا تعلیم', note: 'ان کی کوئی یاد', phone: 'واٹس ایپ یا فون نمبر',
    phoneNote: 'نمبر صرف خاندان کے نجی ان باکس میں جاتا ہے۔ ویب سائٹ پر کبھی نہیں دکھایا جاتا۔ پہلے ان سے اجازت لیں۔',
    back: 'پیچھے', next: 'آگے', save: 'شامل کریں اور بھیجیں', saveEdit: 'محفوظ کریں اور بھیجیں', needName: 'براہِ کرم انگریزی یا اردو میں نام لکھیں۔', step: (a, b) => `مرحلہ ${a} از ${b}`,
    sending: (n) => `${n} آپ کے درخت میں شامل۔ بھیجا جا رہا ہے…`, sentOk: (n) => `${n} کی معلومات بھیج دی گئیں۔ تصدیق کے بعد سب کو نظر آئیں گی۔`, sentLater: (n) => `${n} یہاں محفوظ ہے مگر بھیجا نہ جا سکا۔ ہم خود دوبارہ کوشش کریں گے۔`, otherWay: 'کسی اور طریقے سے بھیجیں', seeMine: 'میرے اضافے', notSaved: 'اس براؤزر نے تبدیلی محفوظ نہیں کی۔ ابھی بھیج دیں ورنہ ختم ہو جائے گی۔',
    mine: 'میرے اضافے',
    sendTitle: 'میرے اضافے', sendBody: 'ہر اندراج پہلے دیکھا جاتا ہے، پھر سب کے لیے ویب سائٹ پر آتا ہے۔ فرد کو کھول کر آپ اب بھی درستی کر سکتے ہیں۔', sendWait: 'کچھ اندراج ہم تک نہیں پہنچے۔ دوبارہ کوشش کریں یا یہ لنک فیضان کو بھیج دیں۔', tryAgain: 'دوبارہ کوشش کریں', trying: 'بھیجا جا رہا ہے…',
    senderTitle: 'یہ کون بھیج رہا ہے؟', senderName: 'آپ کا نام', senderPhone: 'آپ کا واٹس ایپ نمبر', senderNote: 'تاکہ خاندان کو معلوم ہو کس سے پوچھنا ہے۔ ویب سائٹ پر نہیں دکھایا جاتا۔', needSender: 'براہِ کرم اپنا نام لکھیں۔', sendingAs: (n) => `بھیجنے والا: ${n}`, change: 'تبدیل کریں',
    families: 'خاندان', famTitle: 'خاندان', famBody: 'کوئی ایک خاندان الگ کھولیں۔ جہاں دو خاندان شادی سے جڑتے ہیں، وہاں اس جوڑے کے ذریعے ایک سے دوسرے میں جا سکتے ہیں۔', famHere: 'ابھی کھلا ہے', people: (n) => `${n} افراد`, famStart: 'اپنے خاندان کا درخت شروع کریں', famFind: 'خاندان تلاش کریں', famNone: 'اس نام کا خاندان ابھی نہیں۔ آپ شروع کر سکتے ہیں۔',
    onlyThis: 'صرف یہ خاندان دکھائیں', wholeOf: (n) => `${n} کا پورا خاندان دکھائیں`, shareFam: 'شیئر کریں', shareText: (n) => `${n}، ہمارے میوات شجرے پر:`, linkCopied: 'لنک کاپی ہو گیا',
    founderTitle: 'سب سے پرانے بزرگ کون ہیں جنہیں آپ جانتے ہیں؟', founderNote: 'دادا یا ان سے پہلے کے کسی بزرگ سے شروع کریں۔ ان کے والد بعد میں شامل ہو سکتے ہیں۔', clan: 'گوت یا پال', sFounder: 'وہ کہاں کے تھے؟', founderPlace: 'گاؤں اور ضلع',
    already: 'پہلے سے درخت پر ہیں؟ وہی فرد چنیں:', childOf: (n) => `والد/والدہ: ${n}`, marriedTo: (n) => `شریکِ حیات: ${n}`,
    related: 'ہمارا رشتہ کیا ہے؟', whoAreYou: 'ان میں آپ کون ہیں؟', whoOther: 'کس کے ساتھ دیکھیں؟', youAre: (n) => `آپ: ${n}`, isYour: (n, r) => `${n} سے آپ کا رشتہ: ${r}`, isOf: (n, m, r) => `${m} کے لیے ${n}: ${r}`, isYou: 'یہ آپ ہیں', noLink: (n, m) => `${n} اور ${m} کا رشتہ ابھی درج نہیں۔`, showPath: 'درخت پر دکھائیں', notMe: 'میں کوئی اور ہوں', another: 'کسی اور کے ساتھ دیکھیں', done: 'ٹھیک ہے', meetAt: (n) => `دونوں شاخیں ${n} پر ملتی ہیں`,
    askContact: 'رابطہ مانگیں', askTitle: (n) => `${n} سے رابطہ`, askBody: 'ہم فون نمبر نہیں دکھاتے۔ اپنا نمبر چھوڑ دیں، خاندان ان تک پہنچا دے گا تاکہ وہ آپ کو کال کر سکیں۔', askMsg: 'پیغام', askSend: 'درخواست بھیجیں', askSent: 'آپ کی درخواست بھیج دی گئی۔', askFail: 'بھیجی نہ جا سکی۔ انٹرنیٹ دیکھ کر دوبارہ کوشش کریں۔', needPhone: 'براہِ کرم اپنا نمبر لکھیں۔',
    sendWa: 'واٹس ایپ پر بھیجیں', copy: 'لنک کاپی کریں', copied: 'کاپی ہو گیا', copyFail: 'لنک کو منتخب کر کے کاپی کریں۔', hasPhone: 'اس لنک میں فون نمبر ہے۔ صرف قابلِ اعتماد لوگوں کو بھیجیں۔',
    waText: 'السلام علیکم۔ میں نے اپنے خاندانی درخت میں اضافہ کیا ہے۔ یہ لنک کھولیں:',
    inTitle: 'آپ کو خاندان کے نئے نام بھیجے گئے ہیں', inBody: 'کیا انہیں اس فون پر درخت میں شامل کریں؟', inYes: 'درخت میں شامل کریں', inNo: 'ابھی نہیں', inBad: 'یہ لنک پڑھا نہیں جا سکا۔ دوبارہ منگوائیں۔',
    history: 'تاریخ', noGl: 'یہ فون تھری ڈی درخت نہیں دکھا سکتا، اس لیے خاندان کی فہرست حاضر ہے۔', langBtn: 'English',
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
