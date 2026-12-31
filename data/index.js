// Every family published on the site. A family's file is only downloaded when someone opens
// that family, or one joined to it, so this list can grow to all of Mewat.
//
// id     the file is data/families/<id>.js, named after someone in it; never changed once published
// links  other family files this one is joined to by marriage
// count  people in the file (kept up to date by tools/apply.mjs)
export default [
  { id: 'khairati', name: { en: 'Khairati Khan', ur: 'خیراتی خان' }, place: { en: 'Village Shikarpur, District Gurgaon', ur: 'گاؤں شکارپور، ضلع گڑگاؤں' }, count: 34, links: [] },
];
