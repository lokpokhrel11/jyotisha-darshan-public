// SPDX-License-Identifier: AGPL-3.0-or-later
// How people write countries, states and well-known cities outside Nepal. Each region is [country code, name in the place list].
export const COUNTRIES = {
  US: ['USA', 'US', 'U S A', 'America', 'United States of America', 'अमेरिका', 'संयुक्त राज्य अमेरिका'], CA: ['Canada', 'CAN', 'क्यानडा', 'क्यानाडा', 'कनाडा'],
  GB: ['UK', 'U K', 'Great Britain', 'Britain', 'बेलायत', 'युके', 'यूके', 'ब्रिटेन'], IN: ['Bharat', 'भारत', 'इन्डिया', 'इण्डिया', 'इंडिया'],
  AU: ['AUS', 'अस्ट्रेलिया', 'ऑस्ट्रेलिया'], AE: ['UAE', 'U A E', 'Emirates', 'युएई', 'यूएई'], KR: ['Korea', 'कोरिया', 'दक्षिण कोरिया'], QA: ['कतार', 'क़तर'],
  MY: ['मलेसिया', 'मलेशिया'], SA: ['Saudi', 'KSA', 'साउदी', 'साउदी अरब', 'सऊदी अरब'], JP: ['जापान'], HK: ['HK', 'हङकङ'], SG: ['सिङ्गापुर', 'सिंगापुर'],
  BT: ['भुटान', 'भूटान'], BD: ['बङ्गलादेश', 'बंगलादेश', 'बांग्लादेश'], KW: ['कुवेत', 'कुवैत'], DE: ['जर्मनी'], FR: ['फ्रान्स'], PT: ['पोर्चुगल'], NZ: ['NZ', 'न्युजिल्याण्ड'], MM: ['Burma', 'बर्मा', 'म्यानमार'], CN: ['चीन']
};
const list = (country, text) => text.split(';').map(x => { const [name, ...short] = x.split(','); return [country, name, short]; });
export const REGIONS = [
  ...list('CA', 'British Columbia,BC,B C,ब्रिटिस कोलम्बिया;Ontario,ON,Ont,ओन्टारियो;Quebec,QC,PQ;Alberta,AB,Alta,अल्बर्टा;Manitoba,MB;Saskatchewan,SK,Sask;Nova Scotia,NS;New Brunswick,NB;Newfoundland and Labrador,NL,Newfoundland;Prince Edward Island,PE,PEI;Yukon,YT;Northwest Territories,NT,NWT;Nunavut,NU'),
  ...list('US', 'Alabama,AL;Alaska,AK;Arizona,AZ;Arkansas,AR;California,CA,Calif,क्यालिफोर्निया;Colorado,CO;Connecticut,CT;Delaware,DE;District of Columbia,DC,D C;Florida,FL;Georgia,GA;Hawaii,HI;Idaho,ID;Illinois,IL;Indiana,IN;Iowa,IA;Kansas,KS;Kentucky,KY;Louisiana,LA;Maine,ME;Maryland,MD;Massachusetts,MA,Mass;Michigan,MI;Minnesota,MN;Mississippi,MS;Missouri,MO;Montana,MT;Nebraska,NE;Nevada,NV;New Hampshire,NH;New Jersey,NJ;New Mexico,NM;New York,NY,N Y,New York State;North Carolina,NC;North Dakota,ND;Ohio,OH;Oklahoma,OK;Oregon,OR;Pennsylvania,PA,Penn;Rhode Island,RI;South Carolina,SC;South Dakota,SD;Tennessee,TN;Texas,TX,टेक्सस;Utah,UT;Vermont,VT;Virginia,VA;Washington,WA,Washington State;West Virginia,WV;Wisconsin,WI;Wyoming,WY'),
  ...list('AU', 'New South Wales,NSW;Victoria,VIC;Queensland,QLD;South Australia,SA;Western Australia,WA;Tasmania,TAS;Northern Territory,NT;Australian Capital Territory,ACT'),
  ...list('IN', 'Uttar Pradesh,UP,U P,उत्तर प्रदेश;Bihar,BR,बिहार;West Bengal,WB,Bengal,पश्चिम बंगाल,पश्चिम बङ्गाल;Uttarakhand,UK,Uttaranchal,उत्तराखण्ड,उत्तराखंड;Sikkim,सिक्किम;Assam,असम,आसाम;Madhya Pradesh,MP;Maharashtra,MH;Himachal Pradesh,HP,Himachal;Tamil Nadu,TN;Karnataka,KA;Kerala,KL;Gujarat,GJ;Rajasthan,RJ;Punjab,PB;Haryana,HR;Odisha,Orissa;Jharkhand,JH;Andhra Pradesh,AP;Telangana,TS;Meghalaya;Manipur;Jammu and Kashmir,JK,J K,Jammu Kashmir;Arunachal Pradesh,Arunachal')
];
// Other names of well-known cities: [as written, name in the place list, country].
export const CITIES = [
  ['New York', 'New York City', 'US'], ['NYC', 'New York City', 'US'], ['न्युयोर्क', 'New York City', 'US'], ['न्यूयोर्क', 'New York City', 'US'], ['LA', 'Los Angeles', 'US'], ['Washington DC', 'Washington', 'US'],
  ['भ्यानकुभर', 'Vancouver', 'CA'], ['भ्यान्कुभर', 'Vancouver', 'CA'], ['सरे', 'Surrey', 'CA'], ['सर्रे', 'Surrey', 'CA'], ['टोरन्टो', 'Toronto', 'CA'], ['क्याल्गरी', 'Calgary', 'CA'], ['एडमन्टन', 'Edmonton', 'CA'], ['मन्ट्रियल', 'Montréal', 'CA'], ['Montreal', 'Montréal', 'CA'],
  ['लन्डन', 'London', 'GB'], ['सिड्नी', 'Sydney', 'AU'], ['मेलबर्न', 'Melbourne', 'AU'], ['डालस', 'Dallas', 'US'], ['बोस्टन', 'Boston', 'US'], ['दोहा', 'Doha', 'QA'], ['दुबई', 'Dubai', 'AE'], ['हङकङ', 'Hong Kong', 'HK'], ['टोकियो', 'Tokyo', 'JP'], ['क्वालालम्पुर', 'Kuala Lumpur', 'MY'],
  ['Calcutta', 'Kolkata', 'IN'], ['कलकत्ता', 'Kolkata', 'IN'], ['Bombay', 'Mumbai', 'IN'], ['Madras', 'Chennai', 'IN'], ['Bangalore', 'Bengaluru', 'IN'], ['बैङ्गलोर', 'Bengaluru', 'IN'], ['Banaras', 'Varanasi', 'IN'], ['Benares', 'Varanasi', 'IN'], ['Kashi', 'Varanasi', 'IN'], ['बनारस', 'Varanasi', 'IN'],
  ['Allahabad', 'Prayagraj', 'IN'], ['Darjeeling', 'Darjiling', 'IN'], ['दार्जिलिङ', 'Darjiling', 'IN'], ['सिलिगुडी', 'Siliguri', 'IN'], ['सिलिगुढी', 'Siliguri', 'IN'], ['देहरादुन', 'Dehradun', 'IN'], ['लखनउ', 'Lucknow', 'IN'], ['पटना', 'Patna', 'IN'], ['गान्तोक', 'Gangtok', 'IN'], ['गुवाहाटी', 'Guwahati', 'IN'], ['सिलोङ', 'Shillong', 'IN']
];
