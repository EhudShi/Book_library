// רשימת הספרים בספרייה. כדי להוסיף ספר: שמים את קובץ ה-HTML בתיקייה books/ ומוסיפים כאן שורה.
// "icon" (רשות): שם קובץ ב-assets/icons בלי סיומת. צריך שני קבצים: <icon>.webp (96px) ו-<icon>-2x.webp (192px).
// Newest first. "color" is the book spine color on the library shelf.
window.BOOKS = [
  {
    slug: "deep-work",
    icon: "deep-work",
    title: "עבודה עמוקה",
    original: "Deep Work",
    author: "קל ניופורט",
    category: "פרודוקטיביות",
    added: "2026-12-18",
    color: "#3d4f7a",
    blurb: "ריכוז בלי הסחות הוא מיומנות נדירה ולכן יקרה: שארית קשב, ארבעת הכללים (לעבוד לעומק, לאמץ שעמום, לעזוב רשתות, לייבש את הרדוד), ארבע גישות לשגרה ובטלה מתוכננת."
  },
  {
    slug: "discover-your-career-type",
    icon: "discover-your-career-type",
    title: "גלו את סוג הקריירה שלכם",
    original: "Discover Your Career Type",
    author: "על בסיס מודל RIASEC של ג׳ון הולנד",
    category: "קריירה",
    added: "2026-12-09",
    color: "#2f5f8a",
    blurb: "ששה סוגי עבודה: מעשי, חוקר, אמנותי, חברתי, יזמי ומסודר. מה נותן לכם אנרגיה, עם צעדים מסאבאג׳, פיינמן, אדם גרנט, דניאל פינק וגוואנדה כדי להכניס יותר ממנו לעבודה הנוכחית."
  },
  {
    slug: "raising-securely-attached-kids",
    icon: "raising-securely-attached-kids",
    title: "לגדל ילדים עם התקשרות בטוחה",
    original: "Raising Securely Attached Kids",
    author: "אלי הארווד",
    category: "הורות",
    added: "2026-12-09",
    color: "#8a4a6b",
    blurb: "ההורה הוא פקח הטיסה, לא הטייס: אהבה ללא תנאים, ארבעה דפוסי התקשרות, למה מקל וגזר מזיקים, ויסות משותף שבונה ביטחון עצמי, תיקון אחרי ריב, ומתי לשחרר."
  },
  {
    slug: "toyota-way",
    icon: "toyota-way",
    title: "הדרך של טויוטה",
    original: "The Toyota Way",
    author: "ג׳פרי לייקר",
    category: "ניהול",
    added: "2026-12-04",
    color: "#a3352a",
    blurb: "שיפור מתמיד וכבוד לאנשים: שמונת סוגי הבזבוז, 14 העקרונות של שיטת הייצור של טויוטה, לראות את המצב בעיניים, להחליט לאט ולבצע מהר, ומיפוי זרם ערך."
  },
  {
    slug: "bullet-journal-method",
    icon: "bullet-journal-method",
    title: "שיטת הבולט ז׳ורנל",
    original: "The Bullet Journal Method",
    author: "ריידר קרול",
    category: "התארגנות",
    added: "2026-12-04",
    color: "#3d6b4a",
    blurb: "מחברת אחת שהיא רשימת משימות, יומן ומתכנן: חמשת רכיבי היומן, התאמה אישית, הרגל כתיבה קליל, \"הגירה\" של משימות, איקיגאי ותשומת לב לזמן ולהישגים."
  },
  {
    slug: "visual-thinking",
    icon: "visual-thinking",
    title: "חשיבה חזותית",
    original: "Visual Thinking",
    author: "טמפל גרנדין",
    category: "חשיבה",
    added: "2026-12-03",
    color: "#5a4a8a",
    blurb: "לא כולם חושבים במילים: הרצף בין חשיבה מילולית לחזותית, שני סוגי החושבים החזותיים, איך בתי הספר מסננים אותם החוצה, ולמה חברה זקוקה לכל סוגי המוחות."
  },
  {
    slug: "how-to-build-a-car",
    icon: "how-to-build-a-car",
    title: "איך לבנות מכונית",
    original: "How to Build a Car",
    author: "אדריאן ניואי",
    category: "הנדסה",
    added: "2026-12-03",
    color: "#a9442a",
    blurb: "המהנדס מאחורי עשר אליפויות בפורמולה 1: לקרוא את החוקים מילה במילה, לבדוק את המדידה לפני שמפקפקים בעצמך, לקחת אחריות ולשנות את המערכת, ולמצוא מרחב בתוך המגבלות."
  },
  {
    slug: "design-for-the-real-world",
    icon: "design-for-the-real-world",
    title: "עיצוב לעולם האמיתי",
    original: "Design for the Real World",
    author: "ויקטור פפאנק",
    category: "עיצוב",
    added: "2026-12-03",
    color: "#2f6670",
    blurb: "עיצוב הוא אחריות, לא רק אסתטיקה: צרכים לפני רצונות, שישה מבחנים לעיצוב טוב, חמישה מיתוסים של מעצבים, והשפעה על הסביבה לפני רווח מהיר."
  },
  {
    slug: "money-master-the-game",
    icon: "money-master-the-game",
    title: "כסף: לשלוט במשחק",
    original: "Money: Master the Game",
    author: "טוני רובינס",
    category: "כסף",
    added: "2026-12-01",
    color: "#2f6b4f",
    blurb: "חופש כלכלי מתחיל בהחלטה לחסוך אוטומטית ולהשקיע בעקביות: קרן חופש, ריבית דריבית, מספר יעד מציאותי, פיזור, וזהירות מעסקאות טובות מדי."
  },
  {
    slug: "thinking-fast-slow",
    icon: "thinking-fast-slow",
    title: "לחשוב מהר, לחשוב לאט",
    original: "Thinking, Fast and Slow",
    author: "דניאל כהנמן",
    category: "חשיבה",
    added: "2026-12-01",
    color: "#5b4a9e",
    blurb: "שתי מערכות חשיבה: מהירה ואוטומטית מול איטית וזהירה. עיגון, \"מה שרואים זה כל מה שיש\", שנאת הפסד, ופרה-מורטם כדי לעצור לפני החלטה מוטה."
  },
  {
    slug: "atomic-habits",
    icon: "atomic-habits",
    title: "הרגלים אטומיים",
    original: "Atomic Habits",
    author: "ג׳יימס קליר",
    category: "הרגלים",
    added: "2026-11-28",
    color: "#34489a",
    blurb: "שינויים של 1% ביום מצטברים לתוצאות ענקיות. מערכות במקום מטרות, זהות במקום תוצאות, וארבעה חוקים: ברור, מושך, קל, מספק."
  },
  {
    slug: "introverted-leader",
    icon: "introverted-leader",
    title: "זה בסדר להיות מנהל מופנם",
    original: "It's Okay to be an Introverted Leader",
    author: "מדריך Headway",
    category: "מנהיגות",
    added: "2026-11-26",
    color: "#8a2a2e",
    blurb: "איך להוביל בלי להעמיד פנים של מוחצן: הכנה מראש, תרומה איכותית במקום כמותית, ונטוורקינג ממוקד בכמה אנשי מפתח."
  },
  {
    slug: "happiest-toddler",
    icon: "happiest-toddler",
    title: "הפעוט המאושר בשכונה",
    original: "The Happiest Toddler on the Block",
    author: "ד״ר הארווי קארפ",
    category: "הורות",
    added: "2026-11-25",
    color: "#c4572e",
    blurb: "איך לתקשר עם פעוט נסער: חוק המזון המהיר, שפת ה\"פעוטית\" ושיטת הרמזור למשמעת בלי צעקות."
  },
  {
    slug: "80-20-principle",
    icon: "80-20-principle",
    title: "עקרון 80/20",
    original: "The 80/20 Principle",
    author: "ריצ׳רד קוך",
    category: "פרודוקטיביות",
    added: "2026-11-25",
    color: "#0f8a74",
    blurb: "מיעוט קטן מהמאמצים מייצר את רוב התוצאות. איך לזהות אותו בעבודה, בזמן ובקשרים, ולהתמקד בו."
  }
];
