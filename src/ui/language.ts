import { createContext, useContext } from 'react'
import type { Evidence } from '../planner/rules'
import { confirmations, documents } from '../planner/case'

export const Language = createContext<'en' | 'hi'>('en')

const english = {
  documents,
  confirmations,
  intro: 'Compare the details on your records and check whether there’s a verified order to fix them.',
  scope: 'What this covers',
  coverage: 'An ordinary Aadhaar surname spelling correction using a matching, valid Indian passport. You can also compare all five records.',
  privacy: 'Private on this page',
  privateNote: 'Your entries stay in this browser tab. Leave document and account numbers out.',
  author: 'Built by Yash Verma',
  sponsor: 'Show GitHub Sponsor button',
  fullName: 'Full name',
  dob: 'Date of birth',
  intended: 'What should the records say?',
  correct: 'Correct details',
  printed: 'What’s printed now?',
  hint: 'Copy the English names and dates as printed. Leave a record blank to skip it.',
  other: 'PAN, Class 10 certificate and bank account',
  check: 'Aadhaar spelling check',
  when: 'Fill this section if you’re checking a surname spelling correction in Aadhaar.',
  count: 'Counted Aadhaar name updates already used',
  confirm: 'Confirm all three for this route',
  submit: 'Check my records',
  clear: 'Clear entries',
  checked: 'Checked',
  details: 'Details as entered',
  record: 'Record',
  name: 'Name',
  matches: 'Matches',
  differs: 'Differs',
  step: 'Correct the spelling on Aadhaar',
  office: 'Office',
  carry: 'Carry',
  last: 'You have one name update left. Check the spelling before you submit.',
  sources: 'Official sources',
  done: 'All the records you entered match. You have zero corrections to make.',
  missing: 'There’s no verified order for every correction you entered. Please share the relevant official text and URL with the project maintainer if you have them.',
  unreachable: 'No order works within the checked rules and the evidence you entered.',
  once: 'One visit is enough under the checked rules.',
  order: 'Your correction order',
  close: 'Close Counter Slip',
  open: 'Preview Counter Slip',
  print: 'Print slip',
  invalid: 'Enter a full name and a complete, valid date for each record you’ve added.',
  adult: 'This spelling check is only for adults.',
  proof: 'This Aadhaar check needs an Indian passport with the exact intended name and date of birth.',
  surname: 'This check covers English spelling changes in the final word only. The spelling before it must match.',
  consent: 'Check the three confirmations. This route needs all three.',
  used: 'Enter how many counted Aadhaar name updates you’ve already used.',
}

