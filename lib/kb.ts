// Knowledge base the AskMe chat answers from. The admin portal will edit this later.
// Everything here is DRAFT until the association confirms it. Keep it in step with the pages.
import type { Lang } from "./i18n";
import { PHONE, EMAIL } from "./i18n";

export type Chunk = { id: string; url: string; en: string; bn: string; hi: string; kw: string };

export const KB: Chunk[] = [
  {
    id: "about",
    url: "/about",
    kw: "about who whistle blower association ngo organisation mission আমরা কারা সংস্থা সম্পর্কে हिंदी हम कौन संस्था व्हिसल ब्लोअर एसोसिएशन परिचय बारे में",
    en: "Whistle Blower Association is a non-profit working with children and families in West Bengal.\n\nWhat we do:\n• Shelter children, and give them healthcare, food and education\n• Help parents adopt a child legally\n• Help raise funds for people in need\n• Give food, clothes and other supplies to clubs and groups at festivals and occasions, so they reach poor and needy people\n\nWe protect every child's identity and publish our accounts.",
    bn: "হুইসেল ব্লোয়ার অ্যাসোসিয়েশন পশ্চিমবঙ্গের শিশু ও পরিবারের পাশে কাজ করা একটি অলাভজনক সংস্থা।\n\nআমাদের কাজ:\n• শিশুদের আশ্রয়, স্বাস্থ্যসেবা, খাবার ও শিক্ষা দেওয়া\n• আইনসম্মতভাবে দত্তক নিতে অভিভাবকদের সাহায্য করা\n• অভাবী মানুষের জন্য তহবিল তুলতে সাহায্য করা\n• উৎসব ও অনুষ্ঠানে ক্লাব ও সংগঠনের মাধ্যমে গরিব ও দুঃস্থ মানুষের কাছে খাবার, জামাকাপড় ও অন্যান্য সামগ্রী পৌঁছে দেওয়া\n\nআমরা প্রতিটি শিশুর পরিচয় সুরক্ষিত রাখি এবং আমাদের হিসাব প্রকাশ করি।",
    hi: "व्हिसल ब्लोअर एसोसिएशन पश्चिम बंगाल में बच्चों और परिवारों के साथ काम करने वाली एक गैर-लाभकारी संस्था है।\n\nहम क्या करते हैं:\n• बच्चों को आश्रय, स्वास्थ्य सेवा, भोजन और शिक्षा देना\n• माता-पिता को कानूनी तरीके से बच्चा गोद लेने में मदद करना\n• ज़रूरतमंदों के लिए धन जुटाने में मदद करना\n• त्योहारों और अवसरों पर क्लबों और समूहों के ज़रिए गरीब और ज़रूरतमंद लोगों तक भोजन, कपड़े और अन्य सामान पहुँचाना\n\nहम हर बच्चे की पहचान सुरक्षित रखते हैं और अपना हिसाब-किताब प्रकाशित करते हैं।",
  },
  {
    id: "work",
    url: "/what-we-do",
    kw: "work programme programs shelter home stay health healthcare medicine doctor sick food meals nutrition education school study books tuition children orphan আশ্রয় স্বাস্থ্য চিকিৎসা ডাক্তার খাবার পুষ্টি শিক্ষা স্কুল পড়াশোনা শিশু অনাথ কাজ काम कार्यक्रम आश्रय घर स्वास्थ्य सेवा इलाज दवा डॉक्टर बीमार भोजन खाना पोषण शिक्षा स्कूल पढ़ाई किताबें ट्यूशन बच्चे अनाथ",
    en: "Our work with children:\n• Shelter: a safe home with trained caregivers\n• Healthcare: regular check-ups, vaccinations and treatment when a child is ill\n• Food: regular, nutritious meals\n• Education: school admission, books, uniform and extra tuition\n\nThe full details are on the What we do page.",
    bn: "শিশুদের নিয়ে আমাদের কাজ:\n• আশ্রয়: প্রশিক্ষিত যত্নকর্মীদের সঙ্গে নিরাপদ ঘর\n• স্বাস্থ্যসেবা: নিয়মিত স্বাস্থ্যপরীক্ষা, টিকা এবং অসুস্থ হলে চিকিৎসা\n• খাবার: নিয়মিত পুষ্টিকর খাবার\n• শিক্ষা: স্কুলে ভর্তি, বই, ইউনিফর্ম ও অতিরিক্ত পড়ানো\n\nপুরো বিবরণ 'আমাদের কাজ' পাতায় আছে।",
    hi: "बच्चों के साथ हमारा काम:\n• आश्रय: प्रशिक्षित देखभालकर्ताओं के साथ सुरक्षित घर\n• स्वास्थ्य सेवा: नियमित जाँच, टीकाकरण और बीमार होने पर इलाज\n• भोजन: नियमित, पौष्टिक भोजन\n• शिक्षा: स्कूल में दाख़िला, किताबें, यूनिफ़ॉर्म और अतिरिक्त ट्यूशन\n\nपूरा विवरण ‘हमारा काम’ पेज पर है।",
  },
  {
    id: "gethelp",
    url: "/get-help",
    kw: "help need support child danger shelter treatment hungry school fees problem সাহায্য দরকার বিপদ শিশু আশ্রয় চিকিৎসা ক্ষুধার্ত ফি সমস্যা मदद चाहिए ज़रूरत सहायता बच्चा खतरा आश्रय इलाज भूखा फ़ीस समस्या",
    en: "If you or someone you know needs help for a child, open the Get help page and tell us what is happening: shelter, medical help, food or schooling. A person from our team will call you back.\n\nIf a child is in danger right now, call Childline 1098 or the police on 112 first, then us.",
    bn: "আপনার বা আপনার চেনা কোনো শিশুর সাহায্য দরকার হলে 'সাহায্য চাই' পাতায় কী হচ্ছে জানান: আশ্রয়, চিকিৎসা, খাবার বা স্কুলের খরচ। আমাদের দলের একজন আপনাকে ফোন করবেন।\n\nশিশু এখনই বিপদে থাকলে আগে চাইল্ডলাইন ১০৯৮ বা পুলিশ ১১২-এ ফোন করুন, তারপর আমাদের।",
    hi: "अगर आपको या आपके किसी जानने वाले को किसी बच्चे के लिए मदद चाहिए, तो ‘मदद चाहिए’ पेज खोलकर बताइए कि क्या हो रहा है: आश्रय, चिकित्सा सहायता, भोजन या स्कूली शिक्षा। हमारी टीम का एक सदस्य आपको वापस फ़ोन करेगा।\n\nअगर कोई बच्चा अभी खतरे में है, तो पहले चाइल्डलाइन 1098 या पुलिस 112 पर फ़ोन करें, फिर हमें।",
  },
  {
    id: "adopt",
    url: "/adopt",
    kw: "adopt adoption parents child legal process cara carings papers documents eligibility দত্তক নেওয়া অভিভাবক আইনি নিয়ম প্রক্রিয়া কাগজ যোগ্যতা गोद लेना गोद दत्तक माता-पिता बच्चा कानूनी प्रक्रिया दस्तावेज़ पात्रता नियम",
    en: "Adoption: we help parents adopt a child legally. In India adoption is regulated by the Juvenile Justice Act and run through the government's Central Adoption Resource Authority (CARA) and its CARINGS portal. We guide you through registration, documents, the home study and the court process.\n\nWe never arrange an adoption outside the law, and nobody should ever pay money for a child.\n\nSend an enquiry from the Adopt page and our team will call you. The exact steps and eligibility will be confirmed here by the association.",
    bn: "দত্তক: আমরা অভিভাবকদের আইনসম্মতভাবে শিশু দত্তক নিতে সাহায্য করি। ভারতে দত্তক কিশোর ন্যায় আইন দ্বারা নিয়ন্ত্রিত এবং সরকারের কেন্দ্রীয় দত্তক সংস্থান কর্তৃপক্ষ (CARA) ও তার CARINGS পোর্টালের মাধ্যমে হয়। নিবন্ধন, কাগজপত্র, পারিবারিক মূল্যায়ন ও আদালতের ধাপে আমরা পথ দেখাই।\n\nআইনের বাইরে আমরা কখনও দত্তকের ব্যবস্থা করি না, আর শিশুর জন্য কারও টাকা দেওয়া উচিত নয়।\n\n'দত্তক নিন' পাতা থেকে অনুসন্ধান পাঠান, আমাদের দল আপনাকে ফোন করবে। সঠিক ধাপ ও যোগ্যতা সংস্থা এখানে নিশ্চিত করবে।",
    hi: "गोद लेना: हम माता-पिता को कानूनी तरीके से बच्चा गोद लेने में मदद करते हैं। भारत में गोद लेना किशोर न्याय अधिनियम से नियंत्रित है और सरकार के केंद्रीय दत्तक ग्रहण संसाधन प्राधिकरण (CARA) और उसके CARINGS पोर्टल के ज़रिए होता है। पंजीकरण, दस्तावेज़, गृह अध्ययन और अदालती प्रक्रिया में हम आपका मार्गदर्शन करते हैं।\n\nहम कभी कानून के बाहर गोद लेने की व्यवस्था नहीं करते, और बच्चे के लिए किसी को कभी पैसे नहीं देने चाहिए।\n\n‘गोद लें’ पेज से पूछताछ भेजें, हमारी टीम आपको फ़ोन करेगी। सही कदम और पात्रता की पुष्टि संस्था यहाँ करेगी।",
  },
  {
    id: "donate",
    url: "/donate",
    kw: "donate donation give money pay upi card monthly receipt 80g tax bank transfer দান টাকা পেমেন্ট মাসিক রসিদ কর ব্যাংক दान पैसा भुगतान यूपीआई कार्ड मासिक रसीद कर बैंक",
    en: "Donating: open the Donate page, choose once or monthly, choose an amount and where it should go (shelter, healthcare, food, education, festival giving or wherever it is needed most).\n\nUPI, card and bank transfer will be available, and tax receipts (80G) will be issued once the association confirms its registration. In this draft no payment is taken yet.\n\nYou can also give food, clothes and supplies; see festival and occasion giving.",
    bn: "দান: 'দান করুন' পাতায় একবার না প্রতি মাসে তা বেছে নিন, অঙ্ক ঠিক করুন এবং কোথায় যাবে তা বলুন (আশ্রয়, স্বাস্থ্যসেবা, খাবার, শিক্ষা, উৎসবে দান বা যেখানে সবচেয়ে বেশি দরকার)।\n\nUPI, কার্ড ও ব্যাংক ট্রান্সফার চালু হবে, আর সংস্থা নিবন্ধন নিশ্চিত করলে ৮০জি কর-রসিদ দেওয়া হবে। এই খসড়ায় এখনও কোনো পেমেন্ট নেওয়া হয় না।\n\nখাবার, জামাকাপড় ও সামগ্রীও দিতে পারেন; দেখুন 'উৎসব ও অনুষ্ঠানে দান'।",
    hi: "दान करना: ‘दान करें’ पेज खोलें, एक बार या हर महीने चुनें, राशि तय करें और बताएँ कि वह कहाँ जाए (आश्रय, स्वास्थ्य सेवा, भोजन, शिक्षा, त्योहार पर दान या जहाँ सबसे ज़्यादा ज़रूरत हो)।\n\nUPI, कार्ड और बैंक ट्रांसफ़र उपलब्ध होंगे, और संस्था अपना पंजीकरण पक्का कर ले तो 80G कर रसीद दी जाएगी। इस मसौदे में अभी कोई भुगतान नहीं लिया जाता।\n\nआप भोजन, कपड़े और सामान भी दे सकते हैं; ‘त्योहार और अवसरों पर दान’ देखें।",
  },
  {
    id: "fundraise",
    url: "/fundraise",
    kw: "fundraise fundraiser campaign raise funds needy medical emergency treatment bill তহবিল সংগ্রহ চাঁদা অভাবী জরুরি চিকিৎসা বিল धन संग्रह चंदा अपील ज़रूरतमंद चिकित्सा आपात इलाज बिल",
    en: "Fundraising for people in need: if a person or family needs money, for example for medical treatment, a child's schooling, an emergency or basic needs, we can help raise funds.\n\nHow it works: you send the details, our team visits and verifies the case, we publish it, and money goes towards the actual bill or fees. Documents such as ID and medical reports will be needed. The final process will be confirmed by the association.",
    bn: "অভাবী মানুষের জন্য তহবিল: কোনো মানুষ বা পরিবারের টাকার দরকার হলে, যেমন চিকিৎসা, শিশুর পড়াশোনা, জরুরি অবস্থা বা মৌলিক প্রয়োজনে, আমরা তহবিল তুলতে সাহায্য করি।\n\nকীভাবে হয়: আপনি বিবরণ পাঠান, আমাদের দল গিয়ে ঘটনাটি যাচাই করে, আমরা তা প্রকাশ করি, এবং টাকা সরাসরি আসল বিল বা ফি-র দিকে যায়। পরিচয়পত্র ও চিকিৎসার রিপোর্টের মতো কাগজ লাগবে। চূড়ান্ত প্রক্রিয়া সংস্থা নিশ্চিত করবে।",
    hi: "ज़रूरतमंदों के लिए धन संग्रह: अगर किसी व्यक्ति या परिवार को पैसों की ज़रूरत है, जैसे इलाज, बच्चे की पढ़ाई, आपात स्थिति या बुनियादी ज़रूरतों के लिए, तो हम धन जुटाने में मदद कर सकते हैं।\n\nयह कैसे होता है: आप विवरण भेजते हैं, हमारी टीम जाकर मामले की जाँच करती है, हम उसे प्रकाशित करते हैं, और पैसा असली बिल या फ़ीस पर जाता है। पहचान-पत्र और चिकित्सा रिपोर्ट जैसे दस्तावेज़ लगेंगे। अंतिम प्रक्रिया की पुष्टि संस्था करेगी।",
  },
  {
    id: "festival",
    url: "/festival",
    kw: "festival puja durga kali diwali eid christmas club food clothes blanket distribution occasion উৎসব পুজো ক্লাব খাবার জামাকাপড় কম্বল বিতরণ ঈদ দুর্গা त्योहार पूजा दुर्गा काली दिवाली ईद क्रिसमस क्लब भोजन कपड़े कंबल वितरण अवसर",
    en: "Festival and occasion giving: clubs, puja committees, housing societies, schools and groups can work with us to give food, clothes and other supplies to poor and needy people during festivals and occasions.\n\nTell us what you want to give, when, and how many people you hope to reach. We help plan, pack and distribute, and send you a short report afterwards. Register on the Festival page.",
    bn: "উৎসব ও অনুষ্ঠানে দান: ক্লাব, পুজো কমিটি, আবাসন সমিতি, স্কুল ও সংগঠন আমাদের সঙ্গে মিলে উৎসব ও অনুষ্ঠানে গরিব ও দুঃস্থ মানুষকে খাবার, জামাকাপড় ও অন্যান্য সামগ্রী দিতে পারে।\n\nকী দিতে চান, কবে, কতজনের কাছে পৌঁছাতে চান জানান। পরিকল্পনা, প্যাকিং ও বিতরণে আমরা সাহায্য করি, পরে ছোট একটি প্রতিবেদনও পাঠাই। 'উৎসবে দান' পাতায় নথিভুক্ত করুন।",
    hi: "त्योहार और अवसरों पर दान: क्लब, पूजा समितियाँ, हाउसिंग सोसाइटियाँ, स्कूल और समूह हमारे साथ मिलकर त्योहारों और अवसरों पर गरीब और ज़रूरतमंद लोगों को भोजन, कपड़े और अन्य सामान दे सकते हैं।\n\nबताइए आप क्या देना चाहते हैं, कब, और कितने लोगों तक पहुँचना चाहते हैं। हम योजना बनाने, पैक करने और बाँटने में मदद करते हैं, और बाद में एक छोटी रिपोर्ट भेजते हैं। ‘त्योहार’ पेज पर पंजीकरण करें।",
  },
  {
    id: "volunteer",
    url: "/volunteer",
    kw: "volunteer join member help time স্বেচ্ছাসেবক সদস্য যোগ দিন সময় स्वयंसेवक सदस्य जुड़ें समय",
    en: "Volunteering: anyone aged 18 or over can offer time or skills, such as teaching, health support, cooking, transport or office work. Fill in the Volunteer page and we will contact you. Because we work with children, volunteers are introduced to the team and are never left alone with a child.",
    bn: "স্বেচ্ছাসেবা: ১৮ বছর বা তার বেশি বয়সী যে কেউ সময় বা দক্ষতা দিয়ে সাহায্য করতে পারেন, যেমন পড়ানো, স্বাস্থ্য সহায়তা, রান্না, যাতায়াত বা অফিসের কাজ। 'স্বেচ্ছাসেবক হন' পাতা পূরণ করুন, আমরা যোগাযোগ করব। শিশুদের নিয়ে কাজ করি বলে স্বেচ্ছাসেবকদের দলের সঙ্গে পরিচয় করানো হয় এবং কাউকে শিশুর সঙ্গে একা রাখা হয় না।",
    hi: "स्वयंसेवा: 18 वर्ष या उससे अधिक उम्र का कोई भी व्यक्ति समय या हुनर दे सकता है, जैसे पढ़ाना, स्वास्थ्य सहायता, खाना बनाना, परिवहन या दफ़्तर का काम। ‘स्वयंसेवक बनें’ पेज भरें, हम संपर्क करेंगे। चूँकि हम बच्चों के साथ काम करते हैं, स्वयंसेवकों का टीम से परिचय कराया जाता है और उन्हें कभी किसी बच्चे के साथ अकेला नहीं छोड़ा जाता।",
  },
  {
    id: "account",
    url: "/account",
    kw: "account login sign in register signup password profile receipts history member membership অ্যাকাউন্ট লগ ইন নিবন্ধন পাসওয়ার্ড প্রোফাইল রসিদ সদস্য সদস্যপদ खाता लॉगिन साइन इन पंजीकरण पासवर्ड प्रोफ़ाइल रसीद इतिहास सदस्य सदस्यता",
    en: "Your account: sign up with your name, email and a password (8 or more characters). After signing in, My account shows your details and your donation history.\n\nIf you forget your password, contact us and we will reset it. Self-service reset and editing your details are coming.",
    bn: "আপনার অ্যাকাউন্ট: নাম, ইমেল ও পাসওয়ার্ড (৮ বা তার বেশি অক্ষর) দিয়ে সাইন আপ করুন। লগ ইন করলে 'আমার অ্যাকাউন্ট'-এ আপনার তথ্য ও দানের ইতিহাস দেখা যাবে।\n\nপাসওয়ার্ড ভুলে গেলে আমাদের জানান, আমরা রিসেট করে দেব। নিজে রিসেট ও তথ্য বদলানোর সুবিধা আসছে।",
    hi: "आपका खाता: अपने नाम, ईमेल और पासवर्ड (8 या अधिक अक्षर) से साइन अप करें। साइन इन करने के बाद ‘मेरा खाता’ में आपका विवरण और दान का इतिहास दिखेगा।\n\nपासवर्ड भूल जाएँ तो हमसे संपर्क करें, हम उसे रीसेट कर देंगे। खुद से रीसेट और विवरण बदलने की सुविधा जल्द आ रही है।",
  },
  {
    id: "contact",
    url: "/contact",
    kw: "contact phone call email address office reach যোগাযোগ ফোন ইমেল ঠিকানা অফিস संपर्क फ़ोन ईमेल पता कार्यालय",
    en: `Contact us:\nPhone: ${PHONE}\nEmail: ${EMAIL}\nOffice address and hours will be added. You can also use the form on the Contact page. A child in danger? Call Childline 1098.`,
    bn: `যোগাযোগ:\nফোন: ${PHONE}\nইমেল: ${EMAIL}\nঅফিসের ঠিকানা ও সময় যোগ করা হবে। 'যোগাযোগ' পাতার ফর্মও ব্যবহার করতে পারেন। শিশু বিপদে থাকলে চাইল্ডলাইন ১০৯৮-এ ফোন করুন।`,
    hi: `संपर्क:\nफ़ोन: ${PHONE}\nईमेल: ${EMAIL}\nकार्यालय का पता और समय जोड़ा जाएगा। आप ‘संपर्क’ पेज का फ़ॉर्म भी इस्तेमाल कर सकते हैं। कोई बच्चा खतरे में है? चाइल्डलाइन 1098 पर फ़ोन करें।`,
  },
  {
    id: "trust",
    url: "/transparency",
    kw: "registration 80g 12a fcra trust audit accounts report transparent নিবন্ধন হিসাব স্বচ্ছতা অডিট রিপোর্ট पंजीकरण 80g 12a fcra ट्रस्ट ऑडिट हिसाब रिपोर्ट पारदर्शिता",
    en: "Registration and accounts: our registration numbers, 80G/12A details, audited accounts, annual reports, governing board and child protection policy will be published on the Accounts and registration page. They are not yet added in this draft.",
    bn: "নিবন্ধন ও হিসাব: আমাদের নিবন্ধন নম্বর, ৮০জি/১২এ-র তথ্য, অডিট করা হিসাব, বার্ষিক প্রতিবেদন, পরিচালন সমিতি ও শিশু সুরক্ষা নীতি 'হিসাব ও নিবন্ধন' পাতায় প্রকাশ করা হবে। এই খসড়ায় এখনও যোগ হয়নি।",
    hi: "पंजीकरण और हिसाब-किताब: हमारी पंजीकरण संख्याएँ, 80G/12A विवरण, अंकेक्षित हिसाब-किताब, वार्षिक रिपोर्टें, संचालन मंडल और बाल संरक्षण नीति ‘हिसाब-किताब और पंजीकरण’ पेज पर प्रकाशित की जाएँगी। इस मसौदे में ये अभी नहीं जोड़ी गई हैं।",
  },
];

