# העלאה לדומיין משלו ואינדוקס בכל המנועים

הקובץ הזה בשביל הסוכן של צביקי. הוא מסביר צעד אחרי צעד איך להעביר את האתר לדומיין של צביקי, ואיך לדאוג שגוגל, Bing, מנועי AI ומפות ימצאו אותו.

**כלל לפני הכל:** הריפו ציבורי. סיסמאות, טוקנים, קודי אימות ופרטי חשבון לא נכנסים לשום קובץ ולשום הודעת commit. רק `.env` מקומי שלא עולה לגיט, או מנהל הסיסמאות של צביקי.

**כל החשבונות על שם צביקי ועל המייל שלו.** לא על שם הסטודיו ולא על שם אף אחד אחר. הסטודיו מקבל גישה כחבר או כמנהל, אף פעם לא כבעלים יחיד.

לכל שלב יש **בדיקה**. שלב שהבדיקה שלו לא עברה לא נחשב גמור, ולא ממשיכים לשלב שתלוי בו.

---

## שלב 0: מה מוכן כבר

- `cloudflare/worker.js`: עונה לסוכני AI בגרסת Markdown של כל עמוד. בדיקות: `node cloudflare/test-worker.mjs`.
- `cloudflare/README.md`: הוראות טכניות מלאות ל-Cloudflare, באנגלית. **שלבים 1 עד 4 כאן מפנים אליו.**
- `tools/switch-domain.sh`: מחליף את כל הכתובות באתר לדומיין החדש בפקודה אחת.
- `sitemap.xml`, `robots.txt`, `llms.txt`, `llms-full.txt`: מוכנים, והסקריפט מעדכן אותם.
- `6fbbae25738454e3ca7afff08279fb5f.txt`: מפתח IndexNow. לא מוחקים ולא משנים.

---

## שלב 1: קניית דומיין (צביקי עושה, הסוכן מלווה)

1. בוחרים שם. ההמלצה: קצר, באנגלית, עם המילה מנעולן או השם שלו. למשל `zviki-locksmith.co.il`. בודקים שהוא פנוי.
2. קונים דרך **רשם מוסמך של איגוד האינטרנט הישראלי**. הרשימה הרשמית נמצאת באתר האיגוד, isoc.org.il, תחת "רשמים מוסמכים".
3. **הבעלים הרשום = צביקי**, עם הפרטים שלו. לא הסטודיו ולא אף אחד אחר.
4. מסמנים חידוש אוטומטי. דומיין שפג תוקפו מוריד את האתר ואת כל האינדוקס.

**בדיקה:** `whois <הדומיין>` מראה רשם ותאריך תפוגה.

---

## שלב 2: Cloudflare (חשבון של צביקי)

1. צביקי פותח חשבון **Free** ב-https://dash.cloudflare.com עם המייל שלו.
2. מוסיף את הסטודיו כחבר בחשבון: Manage Account, ואז Members, ואז Invite. את המייל של הסטודיו מקבלים מבערי.
   אפשרות שנייה: API Token עם הרשאות `Zone: DNS Edit`, `Zone: Zone Read` ו-`Account: Workers Scripts Edit`, שנשלח לבערי ישירות ולא נכתב בשום קובץ.
3. משם ממשיכים לפי `cloudflare/README.md`, שלבים 1 עד 5: הוספת הדומיין, החלפת שרתי שמות אצל הרשם, רשומות DNS, SSL במצב Full, והעלאת ה-Worker.

**בדיקה:** `dig NS <הדומיין> +short` מחזיר שני שרתים של `ns.cloudflare.com`, ובדשבורד הדומיין מסומן Active.

---

## שלב 3: החלפת הכתובות באתר

לפי `cloudflare/README.md`, שלבים 6 ו-7:

```sh
git pull
tools/switch-domain.sh <הדומיין>
git diff --stat        # לבדוק שהשינוי הגיוני
git add -A && git commit -m "Switch to own domain" && git push
```

ואז ב-GitHub: Settings, Pages, Custom domain, כותבים את הדומיין, ומסמנים **Enforce HTTPS** כשהאפשרות נפתחת.

