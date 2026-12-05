# group, entry tag, label, regex (Hebrew words may take prefixes ו ב ה ל מ ש כ)
P = r'(?<![א-ת])[ובהלמשכ]{0,3}'
T = [
# Jerusalem / Kidron
('JER','E48/E51/E02','Kidron', r'(?<![א-ת]׳ )(?<![א-ת]\x27 )(?<![א-ת])[ובהלמשכ]{0,3}ק[י]?דרון'),
('JER','E51','Ophel', P+r'עופל'),
('JER','E55/E27','Givati', P+r'גבעתי(?![א-ת])'),
('JER','E55','Lions Gate', P+r'שער\s+האריות'),
('JER','E55','St Anne / Bethesda', P+r'(?:סנט[ -]?אנ|אנה\s+הקדושה|בית[ -]?חסדא|בריכ\S*\s+הצאן|בית[ -]?זתא|בזתא)'),
('JER','E27','Tombs of the Kings', P+r'קברי\s+המלכים|הילני|הלני\S? המלכה'),
('JER','E51/E03','Temple Mount', P+r'הר[ -]הבית'),
('JER','E51','SE corner', r'(?:הפינה|פינה)\s+(?:ה)?דרומית[ -]מזרחית|(?:Solomon|אורוות שלמה|אורוות)'),
('JER','E48','Bene Hezir', P+r'בני\s+חזיר'),
('JER','E48/E02','Absalom', P+r'(?:יד|ציון|קבר|מצבת)\s+אבשלום'),
('JER','E48','Zechariah tomb', P+r'(?:קבר|ציון)\s+זכריה'),
('JER','E58?','Ein et-Tine', P+r'עין\s+(?:א[-ל]?[-־ ]?)?ת[י]?נה'),
('JER','E51','Silwan/Shiloah', P+r'(?:סילואן|שילוח|עיר\s+דוד)'),
# Samaria / Kahelet
('SAM','E60','Ein Samiya', P+r'סאמי[הא]|סמיה'),
('SAM','E60','Marjama', P+r'מרג[\'׳]?[י]?מה|מרג׳ימה|מרג\'מה'),
('SAM','E60','Mirzbaneh', P+r'מירזבנ|מרזבנ'),
('SAM','Kahelet','Kahelet', P+r'כחלת'),
('SAM','Phasaelis','Phasaelis', P+r'פצא[ל]|פצאליס|פסאל'),
('SAM','Archelais','Archelais/Beiyudat', P+r'ארכלאיס|ביוד[א]?ת'),
('SAM','E60','Auja/Naaran', P+r'עוג[\'׳]?א(?![א-ת])|נערן'),
# Judean desert / Shephelah
('JUD','E25','Horvat Geres', P+r'גרס(?![א-ת])'),
('JUD','E25','el-Jai / Mikhmas', P+r'(?:ג[\'׳]אי|מכמש|סוויניט|סווינית)'),
('JUD','Hyrcania','Hyrcania/Mird', P+r'הורקני|מירד'),
('JUD','Herodium','Herodium', P+r'הרודיו[ןם]'),
('JUD','Tekoa','Tekoa', P+r'תקוע'),
('JUD','Jericho','Jericho', P+r'יריחו'),
('JUD','Dok/Cypros','Dok/Cypros', r'(?<![א-ת])(?:ח[\'׳]?\s*)?דוק(?![א-ת])|קרנטל|תלול\s+אבו|אבו\s+אל[-־ ]?על[י]?יק|מבצר\s+קיפרוס|קיפרוס\s+המבצר|תל\s+אל[-־ ]?עקבה'),
('JUD','Good Samaritan','Maale Adummim / Good Samaritan', P+r'(?:מעלה\s+אדומים|השומרוני\s+הטוב|חתרורה)'),
('JUD','E25','Qumran / Feshkha', P+r'(?:קומרא?ן|פשח[הא]|מזין)'),
('JUD','E58','Beth Shean spring', P+r'(?:מלעב|עין\s+אל[-־ ]?מלעב)'),
# features
('FEAT','miqveh','miqveh', P+r'מקו[ו]?(?:ה|אות|ות|אה)(?![א-ת])'),
('FEAT','twoopen','two openings/entrances', r'(?:שני|שתי|זוג)\s+(?:ה)?(?:פתחים|כניסות|מבואות|פתחי)|פתח\s+כפול|כניסה\s+כפולה|שני\s+פתחי\s+כניסה'),
('FEAT','pillar','pillar/column in cave or bath', r'(?:עמוד|עמודים|נדבך|אומנה|עמוד\s+סלע)'),
('FEAT','twopool','two cisterns/pools, partition', r'(?:שני|שתי|זוג)\s+(?:ה)?(?:בורות|בריכות|מאגרים)|מחיצה|בור\s+כפול|בריכה\s+כפולה'),
('FEAT','cistern','cistern', P+r'בור(?:ות)?\s+(?:ה)?מים|בור(?:ות)?(?![א-ת])'),
('FEAT','kokhim','kokhim', P+r'כוכים|כוך'),
('FEAT','aqueduct','aqueduct', P+r'אמ[ת]\s+(?:ה)?מים|אמות\s+(?:ה)?מים'),
('FEAT','ossuary','ossuaries', P+r'גלוסקמ'),
('FEAT','porch','columned porch / vestibule', r'(?:אכסדר|פרוזדור\s+עמודים|חזית\s+עמודים|ממו?ע[ו]?מד|in antis|אנטה)'),
('FEAT','salvage','salvage', r'(?:חפירת\s+הצלה|חפירות\s+הצלה|חפירה\s+הצלה)'),
]
WINDOW = r'(?:בית\s+שני|הורדוס|הרודיאני|הירודיאני|חשמונא|רומית\s+(?:ה)?קדומה|ר["״]ק|המאה\s+(?:ה)?(?:א|1)[\'׳]?\s+לסה["״]?נ|המאה\s+(?:ה)?(?:א|1)[\'׳]?\s+לפסה["״]?נ|לפסה["״]נ|מרד\s+(?:ה)?גדול|בר[ -]כוכבא|חורבן|ינאי|נבטי|קיסר|פרוקורטור|נציב|הספירה)'
