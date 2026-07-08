# AgriPilot.ai Soil Lab — Vercel pe permanent deploy (free)

Iske baad aapka link **kabhi nahi badlega, 24×7 chalega**, aur kisi bhi desktop/mobile pe khulega.

3 free accounts chahiye: **GitHub**, **Turso** (cloud database), **Vercel** (hosting).
OTP/login aap khud karenge — main aapke accounts me login nahi karta.

---

## STEP 1 — Code GitHub pe daalo

1. https://github.com pe free account banao (agar nahi hai).
2. Naya repo banao: **New repository** → naam `agripilot-soillab` → **Private** → *Create*
   (README/gitignore kuch add mat karo — khali repo).
3. GitHub jo commands dikhaye usme se sirf ye do line ki zaroorat — apne project folder me terminal me chalao:

   ```powershell
   git remote add origin https://github.com/<your-username>/agripilot-soillab.git
   git branch -M main
   git push -u origin main
   ```
   (Maine code pehle se `git commit` kar diya hai — bas push karna hai.)

---

## STEP 2 — Turso database banao (free cloud SQLite)

1. https://turso.tech pe **Sign up** (GitHub se login sabse aasan).
2. Turso CLI ki zaroorat nahi — dashboard se hi ho jayega:
   - **Create Database** → naam `agripilot` → region **Mumbai/Bangalore (India)** chuno → Create.
3. Database khulne par:
   - **Database URL** copy karo — jaisa `libsql://agripilot-xxxx.turso.io`
   - **Create Token** / **Generate Token** dabao → jo token mile use copy karo.
4. Ye do cheezein (URL + Token) agle step me Vercel me daalni hain — kahin note kar lo.

---

## STEP 3 — Vercel pe deploy karo

1. https://vercel.com pe **Sign up** (GitHub se login).
2. **Add New → Project** → apna `agripilot-soillab` repo **Import** karo.
3. **Environment Variables** section me ye add karo (Deploy dabane se PEHLE):

   | Name | Value |
   |---|---|
   | `TURSO_DATABASE_URL` | Turso wala URL (`libsql://...`) |
   | `TURSO_AUTH_TOKEN` | Turso wala token |
   | `GEMINI_API_KEY` | *(optional)* free Google Gemini key — photo scans (Pesticide/Soil/Disease) + AgriBot. Ya baad me Settings → AI me daal do. |
   | `PLANTID_API_KEY` | *(optional)* aapki Plant.id key — Crop Disease Scan ke liye |
   | `ANTHROPIC_API_KEY` | *(optional)* Claude key — best Hindi/Marathi AI |

4. **Deploy** dabao. 1–2 min me build ho jayega.
5. Ban gaya! Aapko link milega jaisa **`https://agripilot-soillab.vercel.app`** — yehi permanent link hai. 🎉

> Pehli baar app khulte hi database ki tables + default settings apne aap ban jaayenge.
> Login: `admin` / `agripilot123` (baad me Settings me users bhi bana sakte ho).

---

## STEP 4 (optional) — purana demo data Turso me le jaao

Agar aap chahte ho ki abhi wale 26 clients / 25 samples cloud pe bhi dikhein:

```powershell
$env:TURSO_DATABASE_URL="libsql://agripilot-xxxx.turso.io"
$env:TURSO_AUTH_TOKEN="your-token"
node scripts/migrate-to-turso.mjs
```
(App ek baar deploy hone ke baad hi chalao — tables tab tak ban chuki hongi.)
Nahi chalाoge to app fresh/empty start hoga — jo real use ke liye theek hai.

---

## Aage code badla to?

Jab bhi aap (ya main) code change karo:
```powershell
git add -A
git commit -m "update"
git push
```
Vercel **apne aap** naya version deploy kar dega — link wahi rahega. ✨

---

## Notes
- **Free limits:** Turso free = 500 DB + 9 GB storage + 1 billion row-reads/month — aapke lab ke liye kaafi zyada. Vercel Hobby = free, personal use ke liye.
- **Secrets** (Turso token, API keys) sirf Vercel env vars me hain — GitHub code me nahi jaate (`.gitignore` me `.env` hai).
- **Custom domain** (jaise `soillab.agripilot.ai`) baad me Vercel → Settings → Domains se free add kar sakte ho (domain ka apna kharcha).
