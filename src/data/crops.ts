import { CropInfo, LanguageCode, LocalizedText, SoilInputs } from '../types/agri';

function makeTips(
  crop: LocalizedText,
  soilsText: LocalizedText,
  npk: { n: number; p: number; k: number },
  ph: [number, number],
  disease: LocalizedText,
  remedy: LocalizedText,
  waterLevel: 'low' | 'moderate' | 'high'
): Pick<
  CropInfo,
  'sowingTip' | 'fertilizerTip' | 'irrigationTip' | 'commonDisease' | 'diseaseRemedy' | 'harvestTip'
> {
  const waterAdvice: Record<'low' | 'moderate' | 'high', LocalizedText> = {
    low: {
      en: 'Light irrigation every 10–14 days. Avoid over-watering; drip works best.',
      kn: '10–14 ದಿನಕ್ಕೊಮ್ಮೆ ಹಗುರ ನೀರಾವರಿ ನೀಡಿ. ಹನಿ ನೀರಾವರಿ ಉತ್ತಮ.',
      hi: 'हर 10–14 दिन में हल्की सिंचाई करें। ड्रिप सिंचाई सर्वोत्तम है।',
      ta: '10–14 நாட்களுக்கு ஒருமுறை இலேசான பாசனம்; சொட்டு நீர் சிறந்தது.',
      te: '10–14 రోజులకు ఒకసారి తేలికపాటి నీరు పెట్టండి; డ్రిప్ ఉత్తమం.',
      mr: '10–14 दिवसांनी हलके पाणी द्या; ठिबक सिंचन सर्वोत्तम.',
    },
    moderate: {
      en: 'Irrigate every 6–8 days, keeping soil moist at flowering and fruit/grain fill.',
      kn: '6–8 ದಿನಕ್ಕೊಮ್ಮೆ ನೀರು ಹಾಯಿಸಿ; ಹೂವು ಹಾಗೂ ಕಾಳು ಕಟ್ಟುವಾಗ ತೇವಾಂಶ ಕಾಪಾಡಿ.',
      hi: 'हर 6–8 दिन में सिंचाई करें; फूल व दाना बनने पर नमी बनाए रखें।',
      ta: '6–8 நாட்களுக்கு ஒருமுறை பாசனம்; பூக்கும் மற்றும் காய் பிடிக்கும் நேரத்தில் ஈரப்பதம் காக்கவும்.',
      te: '6–8 రోజులకు ఒకసారి నీరు పెట్టండి; పూత, గింజ దశలో తేమ నిలుపండి.',
      mr: '6–8 दिवसांनी सिंचन करा; फुलोरा व दाणे भरताना ओलावा टिकवा.',
    },
    high: {
      en: 'Consistent moisture required; irrigate every 3–5 days with proper drainage channels.',
      kn: 'ನಿರಂತರ ತೇವಾಂಶ ಅಗತ್ಯ; 3–5 ದಿನಕ್ಕೊಮ್ಮೆ ನೀರು ನೀಡಿ, ಬಸಿಕಾಲುವೆ ವ್ಯವಸ್ಥೆ ಮಾಡಿ.',
      hi: 'निरंतर नमी आवश्यक; 3–5 दिन में सिंचाई करें और जल निकासी रखें।',
      ta: 'தொடர் ஈரப்பதம் அவசியம்; 3–5 நாட்களுக்கு ஒருமுறை பாசனம் மற்றும் வடிகால் அமைக்கவும்.',
      te: 'నిరంతర తేమ అవసరం; 3–5 రోజులకు ఒకసారి నీరు మరియు నీటి పారుదల ఉంచండి.',
      mr: 'सतत ओलावा गरजेचा; 3–5 दिवसांनी पाणी व योग्य निचरा ठेवा.',
    },
  };

  return {
    sowingTip: {
      en: `Prepare well-ploughed ${soilsText.en} seedbeds. Use certified treated seeds of ${crop.en} and maintain target pH ${ph[0]}–${ph[1]}.`,
      kn: `${soilsText.kn} ಮಣ್ಣನ್ನು ಚೆನ್ನಾಗಿ ಉಳುಮೆ ಮಾಡಿ, ದೃಢೀಕೃತ ${crop.kn} ಬೀಜಗಳನ್ನು pH ${ph[0]}–${ph[1]} ನಲ್ಲಿ ಬಿತ್ತಿ.`,
      hi: `${soilsText.hi} खेत को अच्छी तरह तैयार करें और pH ${ph[0]}–${ph[1]} में उपचारित ${crop.hi} बीज बोएं।`,
      ta: `${soilsText.ta} நிலத்தை நன்கு உழுது, pH ${ph[0]}–${ph[1]} அளவில் தரமான ${crop.ta} விதைகளை விதைக்கவும்.`,
      te: `${soilsText.te} నేలను బాగా దున్ని, pH ${ph[0]}–${ph[1]} లో శుద్ధి చేసిన ${crop.te} విత్తనాలు వేయండి.`,
      mr: `${soilsText.mr} जमीन चांगली नांगरून pH ${ph[0]}–${ph[1]} मध्ये प्रमाणित ${crop.mr} बियाणे पेरा.`,
    },
    fertilizerTip: {
      en: `Target NPK ${npk.n}:${npk.p}:${npk.k} kg/ha. Mix farmyard manure before sowing and split nitrogen across two top-dressings.`,
      kn: `ಗುರಿ NPK ${npk.n}:${npk.p}:${npk.k} kg/ha. ಬಿತ್ತನೆಗೆ ಮುನ್ನ ಕೊಟ್ಟಿಗೆ ಗೊಬ್ಬರ ನೀಡಿ ಸಾರಜನಕವನ್ನು ಎರಡು ಹಂತದಲ್ಲಿ ನೀಡಿ.`,
      hi: `लक्ष्य NPK ${npk.n}:${npk.p}:${npk.k} kg/ha रखें। गोबर की खाद पहले मिलाएं और नाइट्रोजन दो किस्तों में दें।`,
      ta: `இலக்கு NPK ${npk.n}:${npk.p}:${npk.k} kg/ha. தொழு உரம் அடி உரமாக இட்டு நைட்ரஜனை இரு தவணைகளில் இடவும்.`,
      te: `లక్ష్య NPK ${npk.n}:${npk.p}:${npk.k} kg/ha. పశువుల ఎరువు ముందుగా వేసి నైట్రోజన్‌ను రెండు విడతలుగా ఇవ్వండి.`,
      mr: `लक्ष्य NPK ${npk.n}:${npk.p}:${npk.k} kg/ha ठेवा. शेणखत पेरणीपूर्वी देऊन नत्र दोन हप्त्यांत द्या.`,
    },
    irrigationTip: waterAdvice[waterLevel],
    commonDisease: disease,
    diseaseRemedy: remedy,
    harvestTip: {
      en: `Harvest ${crop.en} at physiological maturity on a dry morning. Clean, grade, and store in cool ventilated bags.`,
      kn: `${crop.kn} ಬೆಳೆಯನ್ನು ಒಣ ಬೆಳಗಿನ ಸಮಯದಲ್ಲಿ ಕಟಾವು ಮಾಡಿ, ಶುಚಿಗೊಳಿಸಿ ತಂಪಾದ ಗಾಳಿಯಾಡುವ ಚೀಲಗಳಲ್ಲಿ ಸಂಗ್ರಹಿಸಿ.`,
      hi: `${crop.hi} की कटाई पूरी परिपक्वता पर सूखी सुबह में करें। साफ कर ठंडे व हवादार बोरों में रखें।`,
      ta: `${crop.ta} முழு முதிர்ச்சியில் உலர்ந்த காலையில் அறுவடை செய்து, குளிர்ந்த காற்றோட்ட இடத்தில் சேமிக்கவும்.`,
      te: `${crop.te} పూర్తి పరిపక్వతకు వచ్చాక పొడి ఉదయాన కోసి, శుభ్రం చేసి చల్లని ప్రదేశంలో నిల్వ చేయండి.`,
      mr: `${crop.mr} पूर्ण पक्व झाल्यावर कोरड्या सकाळी कापणी करा व थंड हवेशीर पोत्यांत साठवा.`,
    },
  };
}