**בדיקות:**
```sh
curl -sI https://<הדומיין>/ | head -1                                   # HTTP/2 200
curl -sI https://zviki-locksmith.github.io/ | grep -i location           # מפנה לדומיין החדש
curl -s -H 'Accept: text/markdown' -D - https://<הדומיין>/ -o /dev/null | grep -i 'content-type\|vary'
#   content-type: text/markdown ... וגם vary: Accept
curl -s -o /dev/null -w '%{http_code}\n' -H 'Accept: text/markdown' https://<הדומיין>/no-such-page   # 404
```

---

## שלב 4: עמוד הפרטיות

ברגע שהאתר עובר דרך Cloudflare, מוסיפים משפט אחד לסעיף "אחסון האתר" ב-`privacy/index.html`, ב-`privacy/index.md` ובגרסה האנגלית: האתר עובר דרך שירות Cloudflare, שרושם כתובות IP לצורך אבטחה ומניעת התקפות, לפי מדיניות הפרטיות שלו.

**בדיקה:** `grep -c Cloudflare privacy/index.html` גדול מ-0.

---

## שלב 5: אינדוקס, מנוע אחרי מנוע

הסדר חשוב: גוגל ו-Bing קודם, כי רוב מנועי ה-AI שואבים מהם.

### 5.1 Google Search Console
1. https://search.google.com/search-console, ואז Add property, ואז **Domain** (לא URL prefix). כותבים את הדומיין בלי https.
2. גוגל נותן רשומת TXT. מוסיפים אותה ב-Cloudflare: DNS, Add record, Type TXT, Name `@`, Content = הערך שגוגל נתן.
3. לוחצים Verify.
4. Sitemaps: מגישים `https://<הדומיין>/sitemap.xml`.
5. URL Inspection: בודקים את דף הבית ומבקשים Request indexing. אחר כך את `/areas/`, ‏`/about/`, ‏`/contact/` ו-`/en/`.
6. Settings, ואז Users and permissions: מוסיפים את הסטודיו כ-Owner. המייל מבערי.
7. הנכס הישן `zviki-locksmith.github.io`, אם קיים, נשאר. לא מוחקים אותו.

**בדיקה:** ב-Sitemaps הסטטוס Success. אחרי כמה ימים, ב-Pages מופיעים דפים ב-Indexed.

### 5.2 Bing Webmaster Tools
Bing חשוב במיוחד: **ChatGPT Search, ‏Copilot, ‏DuckDuckGo, ‏Yahoo ו-Ecosia נשענים עליו.**
1. https://www.bing.com/webmasters, נכנסים עם חשבון מיקרוסופט של צביקי.
2. **Import from Google Search Console**. זה מייבא את האתר ואת ה-sitemap בלי אימות נוסף.
3. URL Submission: מגישים את דף הבית ואת `/areas/`.

**בדיקה:** ב-Sitemaps הסטטוס Success.

### 5.3 IndexNow (‏Bing, ‏Yandex, ‏Seznam, ‏Naver, ‏Yep)
המפתח כבר באתר. אחרי כל שינוי בתוכן שולחים:

```sh
curl -s -o /dev/null -w '%{http_code}\n' -X POST https://api.indexnow.org/indexnow \
  -H 'Content-Type: application/json; charset=utf-8' \
  -d '{"host":"<הדומיין>","key":"6fbbae25738454e3ca7afff08279fb5f","keyLocation":"https://<הדומיין>/6fbbae25738454e3ca7afff08279fb5f.txt","urlList":["https://<הדומיין>/","https://<הדומיין>/areas/","https://<הדומיין>/about/","https://<הדומיין>/contact/","https://<הדומיין>/privacy/","https://<הדומיין>/en/"]}'
```

**בדיקה:** הפקודה מחזירה 200 או 202.

אפשר גם להפעיל ב-Cloudflare את **Crawler Hints** (Caching, ואז Configuration). זה מודיע למנועים על שינויים בלי פקודה ידנית.

