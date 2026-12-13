# Launch the Application

Open three PowerShell windows from the project directory:

```powershell
cd D:\MQL\S3\AI\RAG-lm
```

Keep the backend running whenever you want to use the web or mobile client.

## 1. Backend (Terminal 1)

### First-Time Setup

```powershell
cd D:\MQL\S3\AI\RAG-lm\backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
Copy-Item .env.example .env
```

Open `backend\.env` and add your Gemini API key after `GEMINI_API_KEY`.
Treat this key as a secret: never place it in the web or mobile application.
If `.env` already exists, do not replace it by copying `.env.example` again.

The configuration also includes `USE_LANGCHAIN_CHUNKING=true`. This setting
uses LangChain to split PDFs and preserve page metadata. Leave it at `true`
for the LangChain chunker, or change it to `false` to use the built-in chunker.

### Run the API

Use this command when the web app runs on this PC and the Expo app runs on a
phone connected to the same Wi-Fi network:

```powershell
cd D:\MQL\S3\AI\RAG-lm\backend
.\.venv\Scripts\Activate.ps1
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

Confirm that the API is available in a browser:
<http://127.0.0.1:8000/api/health>. The expected response is
`{"status":"ok"}`. You can also open the interactive API documentation at
<http://127.0.0.1:8000/docs>.

## 2. Web Application (Terminal 2)

### First-Time Setup

```powershell
cd D:\MQL\S3\AI\RAG-lm\web
npm install
Copy-Item .env.example .env
```

### Run the Web App

```powershell
npm run dev
```

Visit the address shown by Vite, usually <http://localhost:5173>. On this PC,
the web app connects to `http://localhost:8000/api` by default.

## 3. Expo Mobile Application (Terminal 3)

### First-Time Setup

```powershell
cd D:\MQL\S3\AI\RAG-lm\mobile
npm install
Copy-Item .env.example .env
```

### Run on a Physical Phone

1. Connect both the phone and PC to the same Wi-Fi network.
2. Run `ipconfig` and find the PC's current IPv4 address under the active
   Wi-Fi adapter. It may look like
   `192.168.1.25`.
3. In `mobile\.env`, replace the existing address with the IPv4 address found:

   ```dotenv
   EXPO_PUBLIC_API_BASE_URL=http://192.168.1.25:8000/api
   ```

4. Launch Expo:

   ```powershell
   cd D:\MQL\S3\AI\RAG-lm\mobile
   npm run start -- --lan
   ```

5. Scan the QR code with Expo Go. If the app cannot connect, check that both
   devices use the same Wi-Fi network, then restart Expo after changing `.env`.

## After Changing Wi-Fi

Changing Wi-Fi may give the PC a new IPv4 address. If the mobile app displays
**Network Error**, follow these steps:

1. Connect both devices to the new Wi-Fi network.
2. Run `ipconfig` and identify the new **IPv4 Address** for the active adapter.
3. Change `EXPO_PUBLIC_API_BASE_URL` in `mobile\.env`:

   ```dotenv
   EXPO_PUBLIC_API_BASE_URL=http://NEW-IP-ADDRESS:8000/api
   ```

   Example:
   `EXPO_PUBLIC_API_BASE_URL=http://192.168.0.42:8000/api`.

4. Restart Expo (`Ctrl+C`, then `npm run start -- --lan`). Leave the backend
   running with `--host 0.0.0.0`.
5. Open `http://NEW-IP-ADDRESS:8000/api/health` in the phone's browser. If it
   does not load, allow Python or port 8000 through the Windows firewall for
   the **Private** network. Never disable the firewall.

For an Android emulator, use `http://10.0.2.2:8000/api` instead of the Wi-Fi
IP address. When running the web app on the PC, keep the default `localhost`
address.