const SOIL_TEXT = {
  alluvialRed: { en: 'alluvial or loamy', kn: 'ಮೆಕ್ಕಲು ಅಥವಾ ಕೆಂಪು', hi: 'जलोढ़ या दोमट', ta: 'வண்டல் அல்லது செம்மண்', te: 'ఒండ్రు లేదా ఎర్ర', mr: 'गाळाची किंवा दोमट' },
  redLoamy: { en: 'red loamy', kn: 'ಕೆಂಪು ಗೋಡು', hi: 'लाल दोमट', ta: 'செம்மண்', te: 'ఎర్ర', mr: 'तांबडी दोमट' },
  blackCotton: { en: 'black cotton', kn: 'ಕಪ್ಪು ಹತ್ತಿ', hi: 'काली कपास', ta: 'கரிசல்', te: 'నల్లరేగడి', mr: 'काळी कापसाची' },
  sandyLoam: { en: 'sandy loam', kn: 'ಮರಳು ಮಿಶ್ರಿತ', hi: 'बलुई दोमट', ta: 'மணல் சார்ந்த', te: 'ఇసుక', mr: 'वालुकामय' },
  laterite: { en: 'laterite or loamy', kn: 'ಜಂಬಿಟ್ಟಿಗೆ', hi: 'लैटेराइट', ta: 'லேட்டரைட்', te: 'లాటరైట్', mr: 'जांभी' },
};