### 5.4 Yandex Webmaster
בקריות גרים הרבה דוברי רוסית, וחלקם מחפשים ב-Yandex.
1. https://webmaster.yandex.com, מוסיפים את האתר, ומאמתים ב-DNS TXT דרך Cloudflare, כמו בגוגל.
2. Indexing, ואז Sitemap files: מגישים את ה-sitemap.

**בדיקה:** בדשבורד מופיע Rights verified.

### 5.5 מנועי AI (‏ChatGPT, ‏Claude, ‏Perplexity, ‏Gemini)
אין להם טופס הגשה. הם מוצאים את האתר דרך גוגל ו-Bing (שלבים 5.1 ו-5.2) ודרך זחלנים משלהם. מה שצריך:
- `robots.txt` מאפשר את כולם (כבר מוגדר). **לא לחסום** GPTBot, ‏ClaudeBot, ‏PerplexityBot או Google-Extended.
- ב-Cloudflare: Security, ואז Bots. לוודא ש-**Block AI bots / AI Scrapers** כבוי. בחשבונות חדשים זה לפעמים מופעל כברירת מחדל, וזה מעלים את האתר מכל מנועי ה-AI.
- `llms.txt` מעודכן בכל שינוי עובדתי (ראו `AGENTS.md`, סעיף 3).

**בדיקה:**
```sh
for ua in GPTBot ClaudeBot PerplexityBot; do curl -s -o /dev/null -w "$ua %{http_code}\n" -A "$ua" https://<הדומיין>/; done   # כולם 200
```

ואחרי שבועיים: לשאול את ChatGPT ואת Perplexity "מנעולן בקריית מוצקין" ולבדוק אם צביקי מופיע. זו הבדיקה האמיתית.

### 5.6 הציון מול סוכני AI
https://is-agentic.com/scan/<הדומיין>, להריץ בחלון דפדפן רגיל ופתוח, לא ברקע. היעד הוא 85 ומעלה. לפני הדומיין הציון היה 81.

---

## שלב 6: מפות ופרופילי עסק

שם לקוחות מוצאים מנעולן יותר מאשר בחיפוש רגיל. **בכל מקום: אותו שם, אותו טלפון, אותן שעות כמו באתר, אות באות.**

| איפה | למה | מה עושים |
|---|---|---|
| **Google Business Profile** ‏(business.google.com) | המפה של גוגל, הכי חשוב | לסיים את האימות. **לתקן את השעות** כך שיתאימו לאתר (היום כתוב שם 24/7). להוסיף קישור לדומיין החדש. להוסיף את הסטודיו כמנהל. |
| **Apple Business Connect** ‏(businessconnect.apple.com) | Apple Maps ו-Siri באייפון | לתבוע את העסק, ואותם פרטים. |
| **Bing Places** ‏(bingplaces.com) | המפה של Bing, ‏ChatGPT ו-Copilot | ייבוא מ-Google Business Profile. |
| **Waze** | נהגים בקריות | מוסיפים מקום דרך האפליקציה או דרך Waze Map Editor. |
| **b144, ‏d.co.il, מידרג** | מחזיקים היום את התוצאות הראשונות ל"מנעולן קריות" | רישום חינמי בכל אחד, עם קישור לאתר. |

**אחרי שהפרופיל בגוגל מאומת:** מוסיפים את הקישור שלו ל-`sameAs` בבלוק JSON-LD ב-`index.html` וב-`areas/index.html`. זה מחבר בעיני גוגל בין האתר לבין הפרופיל.

---

## שלב 7: ביקורות

אחרי כל עבודה טובה, צביקי שולח ללקוח קישור ישיר לביקורת בגוגל. את הקישור מוצאים ב-Google Business Profile, תחת "Ask for reviews". **לא כותבים ביקורות בעצמנו ולא מבקשים מחברים.** זה מפר את הכללים של גוגל ומסכן את הפרופיל.

---

## סיום: לרשום מה נעשה

בסוף כל שלב, הסוכן רושם בריפו **הפרטי** `zviki-locksmith-docs`, בקובץ `HANDOFF.md`, מה נעשה, מתי, ומה הבדיקה הראתה. בריפו הזה, הציבורי, לא רושמים כלום על חשבונות.
