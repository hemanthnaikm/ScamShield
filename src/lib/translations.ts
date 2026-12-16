export type LangCode = 'en' | 'kn' | 'hi' | 'ta' | 'te';

export const LANGUAGES: { code: LangCode; label: string; speechCode: string }[] = [
  { code: 'en', label: 'English', speechCode: 'en-IN' },
  { code: 'kn', label: 'ಕನ್ನಡ (Kannada)', speechCode: 'kn-IN' },
  { code: 'hi', label: 'हिंदी (Hindi)', speechCode: 'hi-IN' },
  { code: 'ta', label: 'தமிழ் (Tamil)', speechCode: 'ta-IN' },
  { code: 'te', label: 'తెలుగు (Telugu)', speechCode: 'te-IN' },
];

export const TRANSLATIONS: Record<
  LangCode,
  {
    warningTitle: string;
    dangerSubtitle: string;
    suspiciousSubtitle: string;
    safeTitle: string;
    doNotEnter: string;
    leaveSiteBtn: string;
    proceedAnywayBtn: string;
    listenAlertBtn: string;
    reportNcrpBtn: string;
  }
> = {
  en: {
    warningTitle: 'SCAMSHIELD SECURITY ALERT',
    dangerSubtitle: 'High probability of a fake or phishing website/app detected!',
    suspiciousSubtitle: 'Proceed with caution. Suspicious indicators were found.',
    safeTitle: 'Website Appears Genuine',
    doNotEnter: 'Do NOT enter your UPI PIN, OTP, password, or bank details.',
    leaveSiteBtn: 'Leave Website Immediately',
    proceedAnywayBtn: 'I Understand the Risk, Continue',
    listenAlertBtn: 'Listen to Warning',
    reportNcrpBtn: 'Report to Cyber Crime (1930)',
  },
  kn: {
    warningTitle: 'ಸ್ಕ್ಯಾಮ್‌ಶೀಲ್ಡ್ ಎಚ್ಚರಿಕೆ (SCAMSHIELD ALERT)',
    dangerSubtitle: 'ಇದು ನಕಲಿ ಅಥವಾ ವಂಚನೆಯ ವೆಬ್‌ಸೈಟ್/ಆ್ಯಪ್ ಆಗಿರುವ ಸಾಧ್ಯತೆ ಹೆಚ್ಚಿದೆ!',
    suspiciousSubtitle: 'ಎಚ್ಚರಿಕೆಯಿಂದ ಮುಂದುವರಿಯಿರಿ. ಅನುಮಾನಾಸ್ಪದ ಅಂಶಗಳು ಕಂಡುಬಂದಿವೆ.',
    safeTitle: 'ವೆಬ್‌ಸೈಟ್ ಸುರಕ್ಷಿತವಾಗಿದೆ',
    doNotEnter: 'ನಿಮ್ಮ UPI PIN, OTP, ಪಾಸ್‌ವರ್ಡ್ ಅಥವಾ ಬ್ಯಾಂಕ್ ವಿವರಗಳನ್ನು ನಮೂದಿಸಬೇಡಿ.',
    leaveSiteBtn: 'ತಕ್ಷಣ ವೆಬ್‌ಸೈಟ್‌ನಿಂದ ಹೊರಬನ್ನಿ',
    proceedAnywayBtn: 'ಅಪಾಯ ತಿಳಿದಿದೆ, ಮುಂದುವರಿಯಿರಿ',
    listenAlertBtn: 'ಎಚ್ಚರಿಕೆಯನ್ನು ಕೇಳಿ',
    reportNcrpBtn: 'ಸೈಬರ್ ಕ್ರೈಮ್‌ಗೆ ದೂರು ನೀಡಿ (1930)',
  },
  hi: {
    warningTitle: 'स्कैमशील्ड सुरक्षा चेतावनी',
    dangerSubtitle: 'यह एक नकली या धोखाधड़ी वाली वेबसाइट/ऐप होने की प्रबल संभावना है!',
    suspiciousSubtitle: 'सावधानी से आगे बढ़ें। संदिग्ध संकेत पाए गए हैं।',
    safeTitle: 'वेबसाइट सुरक्षित प्रतीत होती है',
    doNotEnter: 'अपना UPI PIN, OTP, पासवर्ड या बैंक विवरण दर्ज न करें।',
    leaveSiteBtn: 'तुरंत वेबसाइट छोड़ें',
    proceedAnywayBtn: 'मैं जोखिम समझता हूँ, आगे बढ़ें',
    listenAlertBtn: 'चेतावनी सुनें',
    reportNcrpBtn: 'साइबर क्राइम को रिपोर्ट करें (1930)',
  },
  ta: {
    warningTitle: 'ஸ்கேம்ஷீல்ட் பாதுகாப்பு எச்சரிக்கை',
    dangerSubtitle: 'இது போலியான அல்லது மோசடி இணையதளம்/செயலியாக இருக்க அதிக வாய்ப்புள்ளது!',
    suspiciousSubtitle: 'கவனமாக தொடரவும். சந்தேகத்திற்கிடமான அறிகுறிகள் உள்ளன.',
    safeTitle: 'இணையதளம் பாதுகாப்பானது',
    doNotEnter: 'உங்கள் UPI PIN, OTP, கடவுச்சொல் அல்லது வங்கி விவரங்களை உள்ளிட வேண்டாம்.',
    leaveSiteBtn: 'உடனடியாக வெளியேறவும்',
    proceedAnywayBtn: 'ஆபத்தை உணர்ந்து தொடர்கிறேன்',
    listenAlertBtn: 'எச்சரிக்கையைக் கேளுங்கள்',
    reportNcrpBtn: 'சைபர் கிரைமில் புகாரளிக்கவும் (1930)',
  },
  te: {
    warningTitle: 'స్కామ్‌షీల్డ్ భద్రతా హెచ్చరిక',
    dangerSubtitle: 'ఇది నకిలీ లేదా మోసపూరిత వెబ్‌సైట్/యాప్ అయ్యే అవకాశం ఎక్కువగా ఉంది!',
    suspiciousSubtitle: 'జాగ్రత్తగా కొనసాగండి. అనుమానాస్పద సంకేతాలు కనిపించాయి.',
    safeTitle: 'వెబ్‌సైట్ సురక్షితంగా ఉంది',
    doNotEnter: 'మీ UPI PIN, OTP, పాస్‌వర్డ్ లేదా బ్యాంక్ వివరాలను నమోదు చేయవద్దు.',
    leaveSiteBtn: 'వెంటనే వెబ్‌సైట్ నుండి బయటకు రండి',
    proceedAnywayBtn: 'ప్రమాదం తెలుసు, కొనసాగండి',
    listenAlertBtn: 'హెచ్చరిక వినండి',
    reportNcrpBtn: 'సైబర్ క్రైమ్‌కు ఫిర్యాదు చేయండి (1930)',
  },
};