export const CROPS_DATA: CropInfo[] = [
  {
    id: 'rice',
    category: 'cereals',
    name: { en: 'Rice (Paddy)', kn: 'ಭತ್ತ', hi: 'धान (चावल)', ta: 'நெல்', te: 'వరి', mr: 'भात (तांदूळ)' },
    scientificName: 'Oryza sativa',
    soils: ['alluvial', 'clay', 'red_loamy'],
    seasons: ['kharif', 'rabi'],
    npk: { n: 100, p: 50, k: 50 },
    phRange: [5.5, 6.8],
    tempRange: [22, 34],
    rainfallRange: [120, 260],
    durationDays: '115–145',
    waterNeed: 'high',
    yieldPerAcre: '22–28 q/acre',
    ...makeTips(
      { en: 'Rice', kn: 'ಭತ್ತ', hi: 'धान', ta: 'நெல்', te: 'వరి', mr: 'भात' },
      SOIL_TEXT.alluvialRed,
      { n: 100, p: 50, k: 50 },
      [5.5, 6.8],
      { en: 'Blast & Brown Plant Hopper', kn: 'ಬೆಂಕಿ ರೋಗ ಮತ್ತು ಕಂದು ಜಿಗಿಹುಳು', hi: 'ब्लास्ट व भूरा फुदका', ta: 'குலை நோய் & புகையான்', te: 'అగ్గి తెగులు & దోమపోటు', mr: 'करपा व तुडतुडे' },
      { en: 'Avoid excess urea; spray Pseudomonas or Tricyclazole on confirmed blast spots.', kn: 'ಹೆಚ್ಚುವರಿ ಯೂರಿಯಾ ತಪ್ಪಿಸಿ; ಸೂಡೋಮೋನಾಸ್ ಅಥವಾ ಟ್ರೈಸೈಕ್ಲಾಜೋಲ್ ಬಳಸಿ.', hi: 'अधिक यूरिया रोकें; स्यूडोमोनास या ट्राइसाइक्लाजोल का छिड़काव करें।', ta: 'அதிக யூரியாவை தவிர்க்கவும்; சூடோமோனாஸ் அல்லது ட்ரைசைக்லசோல் தெளிக்கவும்.', te: 'అధిక యూరియా ఆపండి; సూడోమోనాస్ లేదా ట్రైసైక్లజోల్ వాడండి.', mr: 'जादा युरिया टाळा; स्यूडोमोनास किंवा ट्रायसायक्लाझोल फवारा.' },
      'high'
    ),
  },
  {
    id: 'ragi',
    category: 'cereals',
    name: { en: 'Ragi (Finger Millet)', kn: 'ರಾಗಿ', hi: 'रागी (मडुआ)', ta: 'கேழ்வரகு (ராகி)', te: 'రాగులు', mr: 'नाचणी (रागी)' },
    scientificName: 'Eleusine coracana',
    soils: ['red_loamy', 'sandy_loam', 'laterite'],
    seasons: ['kharif', 'rabi'],
    npk: { n: 50, p: 40, k: 25 },
    phRange: [5.5, 7.2],
    tempRange: [20, 32],
    rainfallRange: [55, 120],
    durationDays: '95–115',
    waterNeed: 'low',
    yieldPerAcre: '10–14 q/acre',
    ...makeTips(
      { en: 'Ragi', kn: 'ರಾಗಿ', hi: 'रागी', ta: 'ராகி', te: 'రాగులు', mr: 'नाचणी' },
      SOIL_TEXT.redLoamy,
      { n: 50, p: 40, k: 25 },
      [5.5, 7.2],
      { en: 'Neck Blast & Stem Borer', kn: 'ಕತ್ತು ಬೆಂಕಿ ರೋಗ ಮತ್ತು ಕಾಂಡಕೊರೆಯುವ ಹುಳು', hi: 'गर्दन ब्लास्ट व तना छेदक', ta: 'கழுத்து குலை நோய்', te: 'మెడ విరుపు తెగులు', mr: 'करपा व खोडकीड' },
      { en: 'Treat seed with Trichoderma and maintain good row spacing for sunlight.', kn: 'ಟ್ರೈಕೋಡರ್ಮಾದಿಂದ ಬೀಜೋಪಚಾರ ಮಾಡಿ ಸಾಲಿನ ಅಂತರ ಕಾಪಾಡಿ.', hi: 'ट्राइकोडर्मा से बीज उपचार करें और उचित दूरी रखें।', ta: 'டிரைக்கோடெர்மா விதை நேர்த்தி செய்து இடைவெளி காக்கவும்.', te: 'ట్రైకోడెర్మాతో విత్తన శుద్ధి చేసి సరైన దూరం ఉంచండి.', mr: 'ट्रायकोडर्माने बीजप्रक्रिया करून योग्य अंतर ठेवा.' },
      'low'
    ),
  },
  {
    id: 'wheat',
    category: 'cereals',
    name: { en: 'Wheat', kn: 'ಗೋಧಿ', hi: 'गेहूँ', ta: 'கோதுமை', te: 'గోధుమ', mr: 'गहू' },
    scientificName: 'Triticum aestivum',
    soils: ['alluvial', 'black_cotton', 'clay'],
    seasons: ['rabi'],
    npk: { n: 120, p: 60, k: 40 },
    phRange: [6.0, 7.5],
    tempRange: [14, 26],
    rainfallRange: [45, 100],
    durationDays: '110–130',
    waterNeed: 'moderate',
    yieldPerAcre: '16–22 q/acre',
    ...makeTips(
      { en: 'Wheat', kn: 'ಗೋಧಿ', hi: 'गेहूँ', ta: 'கோதுமை', te: 'గోధుమ', mr: 'गहू' },
      SOIL_TEXT.alluvialRed,
      { n: 120, p: 60, k: 40 },
      [6.0, 7.5],
      { en: 'Yellow & Brown Rust', kn: 'ಹಳದಿ ಮತ್ತು ಕಂದು ತುಕ್ಕು ರೋಗ', hi: 'पीला व भूरा रतुआ', ta: 'மஞ்சள் துரு நோய்', te: 'తుప్పు తెగులు', mr: 'तांबेरा रोग' },
      { en: 'Grow rust-resistant varieties; spray Propiconazole if pustules spread.', kn: 'ತುಕ್ಕು ನಿರೋಧಕ ತಳಿ ಬೆಳೆಯಿರಿ; ಅಗತ್ಯವಿದ್ದರೆ ಪ್ರೋಪಿಕೊನಜೋಲ್ ಸಿಂಪಡಿಸಿ.', hi: 'रतुआ रोधी किस्म बोएं; फैलने पर प्रोपिकोनाजोल स्प्रे करें।', ta: 'எதிர்ப்பு இரகங்களைத் தேர்ந்தெடுக்கவும்; புரோபிகோனசோல் தெளிக்கவும்.', te: 'నిరోధక రకాలను వేయండి; అవసరమైతే ప్రోపికోనజోల్ వాడండి.', mr: 'तांबेरा रोधक वाण निवडा; प्रोपिकोनाझोल फवारा.' },
      'moderate'
    ),
  },
  {
    id: 'maize',
    category: 'cereals',
    name: { en: 'Maize (Corn)', kn: 'ಮೆಕ್ಕೆಜೋಳ', hi: 'मक्का', ta: 'மக்காச்சோளம்', te: 'మొక్కజొన్న', mr: 'मका' },
    scientificName: 'Zea mays',
    soils: ['red_loamy', 'alluvial', 'black_cotton'],
    seasons: ['kharif', 'rabi', 'zaid'],
    npk: { n: 110, p: 55, k: 45 },
    phRange: [5.8, 7.2],
    tempRange: [21, 33],
    rainfallRange: [65, 140],
    durationDays: '90–110',
    waterNeed: 'moderate',
    yieldPerAcre: '20–26 q/acre',
    ...makeTips(
      { en: 'Maize', kn: 'ಮೆಕ್ಕೆಜೋಳ', hi: 'मक्का', ta: 'மக்காச்சோளம்', te: 'మొక్కజొన్న', mr: 'मका' },
      SOIL_TEXT.redLoamy,
      { n: 110, p: 55, k: 45 },
      [5.8, 7.2],
      { en: 'Fall Armyworm', kn: 'ಸೈನಿಕ ಹುಳು', hi: 'फॉल आर्मीवर्म', ta: 'படைப்புழு', te: 'కత్తెర పురుగు', mr: 'लष्करी अळी' },
      { en: 'Install pheromone traps and apply neem seed kernel extract early in whorl.', kn: 'ಮೋಹಕ ಬಲೆಗಳನ್ನು ಅಳವಡಿಸಿ ಬೇವಿನ ಬೀಜದ ಕಷಾಯ ಸಿಂಪಡಿಸಿ.', hi: 'फेरोमोन ट्रैप लगाएं और गोभ में नीम अर्क छिड़कें।', ta: 'இனக்கவர்ச்சி பொறி வைத்து வேப்பங்கொட்டை கரைசல் தெளிக்கவும்.', te: 'లింగాకర్షక బుట్టలు పెట్టి వేప కషాయం పిచికారీ చేయండి.', mr: 'कामगंध सापळे लावा व निंबोळी अर्क फवारा.' },
      'moderate'
    ),
  },
  {
    id: 'jowar',
    category: 'cereals',
    name: { en: 'Jowar (Sorghum)', kn: 'ಜೋಳ', hi: 'ज्वार', ta: 'சோளம்', te: 'జొన్న', mr: 'ज्वारी' },
    scientificName: 'Sorghum bicolor',
    soils: ['black_cotton', 'red_loamy'],
    seasons: ['kharif', 'rabi'],
    npk: { n: 80, p: 40, k: 40 },
    phRange: [6.0, 8.0],
    tempRange: [23, 35],
    rainfallRange: [45, 100],
    durationDays: '100–120',
    waterNeed: 'low',
    yieldPerAcre: '12–16 q/acre',
    ...makeTips(
      { en: 'Jowar', kn: 'ಜೋಳ', hi: 'ज्वार', ta: 'சோளம்', te: 'జొన్న', mr: 'ज्वारी' },
      SOIL_TEXT.blackCotton,
      { n: 80, p: 40, k: 40 },
      [6.0, 8.0],
      { en: 'Shoot Fly & Grain Mold', kn: 'ಕಾಂಡ ನೊಣ ಮತ್ತು ಕಾಳು ಬೂಜು', hi: 'प्ररोह मक्खी व दाना फफूंद', ta: 'குருத்து ஈ', te: 'మొవ్వు ఈగ', mr: 'खोडमाशी व बुरशी' },
      { en: 'Sow early in season with uniform timing across neighboring plots.', kn: 'ಹಂಗಾಮಿನ ಆರಂಭದಲ್ಲಿ ಸರಿಯಾದ ಸಮಯಕ್ಕೆ ಬಿತ್ತನೆ ಮಾಡಿ.', hi: 'सीजन की शुरुआत में समय पर बुवाई करें।', ta: 'பருவத்தின் தொடக்கத்தில் சரியான நேரத்தில் விதைக்கவும்.', te: 'సీజన్ ప్రారంభంలో సరైన సమయానికి విత్తండి.', mr: 'हंगामाच्या सुरुवातीस वेळेवर पेरणी करा.' },
      'low'
    ),
  },
  {
    id: 'chickpea',
    category: 'pulses',
    name: { en: 'Chickpea (Bengal Gram)', kn: 'ಕಡಲೆ', hi: 'चना', ta: 'கொண்டைக்கடலை', te: 'శనగ', mr: 'हरभरा' },
    scientificName: 'Cicer arietinum',
    soils: ['black_cotton', 'alluvial', 'sandy_loam'],
    seasons: ['rabi'],
    npk: { n: 25, p: 50, k: 25 },
    phRange: [6.0, 7.8],
    tempRange: [15, 27],
    rainfallRange: [35, 80],
    durationDays: '95–110',
    waterNeed: 'low',
    yieldPerAcre: '7–10 q/acre',
    ...makeTips(
      { en: 'Chickpea', kn: 'ಕಡಲೆ', hi: 'चना', ta: 'கொண்டைக்கடலை', te: 'శనగ', mr: 'हरभरा' },
      SOIL_TEXT.blackCotton,
      { n: 25, p: 50, k: 25 },
      [6.0, 7.8],
      { en: 'Fusarium Wilt & Pod Borer', kn: 'ಒಣಗು ರೋಗ ಮತ್ತು ಕಾಯಿ ಕೊರೆಯುವ ಹುಳು', hi: 'उकठा रोग व फली छेदक', ta: 'வாடல் நோய் & காய்ப்புழு', te: 'ఎండు తెగులు & కాయ తొలుచు పురుగు', mr: 'मर रोग व घाटे अळी' },
      { en: 'Inoculate seeds with Rhizobium & Trichoderma; set bird perches for pod borer control.', kn: 'ರೈಜೋಬಿಯಂ ಬೀಜೋಪಚಾರ ಮಾಡಿ ಮತ್ತು ಪಕ್ಷಿ ತಂಗುದಾಣ ಇಡಿ.', hi: 'राइजोबियम व ट्राइकोडर्मा से बीज उपचार करें और पक्षी मचान लगाएं।', ta: 'ரைசோபியம் விதை நேர்த்தி செய்து பறவை தாங்கி அமைக்கவும்.', te: 'రైజోబియం విత్తన శుద్ధి చేసి పక్షి స్థావరాలు ఏర్పాటు చేయండి.', mr: 'रायझोबियम बीजप्रक्रिया करा व पक्षी थांबे उभारा.' },
      'low'
    ),
  },
  {
    id: 'pigeon_pea',
    category: 'pulses',
    name: { en: 'Pigeon Pea (Tur / Red Gram)', kn: 'ತೊಗರಿ', hi: 'अरहर (तुअर)', ta: 'துவரை', te: 'కందులు', mr: 'तूर' },
    scientificName: 'Cajanus cajan',
    soils: ['black_cotton', 'red_loamy'],
    seasons: ['kharif'],
    npk: { n: 25, p: 50, k: 25 },
    phRange: [6.0, 7.5],
    tempRange: [22, 34],
    rainfallRange: [60, 120],
    durationDays: '150–180',
    waterNeed: 'low',
    yieldPerAcre: '6–9 q/acre',
    ...makeTips(
      { en: 'Pigeon Pea', kn: 'ತೊಗರಿ', hi: 'अरहर', ta: 'துவரை', te: 'కందులు', mr: 'तूर' },
      SOIL_TEXT.blackCotton,
      { n: 25, p: 50, k: 25 },
      [6.0, 7.5],
      { en: 'Wilt & Pod Borer', kn: 'ಒಣಗು ರೋಗ ಮತ್ತು ಕಾಯಿ ಕೊರೆಯುವ ಹುಳು', hi: 'उकठा व फली छेदक', ta: 'வாடல் & காய்ப்புழு', te: 'ఎండు తెగులు & కాయ పురుగు', mr: 'मर रोग व शेंगा पोखरणारी अळी' },
      { en: 'Intercrop with jowar/soybean and spray neem oil at flowering.', kn: 'ಜೋಳದೊಂದಿಗೆ ಅಂತರಬೆಳೆ ಬೆಳೆದು ಹೂ ಬಿಡುವಾಗ ಬೇವಿನ ಎಣ್ಣೆ ಸಿಂಪಡಿಸಿ.', hi: 'ज्वार/सोयाबीन संग सह-फसल करें व फूल पर नीम तेल छिड़कें।', ta: 'சோளத்துடன் ஊடுபயிர் செய்து பூக்கும் போது வேப்ப எண்ணெய் தெளிக்கவும்.', te: 'జొన్నతో అంతరపంట వేసి పూత దశలో వేప నూనె వాడండి.', mr: 'ज्वारीसोबत आंतरपीक घ्या व फुलोऱ्यात कडुनिंब तेल फवारा.' },
      'low'
    ),
  },
  {
    id: 'tomato',
    category: 'vegetables',
    name: { en: 'Tomato', kn: 'ಟೊಮೆಟೊ', hi: 'टमाटर', ta: 'தக்காளி', te: 'టమాటా', mr: 'टोमॅटो' },
    scientificName: 'Solanum lycopersicum',
    soils: ['red_loamy', 'sandy_loam', 'alluvial'],
    seasons: ['kharif', 'rabi', 'zaid'],
    npk: { n: 100, p: 60, k: 80 },
    phRange: [6.0, 6.8],
    tempRange: [19, 30],
    rainfallRange: [60, 120],
    durationDays: '70–95',
    waterNeed: 'moderate',
    yieldPerAcre: '120–160 q/acre',
    ...makeTips(
      { en: 'Tomato', kn: 'ಟೊಮೆಟೊ', hi: 'टमाटर', ta: 'தக்காளி', te: 'టమాటా', mr: 'टोमॅटो' },
      SOIL_TEXT.redLoamy,
      { n: 100, p: 60, k: 80 },
      [6.0, 6.8],
      { en: 'Early Blight & Leaf Curl Virus', kn: 'ಆರಂಭಿಕ ಬ್ಲೈಟ್ ಮತ್ತು ಎಲೆ ಮುದುರು ವೈರಸ್', hi: 'अर्ली ब्लाइट व पर्ण कुंचन', ta: 'கருகல் & இலை சுருட்டு வைரஸ்', te: 'బ్లైట్ & ఆకు ముడత వైరస్', mr: 'करपा व पानगुंडाळी व्हायरस' },
      { en: 'Stake plants, use yellow sticky traps for whitefly, and spray neem oil weekly.', kn: 'ಬಳ್ಳಿಗೆ ಆಧಾರ ನೀಡಿ, ಹಳದಿ ಅಂಟು ಬಲೆ ಹಾಕಿ ಮತ್ತು ಬೇವಿನ ಎಣ್ಣೆ ಸಿಂಪಡಿಸಿ.', hi: 'पौधों को सहारा दें, पीले चिपचिपे ट्रैप लगाएं व नीम तेल छिड़कें।', ta: 'செடிகளுக்கு தாங்கு கம்பு இட்டு மஞ்சள் ஒட்டும் பொறி வைக்கவும்.', te: 'మొక్కలకు కర్ర ఆధారం ఇచ్చి పసుపు జిగురు అట్టలు వాడండి.', mr: 'झाडांना आधार द्या, पिवळे चिकट सापळे लावा व कडुनिंब तेल फवारा.' },
      'moderate'
    ),
  },
  {
    id: 'onion',
    category: 'vegetables',
    name: { en: 'Onion', kn: 'ಈರುಳ್ಳಿ', hi: 'प्याज़', ta: 'வெங்காயம்', te: 'ఉల్లిపాయ', mr: 'कांदा' },
    scientificName: 'Allium cepa',
    soils: ['red_loamy', 'black_cotton', 'sandy_loam'],
    seasons: ['rabi', 'kharif'],
    npk: { n: 100, p: 50, k: 60 },
    phRange: [6.0, 7.2],
    tempRange: [18, 30],
    rainfallRange: [55, 110],
    durationDays: '100–125',
    waterNeed: 'moderate',
    yieldPerAcre: '80–110 q/acre',
    ...makeTips(
      { en: 'Onion', kn: 'ಈರುಳ್ಳಿ', hi: 'प्याज़', ta: 'வெங்காயம்', te: 'ఉల్లిపాయ', mr: 'कांदा' },
      SOIL_TEXT.redLoamy,
      { n: 100, p: 50, k: 60 },
      [6.0, 7.2],
      { en: 'Purple Blotch & Thrips', kn: 'ನೇರಳೆ ಮಚ್ಚೆ ಮತ್ತು ಥ್ರಿಪ್ಸ್ ನುಸಿ', hi: 'पर्पल ब्लॉच व थ्रिप्स', ta: 'ஊதா புள்ளி & இலைப்பேன்', te: 'పర్పుల్ బ్లాచ్ & త్రిప్స్', mr: 'जांभळा करपा व फुलकिडे' },
      { en: 'Raised beds prevent waterlogging; apply neem oil or Mancozeb on lesions.', kn: 'ಏರುಮಡಿ ಮಾಡಿ ನೀರು ನಿಲ್ಲದಂತೆ ನೋಡಿ; ಬೇವಿನ ಎಣ್ಣೆ ಅಥವಾ ಮ್ಯಾಂಕೋಜೆಬ್ ಬಳಸಿ.', hi: 'उठी हुई क्यारी बनाएं; धब्बों पर नीम तेल या मैंकोजेब छिड़कें।', ta: 'உயர் பாத்தி அமைத்து வேப்ப எண்ணெய் அல்லது மேன்கோசெப் தெளிக்கவும்.', te: 'ఎత్తైన మడులు వేసి వేప నూనె లేదా మ్యాంకోజెబ్ పిచికారీ చేయండి.', mr: 'गादीवाफे करून कडुनिंब तेल किंवा मॅन्कोझेब फवारा.' },
      'moderate'
    ),
  },
  {
    id: 'potato',
    category: 'vegetables',
    name: { en: 'Potato', kn: 'ಆಲೂಗಡ್ಡೆ', hi: 'आलू', ta: 'உருளைக்கிழங்கு', te: 'బంగాళాదుంప', mr: 'बटाटा' },
    scientificName: 'Solanum tuberosum',
    soils: ['alluvial', 'sandy_loam', 'red_loamy'],
    seasons: ['rabi'],
    npk: { n: 120, p: 80, k: 100 },
    phRange: [5.5, 6.5],
    tempRange: [15, 24],
    rainfallRange: [50, 100],
    durationDays: '85–105',
    waterNeed: 'moderate',
    yieldPerAcre: '90–120 q/acre',
    ...makeTips(
      { en: 'Potato', kn: 'ಆಲೂಗಡ್ಡೆ', hi: 'आलू', ta: 'உருளைக்கிழங்கு', te: 'బంగాళాదుంప', mr: 'बटाटा' },
      SOIL_TEXT.sandyLoam,
      { n: 120, p: 80, k: 100 },
      [5.5, 6.5],
      { en: 'Late Blight', kn: 'ತಡವಾದ ಬ್ಲೈಟ್ ರೋಗ', hi: 'पछेती झुलसा', ta: 'பின்பருவ கருகல்', te: 'ఆలస్య బ్లైట్', mr: 'उशिरा येणारा करपा' },
      { en: 'Use certified disease-free tubers and earth up ridges properly.', kn: 'ರೋಗಮುಕ್ತ ಬಿತ್ತನೆ ಗಡ್ಡೆ ಬಳಸಿ ಸಾಲುಗಳಿಗೆ ಮಣ್ಣು ಏರಿಸಿ.', hi: 'रोगमुक्त बीज कंद चुनें और समय पर मिट्टी चढ़ाएं।', ta: 'நோயற்ற கிழங்குகளைப் பயன்படுத்தி மண் அணைக்கவும்.', te: 'తెగులు లేని విత్తన దుంపలు వాడి మట్టి ఎగదోయండి.', mr: 'रोगमुक्त बियाणे वापरून योग्य वेळी माती लावा.' },
      'moderate'
    ),
  },
  {
    id: 'chilli',
    category: 'vegetables',
    name: { en: 'Chilli', kn: 'ಮೆಣಸಿನಕಾಯಿ', hi: 'मिर्च', ta: 'மிளகாய்', te: 'మిర్చి', mr: 'मिरची' },
    scientificName: 'Capsicum annuum',
    soils: ['black_cotton', 'red_loamy', 'sandy_loam'],
    seasons: ['kharif', 'rabi'],
    npk: { n: 100, p: 50, k: 50 },
    phRange: [6.0, 7.0],
    tempRange: [22, 33],
    rainfallRange: [65, 130],
    durationDays: '120–150',
    waterNeed: 'moderate',
    yieldPerAcre: '18–25 q dry/acre',
    ...makeTips(
      { en: 'Chilli', kn: 'ಮೆಣಸಿನಕಾಯಿ', hi: 'मिर्च', ta: 'மிளகாய்', te: 'మిర్చి', mr: 'मिरची' },
      SOIL_TEXT.blackCotton,
      { n: 100, p: 50, k: 50 },
      [6.0, 7.0],
      { en: 'Thrips, Mites & Leaf Curl', kn: 'ಥ್ರಿಪ್ಸ್, ನುಸಿ ಮತ್ತು ಎಲೆ ಮುದುರು', hi: 'थ्रिप्स, माइट व पर्ण कुंचन', ta: 'இலைப்பேன் & சிலந்தி', te: 'తామర పురుగు & నల్లి', mr: 'फुलकिडे व चुरडा मुरडा' },
      { en: 'Install blue/yellow sticky traps and spray neem oil alternately with recommended miticide.', kn: 'ನೀಲಿ/ಹಳದಿ ಅಂಟು ಬಲೆ ಹಾಕಿ ಮತ್ತು ಬೇವಿನ ಎಣ್ಣೆ ಸಿಂಪಡಿಸಿ.', hi: 'नीले/पीले स्टिकी ट्रैप लगाएं और नीम तेल स्प्रे करें।', ta: 'நீல/மஞ்சள் ஒட்டும் பொறி அமைத்து வேப்ப எண்ணெய் தெளிக்கவும்.', te: 'నీలం/పసుపు జిగురు అట్టలు ఉంచి వేప నూనె పిచికారీ చేయండి.', mr: 'निळे/पिवळे सापळे लावा व कडुनिंब तेल फवारा.' },
      'moderate'
    ),
  },
  {
    id: 'brinjal',
    category: 'vegetables',
    name: { en: 'Brinjal (Eggplant)', kn: 'ಬದನೆಕಾಯಿ', hi: 'बैंगन', ta: 'கத்திரிக்காய்', te: 'వంకాయ', mr: 'वांगी' },
    scientificName: 'Solanum melongena',
    soils: ['red_loamy', 'alluvial', 'clay'],
    seasons: ['kharif', 'rabi', 'year_round'],
    npk: { n: 100, p: 50, k: 50 },
    phRange: [5.8, 6.8],
    tempRange: [21, 32],
    rainfallRange: [65, 130],
    durationDays: '95–120',
    waterNeed: 'moderate',
    yieldPerAcre: '100–130 q/acre',
    ...makeTips(
      { en: 'Brinjal', kn: 'ಬದನೆಕಾಯಿ', hi: 'बैंगन', ta: 'கத்திரிக்காய்', te: 'వంకాయ', mr: 'वांगी' },
      SOIL_TEXT.alluvialRed,
      { n: 100, p: 50, k: 50 },
      [5.8, 6.8],
      { en: 'Shoot & Fruit Borer', kn: 'ಕಾಂಡ ಮತ್ತು ಕಾಯಿ ಕೊರೆಯುವ ಹುಳು', hi: 'तना व फल छेदक', ta: 'தண்டு & காய் துளைப்பான்', te: 'మొవ్వు & కాయ తొలుచు పురుగు', mr: 'शेंडा व फळ पोखरणारी अळी' },
      { en: 'Clip affected shoots weekly and use pheromone traps + neem cake in soil.', kn: 'ಬಾಡಿದ ಕುಡಿಗಳನ್ನು ಕತ್ತರಿಸಿ ಮೋಹಕ ಬಲೆ ಹಾಗೂ ಬೇವಿನ ಹಿಂಡಿ ಬಳಸಿ.', hi: 'संक्रमित टहनियां काटें, ट्रैप लगाएं व नीम खली डालें।', ta: 'பாதிக்கப்பட்ட நுனிகளை வெட்டி வேப்பம் புண்ணாக்கு இடவும்.', te: 'తెగులు సోకిన కొమ్మలు తీసి వేప పిండి వాడండి.', mr: 'खराब शेंडे खुडून टाका व निंबोळी पेंड वापरा.' },
      'moderate'
    ),
  },
  {
    id: 'banana',
    category: 'fruits',
    name: { en: 'Banana', kn: 'ಬಾಳೆಹಣ್ಣು', hi: 'केला', ta: 'வாழை', te: 'అరటి', mr: 'केळी' },
    scientificName: 'Musa acuminata',
    soils: ['alluvial', 'red_loamy', 'black_cotton'],
    seasons: ['year_round'],
    npk: { n: 200, p: 60, k: 240 },
    phRange: [6.0, 7.5],
    tempRange: [22, 35],
    rainfallRange: [120, 220],
    durationDays: '300–360',
    waterNeed: 'high',
    yieldPerAcre: '220–300 q/acre',
    ...makeTips(
      { en: 'Banana', kn: 'ಬಾಳೆ', hi: 'केला', ta: 'வாழை', te: 'అరటి', mr: 'केळी' },
      SOIL_TEXT.alluvialRed,
      { n: 200, p: 60, k: 240 },
      [6.0, 7.5],
      { en: 'Sigatoka Leaf Spot & Wilt', kn: 'ಸಿಗಟೋಕಾ ಎಲೆ ಚುಕ್ಕೆ ಮತ್ತು ಸೊರಗು ರೋಗ', hi: 'सिगाटोका व पनामा विल्ट', ta: 'சிகடோகா & வாடல் நோய்', te: 'సిగటోకా & పనామా తెగులు', mr: 'सिगाटोका व मर रोग' },
      { en: 'Keep drainage clear, remove dead leaves, and use tissue-culture suckers.', kn: 'ಬಸಿಕಾಲುವೆ ಸ್ವಚ್ಛವಾಗಿಟ್ಟು ಒಣಗಿದ ಎಲೆ ತೆಗೆಯಿರಿ; ಟಿಶ್ಯೂ ಕಲ್ಚರ್ ಸಸಿ ಬಳಸಿ.', hi: 'जल निकासी साफ रखें व टिश्यू-कल्चर पौधे अपनाएं।', ta: 'வடிகால் சுத்தமாக வைத்து திசு வளர்ப்பு கன்றுகளை நடவும்.', te: 'నీటి పారుదల సరిగ్గా ఉంచి టిష్యూ కల్చర్ మొక్కలు నాటండి.', mr: 'निचरा स्वच्छ ठेवा व टिश्यू-कल्चर रोपे लावा.' },
      'high'
    ),
  },
  {
    id: 'mango',
    category: 'fruits',
    name: { en: 'Mango', kn: 'ಮಾವು', hi: 'आम', ta: 'மாம்பழம்', te: 'మామిడి', mr: 'आंबा' },
    scientificName: 'Mangifera indica',
    soils: ['red_loamy', 'laterite', 'alluvial'],
    seasons: ['year_round'],
    npk: { n: 80, p: 40, k: 80 },
    phRange: [5.5, 7.5],
    tempRange: [24, 38],
    rainfallRange: [75, 160],
    durationDays: 'Perennial',
    waterNeed: 'low',
    yieldPerAcre: '40–65 q/acre',
    ...makeTips(
      { en: 'Mango', kn: 'ಮಾವು', hi: 'आम', ta: 'மா', te: 'మామిడి', mr: 'आंबा' },
      SOIL_TEXT.laterite,
      { n: 80, p: 40, k: 80 },
      [5.5, 7.5],
      { en: 'Powdery Mildew & Anthracnose', kn: 'ಬೂಜು ರೋಗ ಮತ್ತು ಆಂಥ್ರಾಕ್ನೋಸ್', hi: 'पाउडरी फफूंदी व एंथ्रेक्नोज', ta: 'சாம்பல் & ஆந்த்ராக்னோஸ்', te: 'బూజు & మచ్చ తెగులు', mr: 'भुरी व करपा' },
      { en: 'Prune canopy after harvest and spray wettable sulfur during panicle stage.', kn: 'ಕಟಾವಿನ ನಂತರ ಕೊಂಬೆ ಸವರಿ ಹೂಗೊಂಚಲು ಹಂತದಲ್ಲಿ ಗಂಧಕ ಸಿಂಪಡಿಸಿ.', hi: 'तुड़ाई बाद छंटाई करें व बौर आने पर सल्फर स्प्रे करें।', ta: 'அறுவடைக்குப் பின் கவாத்து செய்து பூக்கும் போது கந்தகம் தெளிக்கவும்.', te: 'కోత తర్వాత కొమ్మలు కత్తిరించి పూత దశలో గంధకం వాడండి.', mr: 'कापणीनंतर छाटणी करा व मोहोरावर गंधक फवारा.' },
      'low'
    ),
  },
  {
    id: 'coconut',
    category: 'fruits',
    name: { en: 'Coconut', kn: 'ತೆಂಗು', hi: 'नारियल', ta: 'தென்னை', te: 'కొబ్బరి', mr: 'नारळ' },
    scientificName: 'Cocos nucifera',
    soils: ['laterite', 'sandy_loam', 'red_loamy', 'alluvial'],
    seasons: ['year_round'],
    npk: { n: 90, p: 55, k: 180 },
    phRange: [5.5, 7.5],
    tempRange: [24, 36],
    rainfallRange: [130, 260],
    durationDays: 'Perennial',
    waterNeed: 'moderate',
    yieldPerAcre: '6500–9000 nuts/acre',
    ...makeTips(
      { en: 'Coconut', kn: 'ತೆಂಗು', hi: 'नारियल', ta: 'தென்னை', te: 'కొబ్బరి', mr: 'नारळ' },
      SOIL_TEXT.laterite,
      { n: 90, p: 55, k: 180 },
      [5.5, 7.5],
      { en: 'Rhinoceros Beetle & Eriophyid Mite', kn: 'ಕೊಂಬು ಹುಳು ಮತ್ತು ನುಸಿ ಪೀಡೆ', hi: 'गैंडा भृंग व माइट', ta: 'காண்டாமிருக வண்டு & நுண்ணுயிரி', te: 'కొమ్ము పురుగు & నల్లి', mr: 'गेंडा भुंगा व कोळी' },
      { en: 'Fill leaf axils with neem cake + sand and apply organic mulch in basins.', kn: 'ಬೇವಿನ ಹಿಂಡಿ-ಮರಳು ಮಿಶ್ರಣ ಹಾಕಿ ಬುಡದಲ್ಲಿ ಮುಚ್ಚಿಗೆ ನೀಡಿ.', hi: 'नीम खली-रेत मिश्रण भरें और थाले में मल्चिंग करें।', ta: 'வேப்பம் புண்ணாக்கு-மணல் இட்டு பாத்தியில் மூடாக்கு அமைக்கவும்.', te: 'వేప పిండి-ఇసుక వేసి పాదులలో మల్చింగ్ చేయండి.', mr: 'निंबोळी पेंड-वाळू मिसळा व आळ्यात आच्छादन करा.' },
      'moderate'
    ),
  },
  {
    id: 'sugarcane',
    category: 'cash_crops',
    name: { en: 'Sugarcane', kn: 'ಕಬ್ಬು', hi: 'गन्ना', ta: 'கரும்பு', te: 'చెరకు', mr: 'ऊस' },
    scientificName: 'Saccharum officinarum',
    soils: ['alluvial', 'black_cotton', 'red_loamy'],
    seasons: ['year_round', 'kharif'],
    npk: { n: 220, p: 80, k: 110 },
    phRange: [6.0, 7.8],
    tempRange: [24, 36],
    rainfallRange: [110, 220],
    durationDays: '300–365',
    waterNeed: 'high',
    yieldPerAcre: '38–50 t/acre',
    ...makeTips(
      { en: 'Sugarcane', kn: 'ಕಬ್ಬು', hi: 'गन्ना', ta: 'கரும்பு', te: 'చెరకు', mr: 'ऊस' },
      SOIL_TEXT.alluvialRed,
      { n: 220, p: 80, k: 110 },
      [6.0, 7.8],
      { en: 'Red Rot & Early Shoot Borer', kn: 'ಕೆಂಪು ಕೊಳೆ ಮತ್ತು ಕಾಂಡಕೊರೆಯುವ ಹುಳು', hi: 'लाल सड़न व तना छेदक', ta: 'செவ்வழுகல் & குருத்துப்புழு', te: 'ఎర్రకుళ్లు & కాండం తొలుచు పురుగు', mr: 'लाल कूज व खोडकीड' },
      { en: 'Plant disease-free setts, trash-mulch furrows, and release Trichogramma cards.', kn: 'ರೋಗಮುಕ್ತ ತುಂಡುಗಳನ್ನು ನೆಡಿ, ತರಗು ಮುಚ್ಚಿಗೆ ಮತ್ತು ಟ್ರೈಕೋಗ್ರಾಮಾ ಬಳಸಿ.', hi: 'स्वस्थ टुकड़े लगाएं, मल्चिंग करें और ट्राइकोग्रामा कार्ड लगाएं।', ta: 'நோயற்ற கரணை நடவு, சோகை மூடாக்கு மற்றும் டிரைக்கோகிராமா பயன்படுத்தவும்.', te: 'తెగులు లేని ముక్కలు నాటి మల్చింగ్ మరియు ట్రైకోగ్రామా వాడండి.', mr: 'निरोगी बेणे लावा, पाचट आच्छादन व ट्रायकोग्रामा वापरा.' },
      'high'
    ),
  },
  {
    id: 'cotton',
    category: 'cash_crops',
    name: { en: 'Cotton', kn: 'ಹತ್ತಿ', hi: 'कपास', ta: 'பருத்தி', te: 'పత్తి', mr: 'कापूस' },
    scientificName: 'Gossypium hirsutum',
    soils: ['black_cotton', 'red_loamy'],
    seasons: ['kharif'],
    npk: { n: 100, p: 50, k: 50 },
    phRange: [6.0, 8.2],
    tempRange: [23, 36],
    rainfallRange: [60, 120],
    durationDays: '150–180',
    waterNeed: 'moderate',
    yieldPerAcre: '8–12 q/acre',
    ...makeTips(
      { en: 'Cotton', kn: 'ಹತ್ತಿ', hi: 'कपास', ta: 'பருத்தி', te: 'పత్తి', mr: 'कापूस' },
      SOIL_TEXT.blackCotton,
      { n: 100, p: 50, k: 50 },
      [6.0, 8.2],
      { en: 'Pink Bollworm & Whitefly', kn: 'ಗುಲಾಬಿ ಕಾಯಿಕೊರೆಯುವ ಹುಳು ಮತ್ತು ಬಿಳಿನೊಣ', hi: 'गुलाबी सुंडी व सफेद मक्खी', ta: 'இளஞ்சிவப்பு காய்ப்புழு & வெள்ளை ஈ', te: 'గులాబీ రంగు పురుగు & తెల్ల దోమ', mr: 'गुलाबी बोंडअळी व पांढरी माशी' },
      { en: 'Use pheromone traps early and avoid late-season ratooning.', kn: 'ಆರಂಭದಲ್ಲಿಯೇ ಮೋಹಕ ಬಲೆ ಹಾಕಿ ಕೂಳೆ ಬಿಡುವುದನ್ನು ತಪ್ಪಿಸಿ.', hi: 'फेरोमोन ट्रैप समय पर लगाएं और देर से पेड़ी न छोड़ें।', ta: 'இனக்கவர்ச்சி பொறிகளைப் பயன்படுத்தி மறுதாம்பு தவிர்க்கவும்.', te: 'లింగాకర్షక బుట్టలు పెట్టి చివరి దశ తొలగింపు చేయండి.', mr: 'कामगंध सापळे लावा व फरदड घेणे टाळा.' },
      'moderate'
    ),
  },
  {
    id: 'coffee',
    category: 'cash_crops',
    name: { en: 'Coffee (Arabica/Robusta)', kn: 'ಕಾಫಿ', hi: 'कॉफी', ta: 'காபி', te: 'కాఫీ', mr: 'कॉफी' },
    scientificName: 'Coffea arabica',
    soils: ['laterite', 'red_loamy'],
    seasons: ['year_round'],
    npk: { n: 90, p: 60, k: 90 },
    phRange: [5.5, 6.5],
    tempRange: [17, 27],
    rainfallRange: [150, 260],
    durationDays: 'Perennial',
    waterNeed: 'moderate',
    yieldPerAcre: '4–7 q clean/acre',
    ...makeTips(
      { en: 'Coffee', kn: 'ಕಾಫಿ', hi: 'कॉफी', ta: 'காபி', te: 'కాఫీ', mr: 'कॉफी' },
      SOIL_TEXT.laterite,
      { n: 90, p: 60, k: 90 },
      [5.5, 6.5],
      { en: 'Leaf Rust & White Stem Borer', kn: 'ಎಲೆ ತುಕ್ಕು ಮತ್ತು ಬಿಳಿ ಕಾಂಡ ಕೊರೆಯುವ ಹುಳು', hi: 'पत्ती रतुआ व तना छेदक', ta: 'இலை துரு & தண்டு துளைப்பான்', te: 'ఆకు తుప్పు & కాండం పురుగు', mr: 'पान तांबेरा व खोडकीड' },
      { en: 'Maintain filtered shade trees and apply Bordeaux mixture before monsoon.', kn: 'ನೆರಳು ಮರಗಳನ್ನು ಕಾಪಾಡಿ ಮುಂಗಾರು ಮುನ್ನ ಬೋರ್ಡೋ ದ್ರಾವಣ ಸಿಂಪಡಿಸಿ.', hi: 'संतुलित छाया रखें व मानसून पूर्व बोर्डो मिश्रण छिड़कें।', ta: 'நிழல் மரங்களைப் பராமரித்து போர்டோ கலவை தெளிக்கவும்.', te: 'నీడ చెట్లను కాపాడి వర్షాలకు ముందు బోర్డో మిశ్రమం వాడండి.', mr: 'सावली ठेवा व पावसापूर्वी बोर्डो मिश्रण फवारा.' },
      'moderate'
    ),
  },
  {
    id: 'groundnut',
    category: 'oilseeds_spices',
    name: { en: 'Groundnut (Peanut)', kn: 'ಶೇಂಗಾ (ನೆಲಗಡಲೆ)', hi: 'मूंगफली', ta: 'நிலக்கடலை', te: 'వేరుశనగ', mr: 'भुईमूग' },
    scientificName: 'Arachis hypogaea',
    soils: ['sandy_loam', 'red_loamy', 'black_cotton'],
    seasons: ['kharif', 'rabi'],
    npk: { n: 25, p: 50, k: 40 },
    phRange: [6.0, 7.2],
    tempRange: [22, 33],
    rainfallRange: [55, 110],
    durationDays: '105–120',
    waterNeed: 'low',
    yieldPerAcre: '8–12 q/acre',
    ...makeTips(
      { en: 'Groundnut', kn: 'ಶೇಂಗಾ', hi: 'मूंगफली', ta: 'நிலக்கடலை', te: 'వేరుశనగ', mr: 'भुईमूग' },
      SOIL_TEXT.sandyLoam,
      { n: 25, p: 50, k: 40 },
      [6.0, 7.2],
      { en: 'Tikka Leaf Spot & Collar Rot', kn: 'ಟಿಕ್ಕಾ ಎಲೆ ಚುಕ್ಕೆ ಮತ್ತು ಕುತ್ತಿಗೆ ಕೊಳೆ', hi: 'टिक्का पत्ती धब्बा व जड़ सड़न', ta: 'டிக்கா இலைப்புள்ளி', te: 'టిక్కా ఆకుమచ్చ', mr: 'टिक्का पान ठिपके' },
      { en: 'Apply gypsum at pegging stage for fuller pods and treat seed with Trichoderma.', kn: 'ಕಾಯಿ ಇಳಿಯುವ ಹಂತದಲ್ಲಿ ಜಿಪ್ಸಮ್ ನೀಡಿ ಮತ್ತು ಟ್ರೈಕೋಡರ್ಮಾ ಬೀಜೋಪಚಾರ ಮಾಡಿ.', hi: 'पेगिंग समय पर जिप्सम डालें व ट्राइकोडर्मा बीज उपचार करें।', ta: 'காய் இறங்கும் போது ஜிப்சம் இட்டு டிரைக்கோடெர்மா விதை நேர்த்தி செய்யவும்.', te: 'ఊడలు దిగేటప్పుడు జిప్సం వేసి ట్రైకోడెర్మా విత్తన శుద్ధి చేయండి.', mr: 'आऱ्या सुटताना जिप्सम द्या व ट्रायकोडर्मा बीजप्रक्रिया करा.' },
      'low'
    ),
  },
  {
    id: 'turmeric',
    category: 'oilseeds_spices',
    name: { en: 'Turmeric', kn: 'ಅರಿಶಿನ', hi: 'हल्दी', ta: 'மஞ்சள்', te: 'పసుపు', mr: 'हळद' },
    scientificName: 'Curcuma longa',
    soils: ['red_loamy', 'alluvial', 'black_cotton'],
    seasons: ['kharif'],
    npk: { n: 60, p: 50, k: 120 },
    phRange: [5.5, 7.0],
    tempRange: [22, 34],
    rainfallRange: [110, 200],
    durationDays: '210–250',
    waterNeed: 'moderate',
    yieldPerAcre: '22–30 q cured/acre',
    ...makeTips(
      { en: 'Turmeric', kn: 'ಅರಿಶಿನ', hi: 'हल्दी', ta: 'மஞ்சள்', te: 'పసుపు', mr: 'हळद' },
      SOIL_TEXT.redLoamy,
      { n: 60, p: 50, k: 120 },
      [5.5, 7.0],
      { en: 'Rhizome Rot & Leaf Blotch', kn: 'ಗೆಡ್ಡೆ ಕೊಳೆ ಮತ್ತು ಎಲೆ ಮಚ್ಚೆ', hi: 'कंद सड़न व पत्ती धब्बा', ta: 'கிழங்கு அழுகல்', te: 'దుంప కుళ్లు', mr: 'कंदकूज व करपा' },
      { en: 'Use raised beds with green-leaf mulch and drench Trichoderma near clumps.', kn: 'ಏರುಮಡಿ, ಹಸಿರು ಎಲೆ ಮುಚ್ಚಿಗೆ ಮತ್ತು ಟ್ರೈಕೋಡರ್ಮಾ ದ್ರಾವಣ ಸುರಿಯಿರಿ.', hi: 'उठी क्यारी, हरी पत्ती मल्चिंग और ट्राइकोडर्मा ड्रेंचिंग करें।', ta: 'உயர் பாத்தி, தழை மூடாக்கு மற்றும் டிரைக்கோடெர்மா ஊற்றவும்.', te: 'ఎత్తైన మడులు, ఆకు మల్చింగ్ మరియు ట్రైకోడెర్మా వాడండి.', mr: 'गादीवाफे, हिरवे आच्छादन व ट्रायकोडर्मा ड्रेंचिंग करा.' },
      'moderate'
    ),
  },
];