const tok = (s: string) => (s.toLowerCase().match(/[\p{L}\p{M}\p{N}]+/gu) ?? []).filter((w) => w.length > 1);
const STOP = new Set("who when why which won was were has have had been will would the and for how what does do can you your are is to of in on a an i we me my it with about this that need want get please tell".split(" "));

export function retrieve(q: string, n = 3, min = 1): Chunk[] {
  const qt = new Set(tok(q).filter((w) => !STOP.has(w)));
  if (!qt.size) return [];
  return KB.map((c) => {
    const kw = new Set(tok(c.kw));
    const bag = new Set(tok(c.en + " " + c.bn + " " + c.hi));
    let s = 0;
    for (const t of qt) {
      if (kw.has(t)) s += 3;
      else if (bag.has(t)) s += 1;
      else if (t.length > 3) {
        // loose stem match (adopt / adoption) against keywords only
        for (const b of kw) if (b.length > 3 && b.startsWith(t.slice(0, 5)) && t.startsWith(b.slice(0, 5))) { s += 2; break; }
      }
    }
    return { c, s };
  })
    .filter((x) => x.s >= min)
    .sort((a, b) => b.s - a.s)
    .slice(0, n)
    .map((x) => x.c);
}

export const text = (c: Chunk, l: Lang) => c[l];
