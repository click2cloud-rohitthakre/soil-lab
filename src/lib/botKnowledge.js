// AgriBot knowledge base — used for offline answers (no Claude key) and to
// ground the Claude system prompt. Each intent: keyword triggers + en/hi/mr answer.
// Keep answers informative (2–4 sentences) and factual to the app.

export const CONTACT_LINE = "📞 +91 7263975000 · ✉ contact@agripilot.ai";

export const BOT_INTENTS = [
  {
    id: "about",
    kw: ["what is", "kya hai", "about", "agripilot", "who are you", "kaun ho", "introduction", "company", "कंपनी", "क्या है"],
    en: "AgriPilot.ai is an AI-based soil testing lab. We test farmers' soil and give an easy, colourful Soil Health Report with crop-wise fertilizer advice — plus AI tools like Soil Scan, Crop Disease Scan and a voice advisor in Hindi & Marathi. Supported by Click2Cloud & Microsoft Research.",
    hi: "AgriPilot.ai एक AI-आधारित मिट्टी जाँच लैब है. हम किसानों की मिट्टी जाँचते हैं और आसान, रंगीन Soil Health Report + फसल अनुसार खाद सलाह देते हैं — साथ में Soil Scan, Crop Disease Scan और हिंदी/मराठी आवाज़ सलाहकार. Click2Cloud व Microsoft Research द्वारा समर्थित.",
    mr: "AgriPilot.ai ही AI-आधारित माती चाचणी प्रयोगशाळा आहे. आम्ही शेतकऱ्यांची माती तपासतो आणि सोपा, रंगीत Soil Health Report + पिकानुसार खत सल्ला देतो — सोबत Soil Scan, Crop Disease Scan व हिंदी/मराठी आवाज सल्लागार. Click2Cloud व Microsoft Research समर्थित.",
  },
  {
    id: "contact",
    kw: ["contact", "phone", "call", "number", "email", "human", "baat karni", "sampark", "बात", "संपर्क", "फोन", "helpline", "customer care"],
    en: `Talk to our team anytime — ${CONTACT_LINE}. Use the Call, WhatsApp or Email buttons just below this chat.`,
    hi: `हमारी टीम से कभी भी बात करें — ${CONTACT_LINE}. इस चैट के नीचे Call/WhatsApp/Email बटन इस्तेमाल करें.`,
    mr: `आमच्या टीमशी कधीही बोला — ${CONTACT_LINE}. या चॅटच्या खाली Call/WhatsApp/Email बटण वापरा.`,
  },
  {
    id: "price",
    kw: ["price", "cost", "charge", "fee", "rate", "paisa", "kitna", "kimat", "kitne ka", "कीमत", "शुल्क", "पैसे", "दर", "how much"],
    en: `Soil test charges depend on the package (basic pH-N-P-K vs full micronutrient panel). For exact pricing please contact our team — ${CONTACT_LINE}. Inside the app, you can create and track invoices in the Billing section.`,
    hi: `मिट्टी जाँच का शुल्क पैकेज पर निर्भर है (बेसिक pH-N-P-K बनाम पूरा माइक्रोन्यूट्रिएंट पैनल). सही कीमत के लिए संपर्क करें — ${CONTACT_LINE}. ऐप के Billing सेक्शन में इनवॉइस बना/देख सकते हैं.`,
    mr: `माती चाचणीचे शुल्क पॅकेजवर अवलंबून (बेसिक pH-N-P-K वा संपूर्ण मायक्रोन्यूट्रिएंट पॅनेल). नेमक्या किमतीसाठी संपर्क करा — ${CONTACT_LINE}. अ‍ॅपच्या Billing विभागात इनव्हॉइस बनवा/पाहा.`,
  },
  {
    id: "howtest",
    kw: ["how to test", "soil test", "test kaise", "jaanch kaise", "register sample", "sample dena", "process", "कैसे जाँच", "जाँच कैसे", "मिट्टी जाँच"],
    en: "Steps: (1) Register the client and sample under Samples → New. (2) Enter the lab readings (or auto-fill from the machine/CSV). (3) A colourful Soil Health Report with a crop-wise fertilizer plan is generated automatically — print, listen to it, or share by QR/WhatsApp.",
    hi: "स्टेप्स: (1) Samples → New में क्लाइंट व सैंपल रजिस्टर करें. (2) लैब रीडिंग भरें (या मशीन/CSV से ऑटो-फिल). (3) रंगीन Soil Health Report + फसल अनुसार खाद योजना अपने आप बन जाती है — प्रिंट करें, सुनें, या QR/WhatsApp से शेयर करें.",
    mr: "पायऱ्या: (1) Samples → New मध्ये क्लायंट व सॅम्पल नोंदवा. (2) प्रयोगशाळा रीडिंग भरा (किंवा मशीन/CSV वरून ऑटो-फिल). (3) रंगीत Soil Health Report + पिकानुसार खत योजना आपोआप तयार — प्रिंट, ऐका, किंवा QR/WhatsApp शेअर करा.",
  },
  {
    id: "sampling",
    kw: ["collect sample", "sample kaise le", "sampling", "kitni mitti", "how to collect", "depth", "gehrai", "kaise nikale", "नमूना कैसे", "कितनी मिट्टी", "sample lene"],
    en: "Good sampling: take soil from 8–10 spots across the field in a zig-zag, at 0–15 cm depth (for field crops). Mix it well, remove stones/roots, and keep about 500 g. Avoid bunds, wet patches, and manure heaps. Air-dry in shade before submitting.",
    hi: "सही नमूना: खेत में ज़िग-ज़ैग तरीके से 8–10 जगह से 0–15 सेमी गहराई की मिट्टी लें. अच्छी तरह मिलाकर पत्थर/जड़ें हटाएँ, ~500 ग्राम रखें. मेड़, गीली जगह और खाद के ढेर से बचें. छाँव में सुखाकर जमा करें.",
    mr: "योग्य नमुना: शेतात झिग-झॅग पद्धतीने 8–10 ठिकाणांहून 0–15 सेमी खोलीची माती घ्या. नीट मिसळून दगड/मुळे काढा, ~500 ग्रॅम ठेवा. बांध, ओल्या जागा व खताचे ढीग टाळा. सावलीत वाळवून द्या.",
  },
  {
    id: "howoften",
    kw: ["how often", "kitni baar", "kab test", "frequency", "every year", "kitne saal", "कितनी बार", "कब जाँच"],
    en: "Test your soil at least once a year — ideally before each main sowing season. Intensive/irrigated fields benefit from testing every season; otherwise every 2–3 years is a good minimum.",
    hi: "मिट्टी की जाँच साल में कम-से-कम एक बार करें — सबसे अच्छा हर मुख्य बुवाई से पहले. गहन/सिंचित खेतों के लिए हर सीज़न, वरना हर 2–3 साल में ज़रूर.",
    mr: "माती किमान वर्षातून एकदा तपासा — उत्तम म्हणजे प्रत्येक मुख्य पेरणीपूर्वी. सघन/बागायती शेतासाठी दर हंगाम, अन्यथा दर 2–3 वर्षांनी नक्की.",
  },
  {
    id: "report",
    kw: ["report", "riport", "pdf", "health report", "score", "rating", "रिपोर्ट", "स्कोर"],
    en: "The Soil Health Report shows each parameter with a colour rating and an overall Soil Health Score out of 100 (80+ Excellent, 60+ Good, 40+ Fair, below 40 Poor). It also lists a crop-wise fertilizer plan. Open a sample → 'View report' to print, listen, or share.",
    hi: "Soil Health Report हर पैरामीटर को रंग-रेटिंग के साथ और कुल Soil Health Score (100 में से) दिखाती है (80+ उत्तम, 60+ अच्छा, 40+ ठीक, 40 से कम कमज़ोर). साथ में फसल अनुसार खाद योजना. सैंपल खोलें → 'View report'.",
    mr: "Soil Health Report प्रत्येक घटक रंग-रेटिंगसह व एकूण Soil Health Score (100 पैकी) दाखवतो (80+ उत्कृष्ट, 60+ चांगला, 40+ बरा, 40 खाली कमकुवत). सोबत पिकानुसार खत योजना. सॅम्पल उघडा → 'View report'.",
  },
  {
    id: "ph",
    kw: ["ph", "acidic", "alkaline", "amliya", "khari", "kshariya", "पीएच", "अम्लीय", "क्षारीय"],
    en: "pH shows if soil is acidic or alkaline. 6.5–7.5 is neutral and ideal for most crops. Below 6.5 is acidic — add agricultural lime. Above 8.5 is alkaline/sodic — add gypsum and improve drainage. Very high/low pH locks up nutrients.",
    hi: "pH बताता है मिट्टी अम्लीय है या क्षारीय. 6.5–7.5 उदासीन और अधिकांश फसलों के लिए आदर्श. 6.5 से कम अम्लीय — चूना डालें. 8.5 से ऊपर क्षारीय/सोडिक — जिप्सम डालें व जल-निकासी सुधारें. बहुत ज़्यादा/कम pH पोषक तत्व रोक देता है.",
    mr: "pH दर्शवतो माती आम्ल की क्षार. 6.5–7.5 उदासीन व बहुतांश पिकांसाठी आदर्श. 6.5 खाली आम्ल — चुना टाका. 8.5 वर क्षार/सोडिक — जिप्सम टाका व निचरा सुधारा. खूप जास्त/कमी pH अन्नद्रव्ये अडवतो.",
  },
  {
    id: "npk",
    kw: ["npk", "nitrogen", "phosphorus", "potassium", "potash", "n p k", "nitrojan", "पोटाश", "नाइट्रोजन", "फॉस्फोरस", "स्फुरद", "पालाश"],
    en: "N (Nitrogen) drives leafy green growth, P (Phosphorus) helps roots & flowering, K (Potassium/potash) improves fruit quality & disease resistance. The report rates each Low/Medium/High and suggests doses — commonly Urea for N, DAP/SSP for P, and MOP for K.",
    hi: "N (नाइट्रोजन) हरी-पत्ती वृद्धि, P (फॉस्फोरस) जड़ व फूल, K (पोटाश) फल गुणवत्ता व रोग प्रतिरोध बढ़ाता है. रिपोर्ट हर को Low/Medium/High रेट करके खुराक बताती है — आमतौर पर N के लिए यूरिया, P के लिए DAP/SSP, K के लिए MOP.",
    mr: "N (नत्र) हिरवी वाढ, P (स्फुरद) मुळे व फुले, K (पालाश) फळ गुणवत्ता व रोगप्रतिकार वाढवतो. रिपोर्ट प्रत्येक Low/Medium/High रेट करून मात्रा सांगते — साधारण N साठी युरिया, P साठी DAP/SSP, K साठी MOP.",
  },
  {
    id: "oc",
    kw: ["organic carbon", "organic matter", "oc", "jaivik", "compost", "fym", "gobar", "जैविक", "कार्बन", "कंपोस्ट"],
    en: "Organic carbon shows soil fertility and life. Below 0.5% is low — add 2–4 tonne/acre well-rotted FYM or compost, use green manure, and return crop residue. Higher organic matter holds water and nutrients better.",
    hi: "जैविक कार्बन मिट्टी की उर्वरता व जीवन दिखाता है. 0.5% से कम कम है — 2–4 टन/एकड़ सड़ी गोबर खाद/कम्पोस्ट डालें, हरी खाद व फसल अवशेष लौटाएँ. ज़्यादा जैविक पदार्थ पानी व पोषक बेहतर रोकता है.",
    mr: "सेंद्रिय कर्ब मातीची सुपीकता व जीवन दर्शवतो. 0.5% खाली कमी — 2–4 टन/एकर कुजलेले शेणखत/कंपोस्ट टाका, हिरवळीचे खत व पिकाचे अवशेष परत द्या. जास्त सेंद्रिय पदार्थ पाणी व अन्नद्रव्ये चांगले धरतो.",
  },
  {
    id: "deficiency",
    kw: ["yellow leaves", "patti peeli", "deficiency", "kami", "symptom", "leaves", "peela", "पीली पत्ती", "कमी", "लक्षण"],
    en: "Quick clues: yellowing of older/lower leaves → Nitrogen shortage; yellow between veins → Iron/Magnesium; brown scorched leaf edges → Potassium; purple/dark leaves → Phosphorus. Confirm with a soil test, and try Crop Disease Scan for a leaf photo diagnosis.",
    hi: "संकेत: पुरानी/निचली पत्तियाँ पीली → नाइट्रोजन की कमी; नसों के बीच पीलापन → आयरन/मैग्नीशियम; पत्ती के किनारे भूरे/झुलसे → पोटाश; बैंगनी/गहरी पत्तियाँ → फॉस्फोरस. मिट्टी जाँच से पुष्टि करें, और पत्ती फोटो के लिए Crop Disease Scan आज़माएँ.",
    mr: "संकेत: जुनी/खालची पाने पिवळी → नत्र कमी; शिरांमध्ये पिवळेपणा → लोह/मॅग्नेशियम; पानाच्या कडा तपकिरी/करपट → पालाश; जांभळी/गडद पाने → स्फुरद. माती चाचणीने खात्री करा, आणि पानाच्या फोटोसाठी Crop Disease Scan वापरा.",
  },
  {
    id: "fertilizer",
    kw: ["fertilizer", "khaad", "urea", "dap", "mop", "ssp", "dose", "kitna daale", "खाद", "यूरिया", "उर्वरक", "मात्रा"],
    en: "The app converts your soil's Low/Medium/High status + the crop's requirement into per-acre doses (e.g. kg of Urea, DAP/SSP, MOP). Apply P & K and part of N at sowing (basal), and the rest of N in 2–3 top-dressings. Open a sample to see its exact plan.",
    hi: "ऐप आपकी मिट्टी की Low/Medium/High स्थिति + फसल की ज़रूरत को प्रति-एकड़ खुराक में बदलता है (जैसे कितने किलो यूरिया, DAP/SSP, MOP). P व K और N का हिस्सा बुवाई पर (बेसल), बाकी N 2–3 टॉप-ड्रेसिंग में. सैंपल खोलकर सटीक योजना देखें.",
    mr: "अ‍ॅप तुमच्या मातीची Low/Medium/High स्थिती + पिकाची गरज प्रति-एकर मात्रेत बदलतो (उदा. किती किलो युरिया, DAP/SSP, MOP). P व K आणि N चा भाग पेरणीला (बेसल), उरलेला N 2–3 टॉप-ड्रेसिंगमध्ये. सॅम्पल उघडून नेमकी योजना पाहा.",
  },
  {
    id: "micronutrient",
    kw: ["zinc", "iron", "boron", "sulphur", "micronutrient", "jasta", "loha", "sukshm", "जिंक", "लोहा", "बोरॉन", "गंधक", "सूक्ष्म"],
    en: "Common micronutrient fixes: Zinc deficient → 10 kg/acre zinc sulphate; Iron → foliar spray 0.5% ferrous sulphate; Boron → 2 kg/acre borax (don't overdo); Sulphur → gypsum. The report flags these automatically when tested.",
    hi: "सामान्य सूक्ष्म-पोषक उपाय: ज़िंक कमी → 10 किग्रा/एकड़ ज़िंक सल्फेट; आयरन → 0.5% फेरस सल्फेट फोलियर स्प्रे; बोरॉन → 2 किग्रा/एकड़ बोरेक्स (ज़्यादा नहीं); गंधक → जिप्सम. जाँच में रिपोर्ट इन्हें अपने आप बताती है.",
    mr: "सामान्य सूक्ष्म-अन्नद्रव्य उपाय: जस्त कमी → 10 किलो/एकर झिंक सल्फेट; लोह → 0.5% फेरस सल्फेट फवारणी; बोरॉन → 2 किलो/एकर बोरॅक्स (जास्त नको); गंधक → जिप्सम. तपासणीत रिपोर्ट हे आपोआप दाखवते.",
  },
  {
    id: "disease",
    kw: ["disease", "leaf scan", "patti", "bimari", "keeda", "rog", "crop disease", "पत्ती", "बीमारी", "रोग", "किडा"],
    en: "Open Crop Disease Scan (green camera button), take a close-up photo of the affected leaf, and AI identifies the likely disease/deficiency and its treatment — with chemical, organic and prevention options.",
    hi: "Crop Disease Scan (हरा कैमरा बटन) खोलें, प्रभावित पत्ती की क्लोज़-अप फोटो लें, AI संभावित बीमारी/कमी और इलाज बताएगा — केमिकल, जैविक व रोकथाम विकल्पों के साथ.",
    mr: "Crop Disease Scan (हिरवा कॅमेरा) उघडा, प्रभावित पानाचा क्लोज-अप फोटो घ्या, AI संभाव्य रोग/कमतरता व उपचार सांगेल — रासायनिक, सेंद्रिय व प्रतिबंध पर्यायांसह.",
  },
  {
    id: "soilscan",
    kw: ["soil scan", "soil colour", "soil color", "soil type", "mitti photo", "mitti kaisi", "मिट्टी फोटो", "soil kaisi", "मिट्टी प्रकार"],
    en: "Open Soil Scan (brown camera button) and photograph bare soil — AI estimates its colour, texture and likely type (black/red/alluvial etc.). Remember it's a visual estimate; a lab test gives the exact pH and N-P-K.",
    hi: "Soil Scan (भूरा कैमरा बटन) खोलें और खुली मिट्टी की फोटो लें — AI रंग, टेक्सचर व संभावित प्रकार (काली/लाल/जलोढ़ आदि) बताएगा. याद रखें यह दृश्य अनुमान है; सटीक pH व N-P-K के लिए लैब जाँच.",
    mr: "Soil Scan (तपकिरी कॅमेरा) उघडा व मोकळ्या मातीचा फोटो घ्या — AI रंग, पोत व संभाव्य प्रकार (काळी/लाल/गाळाची इ.) सांगेल. लक्षात ठेवा हा दृश्य अंदाज आहे; नेमक्या pH व N-P-K साठी प्रयोगशाळा.",
  },
  {
    id: "pesticide",
    kw: ["pesticide", "dawai", "dawa", "spray", "chidkav", "insecticide", "fungicide", "herbicide", "bottle", "product", "davai", "दवाई", "दवा", "कीटकनाशक", "स्प्रे", "छिड़काव"],
    en: "Open Pesticide Scan and photograph the bottle label — AI reads it and explains the product type, active ingredient, target pests/crops, dose (per acre & per pump), how/when to spray, waiting period, and safety. Always follow the printed label; wear gloves & mask and never spray against the wind.",
    hi: "Pesticide Scan खोलें और बोतल के लेबल की फोटो लें — AI उसे पढ़कर product type, active ingredient, target कीट/फसल, dose (प्रति एकड़ व प्रति पंप), कैसे/कब छिड़कें, प्रतीक्षा अवधि और safety बताएगा. हमेशा लेबल मानें; दस्ताने-मास्क पहनें, हवा के विरुद्ध न छिड़कें.",
    mr: "Pesticide Scan उघडा व बाटलीच्या लेबलचा फोटो घ्या — AI ते वाचून product type, active ingredient, लक्ष्य कीड/पीक, dose (प्रति एकर व प्रति पंप), कसे/केव्हा फवारावे, प्रतीक्षा काळ व safety सांगेल. नेहमी लेबल पाळा; हातमोजे-मास्क घाला, वाऱ्याविरुद्ध फवारू नका.",
  },
  {
    id: "crop",
    kw: ["which crop", "crop recommend", "kaunsi fasal", "best crop", "fasal", "pik", "फसल", "कौनसी फसल", "पीक"],
    en: "Open a tested sample and tap 'Suggest best crops' in the AI Soil Advisor — it recommends crops that suit your soil's pH and nutrients. The Season Companion then gives a month-by-month plan, and the Crops page has a full fertilizer reference.",
    hi: "जाँचा हुआ सैंपल खोलें और AI Soil Advisor में 'Suggest best crops' दबाएँ — यह आपकी मिट्टी के pH व पोषक अनुसार फसल सुझाता है. फिर Season Companion महीना-दर-महीना योजना, और Crops पेज पर पूरी खाद जानकारी.",
    mr: "तपासलेला सॅम्पल उघडा व AI Soil Advisor मध्ये 'Suggest best crops' दाबा — तुमच्या मातीच्या pH व अन्नद्रव्यांनुसार पीक सुचवते. मग Season Companion महिना-दर-महिना योजना, व Crops पेजवर संपूर्ण खत माहिती.",
  },
  {
    id: "season",
    kw: ["season companion", "crop calendar", "calendar", "kab boye", "kab daale", "sowing", "फसल कैलेंडर", "कब बोएं"],
    en: "The AI Season Companion (on a sample page with a chosen crop) gives a stage-by-stage plan: land prep & basal dose → top-dressings → flowering care → harvest, tuned to your soil. You can share the whole plan on WhatsApp.",
    hi: "AI Season Companion (सैंपल पेज पर चुनी फसल के साथ) चरण-दर-चरण योजना देता है: खेत तैयारी व बेसल → टॉप-ड्रेसिंग → फूल देखभाल → कटाई, आपकी मिट्टी अनुसार. पूरी योजना WhatsApp पर शेयर कर सकते हैं.",
    mr: "AI Season Companion (सॅम्पल पेजवर निवडलेल्या पिकासह) टप्प्याटप्प्याने योजना देतो: शेत तयारी व बेसल → टॉप-ड्रेसिंग → फुलोरा काळजी → काढणी, तुमच्या मातीनुसार. संपूर्ण योजना WhatsApp शेअर करा.",
  },
  {
    id: "map",
    kw: ["map", "naksha", "soil map", "soil groups", "नक्शा", "मानचित्र", "मृदा नक्शा"],
    en: "The Map page plots all your samples by location, and has an 'India Soil Groups' layer (Black/Red/Alluvial/Laterite) plus scientific soil layers (clay, sand, organic carbon, pH). Great for seeing regional soil at a glance.",
    hi: "Map पेज आपके सभी सैंपल जगह अनुसार दिखाता है, और 'India Soil Groups' लेयर (काली/लाल/जलोढ़/लैटेराइट) + वैज्ञानिक लेयर (clay, sand, organic carbon, pH). इलाके की मिट्टी एक नज़र में.",
    mr: "Map पेज तुमचे सर्व सॅम्पल स्थानानुसार दाखवतो, आणि 'India Soil Groups' लेयर (काळी/लाल/गाळाची/जांभी) + वैज्ञानिक लेयर. प्रदेशातील माती एका नजरेत.",
  },
  {
    id: "billing",
    kw: ["billing", "invoice", "bill", "receipt", "revenue", "इनवॉइस", "बिल", "बिलिंग"],
    en: "The Billing section lets you raise invoices for a client/sample, mark them paid, print a professional invoice PDF, and see revenue (total, this month, outstanding). Tap 'Bill this sample' on a sample to prefill it.",
    hi: "Billing सेक्शन में क्लाइंट/सैंपल का इनवॉइस बनाएँ, paid मार्क करें, प्रोफेशनल इनवॉइस PDF प्रिंट करें, और रेवेन्यू देखें (कुल, इस माह, बकाया). सैंपल पर 'Bill this sample' से प्री-फिल.",
    mr: "Billing विभागात क्लायंट/सॅम्पलचे इनव्हॉइस बनवा, paid करा, प्रोफेशनल इनव्हॉइस PDF प्रिंट करा, व महसूल पाहा (एकूण, या महिन्यात, थकबाकी). सॅम्पलवर 'Bill this sample' ने प्री-फिल.",
  },
  {
    id: "voice",
    kw: ["voice", "awaaz", "language", "bhasha", "hindi", "marathi", "sun", "आवाज", "भाषा", "हिंदी", "मराठी", "बोल"],
    en: "Yes — reports and AI answers can be read aloud, and everything works in English, Hindi and Marathi. In this chat you can tap the 🎤 mic to speak your question, and 🔊 to hear the reply.",
    hi: "हाँ — रिपोर्ट व AI जवाब आवाज़ में सुन सकते हैं, और सब कुछ अंग्रेज़ी/हिंदी/मराठी में चलता है. इस चैट में 🎤 दबाकर बोलें और 🔊 से जवाब सुनें.",
    mr: "होय — रिपोर्ट व AI उत्तरे आवाजात ऐका, आणि सर्व इंग्रजी/हिंदी/मराठीत चालते. या चॅटमध्ये 🎤 दाबून बोला व 🔊 ने उत्तर ऐका.",
  },
  {
    id: "greeting",
    kw: ["hi", "hello", "hey", "namaste", "namaskar", "hii", "helo", "नमस्ते", "नमस्कार", "हाय", "हॅलो"],
    en: "Namaste! 🌱 I'm AgriBot from AgriPilot.ai. I can explain soil health, pH, N-P-K, fertilizers and crops, guide you through the app, or connect you to our team. What would you like to know?",
    hi: "नमस्ते! 🌱 मैं AgriPilot.ai का AgriBot हूँ. मैं मिट्टी स्वास्थ्य, pH, N-P-K, खाद व फसल समझा सकता हूँ, ऐप में मदद कर सकता हूँ, या टीम से जोड़ सकता हूँ. क्या जानना चाहेंगे?",
    mr: "नमस्कार! 🌱 मी AgriPilot.ai चा AgriBot. मी माती आरोग्य, pH, N-P-K, खत व पीक समजावतो, अ‍ॅपमध्ये मदत करतो, किंवा टीमशी जोडतो. काय जाणून घ्यायचे आहे?",
  },
  {
    id: "thanks",
    kw: ["thanks", "thank you", "dhanyavaad", "shukriya", "धन्यवाद", "शुक्रिया", "thx"],
    en: `You're welcome! 🌱 Happy farming. For anything more, our team is here — ${CONTACT_LINE}.`,
    hi: `आपका स्वागत है! 🌱 खेती शुभ हो. और कुछ भी हो तो टीम हाज़िर है — ${CONTACT_LINE}.`,
    mr: `आपले स्वागत! 🌱 शेती छान होवो. आणखी काही असल्यास टीम आहेच — ${CONTACT_LINE}.`,
  },
];