export interface RankedCrop {
  crop: CropInfo;
  score: number;
  soilMatch: boolean;
  seasonMatch: boolean;
}

export function scoreCrops(inputs: SoilInputs): RankedCrop[] {
  return CROPS_DATA.map((crop) => {
    let score = 0;

    // Soil affinity (22 pts)
    const soilMatch = crop.soils.includes(inputs.soilType);
    score += soilMatch ? 22 : 6;

    // Season affinity (18 pts)
    const seasonMatch =
      inputs.season === 'year_round' ||
      crop.seasons.includes('year_round') ||
      crop.seasons.includes(inputs.season);
    score += seasonMatch ? 18 : 5;

    // NPK proximity (24 pts total)
    const nDiff = Math.abs(inputs.n - crop.npk.n) / Math.max(crop.npk.n, 60);
    const pDiff = Math.abs(inputs.p - crop.npk.p) / Math.max(crop.npk.p, 40);
    const kDiff = Math.abs(inputs.k - crop.npk.k) / Math.max(crop.npk.k, 50);
    score += Math.max(0, 8 * (1 - nDiff * 0.7));
    score += Math.max(0, 8 * (1 - pDiff * 0.7));
    score += Math.max(0, 8 * (1 - kDiff * 0.7));

    // pH range (12 pts)
    if (inputs.ph >= crop.phRange[0] && inputs.ph <= crop.phRange[1]) {
      score += 12;
    } else {
      const dist = inputs.ph < crop.phRange[0] ? crop.phRange[0] - inputs.ph : inputs.ph - crop.phRange[1];
      score += Math.max(0, 12 - dist * 5);
    }

    // Temperature range (12 pts)
    if (inputs.temperature >= crop.tempRange[0] && inputs.temperature <= crop.tempRange[1]) {
      score += 12;
    } else {
      const dist =
        inputs.temperature < crop.tempRange[0]
          ? crop.tempRange[0] - inputs.temperature
          : inputs.temperature - crop.tempRange[1];
      score += Math.max(0, 12 - dist * 1.1);
    }

    // Rainfall range (12 pts)
    if (inputs.rainfall >= crop.rainfallRange[0] && inputs.rainfall <= crop.rainfallRange[1]) {
      score += 12;
    } else {
      const dist =
        inputs.rainfall < crop.rainfallRange[0]
          ? crop.rainfallRange[0] - inputs.rainfall
          : inputs.rainfall - crop.rainfallRange[1];
      score += Math.max(0, 12 - dist / 14);
    }

    return {
      crop,
      score: Math.min(99, Math.max(25, Math.round(score))),
      soilMatch,
      seasonMatch,
    };
  }).sort((a, b) => b.score - a.score);
}

export function getCropDisplayName(crop: CropInfo, lang: LanguageCode): string {
  return crop.name[lang] || crop.name.en;
}