const hindi: typeof english = {
  documents: {
    aadhaar: 'आधार',
    passport: 'भारतीय पासपोर्ट',
    pan: 'पैन',
    class10: 'दसवीं का प्रमाणपत्र',
    bank: 'बैंक खाता',
  },
  confirmations: {
    adultResident: 'मेरी उम्र कम से कम 18 साल है और मैं भारत का निवासी हूँ।',
    validOwnOriginalIndianPassport: 'मेरे पास अपना मूल भारतीय पासपोर्ट है और वह अभी वैध है।',
    ordinarySurnameSpellingOnly: 'सिर्फ़ मौजूदा उपनाम की अंग्रेज़ी स्पेलिंग बदलनी है। उच्चारण वही है। नाम में कोई और बदलाव नहीं है और यह ऑपरेटर की टाइपिंग या लिप्यंतरण की गलती नहीं है।',
  },
  intro: 'अपने दस्तावेज़ों में नाम और जन्मतिथि मिलाएँ। देखें कि नियमों के मुताबिक पहले क्या ठीक कराना है।',
  scope: 'यहाँ क्या जाँच सकते हैं?',
  coverage: 'पाँचों दस्तावेज़ों का मिलान कर सकते हैं। फ़िलहाल सुधार के चरण तभी दिखेंगे जब आप वैध भारतीय पासपोर्ट की मदद से आधार में उपनाम की स्पेलिंग ठीक कराना चाहते हैं।',
  privacy: 'आपकी जानकारी निजी है',
  privateNote: 'आपकी जानकारी इसी टैब में रहती है। कोई दस्तावेज़ नंबर या खाता संख्या न लिखें।',
  author: 'यश वर्मा ने बनाया',
  sponsor: 'GitHub पर सहयोग का बटन दिखाएँ',
  fullName: 'पूरा नाम',
  dob: 'जन्मतिथि',
  intended: 'सही जानकारी क्या है?',
  correct: 'सही विवरण',
  printed: 'अभी क्या छपा है?',
  hint: 'नाम अंग्रेज़ी में और जन्मतिथि ठीक वैसे ही भरें जैसे दस्तावेज़ पर छपे हैं। जो दस्तावेज़ नहीं जाँचना है, उसे खाली छोड़ दें।',
  other: 'पैन, दसवीं का प्रमाणपत्र और बैंक खाता',
  check: 'आधार में नाम की स्पेलिंग',
  when: 'यह हिस्सा तभी भरें जब आधार में उपनाम की स्पेलिंग ठीक करानी हो।',
  count: 'आधार में नाम बदलने के कितने मौके इस्तेमाल कर चुके हैं?',
  confirm: 'तीनों बातों की पुष्टि करें',
  submit: 'मिलान करें',
  clear: 'सब साफ़ करें',
  checked: 'जाँच की तारीख',
  details: 'आपकी दी हुई जानकारी का मिलान',
  record: 'दस्तावेज़',
  name: 'नाम',
  matches: 'सही है',
  differs: 'अलग है',
  step: 'आधार में स्पेलिंग ठीक कराएँ',
  office: 'कहाँ जाएँ',
  carry: 'क्या ले जाएँ',
  last: 'नाम बदलने का एक ही मौका बचा है। आवेदन देने से पहले स्पेलिंग जाँच लें।',
  sources: 'आधिकारिक स्रोत',
  done: 'सभी दस्तावेज़ों की जानकारी मेल खाती है। कोई सुधार नहीं चाहिए।',
  missing: 'सभी सुधारों का क्रम बताने के लिए नियमों की पुष्टि नहीं हो पाई है। संबंधित सरकारी नियम और लिंक हों तो इस प्रोजेक्ट के संचालक से साझा करें।',
  unreachable: 'जाँचे गए नियमों और उपलब्ध प्रमाणों से सुधार का कोई क्रम नहीं मिला।',
  once: 'जाँचे गए नियमों के अनुसार एक बार जाना होगा।',
  order: 'सुधार का क्रम',
  close: 'काउंटर पर्ची बंद करें',
  open: 'काउंटर पर्ची देखें',
  print: 'पर्ची प्रिंट करें',
  invalid: 'हर दस्तावेज़ में पूरा नाम और सही जन्मतिथि भरें।',
  adult: 'यह जाँच सिर्फ़ वयस्कों के लिए है।',
  proof: 'भारतीय पासपोर्ट पर सही नाम और जन्मतिथि दोनों का हूबहू मिलना ज़रूरी है।',
  surname: 'यह जाँच सिर्फ़ नाम के आखिरी शब्द की अंग्रेज़ी स्पेलिंग के लिए है। उससे पहले के सभी शब्द मिलने चाहिए।',
  consent: 'इस तरीके के लिए तीनों बातों की पुष्टि ज़रूरी है।',
  used: 'बताएँ कि आधार में नाम बदलने के कितने मौके आप इस्तेमाल कर चुके हैं।',
}

export function useCopy() {
  return useContext(Language) === 'hi' ? hindi : english
}

const evidenceGaps: Record<string, string> = {
  'aadhaar-update-faq': 'UIDAI के आधिकारिक जवाब का पाठ और लिंक चाहिए।',
  'aadhaar-dob-correction': 'जन्मतिथि सुधार की पात्रता और ज़रूरी प्रमाणों के मौजूदा नियम चाहिए।',
  'pan-correction': 'पैन में सुधार के लिए 2026 के नियमों के तहत मान्य प्रमाणों की सूची चाहिए।',
  'passport-correction': 'संबंधित पासपोर्ट कार्यालय से इस सुधार के लिए मान्य प्रमाणों की लिखित जानकारी चाहिए।',
  'class10-correction': 'आपके बोर्ड की समय सीमा, मान्य प्रमाण और सुधार की प्रक्रिया चाहिए।',
  'bank-correction': 'आपके बैंक की सुधार प्रक्रिया, मान्य प्रमाण और संबंधित कार्यालय की जानकारी चाहिए।',
}

export function hindiEvidence(source: Evidence) {
  if ('id' in source && typeof source.id === 'string' && evidenceGaps[source.id]) {
    return evidenceGaps[source.id]
  }
  return 'इस नियम की पुष्टि के लिए आधिकारिक पाठ और लिंक चाहिए।'
}