export const BOT_FALLBACK = {
  en: `Good question! I'm not fully sure about that one. Our AgriPilot.ai team will help you right away — ${CONTACT_LINE}. You can also ask me about soil health, pH, N-P-K, fertilizers, crops, or how to use the app.`,
  hi: `अच्छा सवाल! इसका पूरा जवाब मुझे ठीक से नहीं पता. हमारी AgriPilot.ai टीम तुरंत मदद करेगी — ${CONTACT_LINE}. आप मुझसे मिट्टी स्वास्थ्य, pH, N-P-K, खाद, फसल या ऐप के बारे में भी पूछ सकते हैं.`,
  mr: `छान प्रश्न! याचे पूर्ण उत्तर मला नक्की माहित नाही. आमची AgriPilot.ai टीम लगेच मदत करेल — ${CONTACT_LINE}. तुम्ही मला माती आरोग्य, pH, N-P-K, खत, पीक किंवा अ‍ॅपबद्दलही विचारू शकता.`,
};

// Score-based matcher: multi-word keyword hits weigh more; best intent wins.
export function botReply(message, lang = "en") {
  const m = " " + String(message).toLowerCase().trim() + " ";
  let best = null;
  let bestScore = 0;
  for (const intent of BOT_INTENTS) {
    let score = 0;
    for (const k of intent.kw) {
      if (m.includes(k)) score += k.includes(" ") ? 3 : 1;
    }
    if (score > bestScore) { bestScore = score; best = intent; }
  }
  if (best && bestScore > 0) return { answer: best[lang] || best.en, escalate: false, intent: best.id };
  return { answer: BOT_FALLBACK[lang] || BOT_FALLBACK.en, escalate: true, intent: "fallback" };
}
