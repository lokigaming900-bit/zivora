# Zivora: set up orders, UPI and the admin panel

It takes about 20 minutes, and it's all free. You need a Google account and a laptop.

## What's in this folder
| File | What it is |
|---|---|
| `index.html` | Your shop website |
| `admin.html` | Your admin panel (orders list) |
| `google-sheet-script.js` | Code that saves orders to a Google Sheet |
| `qrcode.min.js` | Makes the UPI payment QR |
| `img/` | Product photos |

## Step 1: Create the order sheet (Google Sheets)
1. Go to **sheets.google.com** and create a **blank spreadsheet**. Name it "Zivora Orders".
2. Click **Extensions → Apps Script**.
3. Delete everything in the editor, then paste the whole content of `google-sheet-script.js`.
4. On the line `const ADMIN_KEY = 'change-this-password';`, change `change-this-password` to your own secret password (10+ letters and numbers). **Don't share it with anyone.**
5. Click **Save** (💾).
6. Click **Deploy → New deployment** → the ⚙️ next to "Select type" → **Web app**.
   - Execute as: **Me**
   - Who has access: **Anyone**
7. Click **Deploy**, then **Authorize access**, and choose your Google account.
   Google shows "Google hasn't verified this app". That's normal for your own script: click **Advanced → Go to (project name) → Allow**.
8. Copy the **Web app URL**. It starts with `https://script.google.com/macros/s/...` and ends with `/exec`.

## Step 2: Put your details in the website files
Open the files in **Notepad** (right-click → Open with → Notepad):

**index.html**: find these lines near the start of the code and fill them in:
```
const UPI_ID = "yourname@okaxis";        ← your UPI ID
const ORDERS_URL = "https://script.google.com/macros/s/.../exec";   ← the URL from step 1
```
**admin.html**: find `const ORDERS_URL = "";` and paste the same URL.

Save both files. (Or send Claude your UPI ID and the URL, and Claude fills them in for you.)

## Step 3: Put the website online (Netlify, free)
1. Go to **app.netlify.com/drop** and create a free account (sign in with Google).
2. **Drag the whole `zivora` folder** onto the page.
3. Netlify gives you a link like `https://something.netlify.app`. That's your shop!
4. Under **Site configuration → Change site name**, rename it to `zivora` → `https://zivora.netlify.app` (if that name is free).
5. To update the site later, open the site in Netlify → **Deploys** → drag the folder again.

Your admin panel is at: `https://your-site.netlify.app/admin.html`. Log in with your ADMIN_KEY password.

## Step 4: Test it yourself
1. Place a test order on your website, using your own name.
2. Check that it appears in the **Google Sheet** and in **admin.html**.
3. Set its status to **Cancelled**.

## How to handle each order
1. A new order appears in the admin panel under **To do**.
2. **UPI orders:** open your UPI app and check that you received the **exact amount** with that **UTR number**. Only then go on. People can type a fake UTR.
3. Click **Order on Meesho** next to each item, and order it with the **customer's name and address**.
4. Change the status to **Ordered on Meesho**, then **Shipped**, then **Delivered**.
5. Use **WhatsApp customer** to send updates.

## Good to know
- Your order list stays private: the admin panel shows orders only with your ADMIN_KEY password.
- Anyone could send fake orders to your form, so always confirm big or COD orders on WhatsApp before ordering on Meesho.
- If you change the Google script later, use **Deploy → Manage deployments → Edit → New version**, so the URL stays the same.
