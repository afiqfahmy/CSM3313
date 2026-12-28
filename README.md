# CSM3313 IoT Campus Environmental Monitoring System

An outdoor IoT weather station built with a **Raspberry Pi Pico 2 W**. It measures temperature, humidity, air pressure and wind speed, sends the readings to **ThingSpeak** over Wi-Fi every 10 minutes, and shows them on a **custom web dashboard** (React).

```
Pico 2 W (AHT30, BMP280, DIY anemometer)
        │  Wi-Fi, every 10 min (Write API Key)
        ▼
ThingSpeak channel (cloud storage)
        │  Read API, checked every 1 min
        ▼
Web dashboard (React + Vite + Tailwind)
```

**Deployment:** 2 January 2027 → 9 January 2027 (168 hours)

---

## Table of contents

1. [Project structure](#1-project-structure)
2. [Install the tools (one time only)](#2-install-the-tools-one-time-only)
3. [Get the code from GitHub](#3-get-the-code-from-github)
4. [Open the project in VS Code](#4-open-the-project-in-vs-code)
5. [Run the dashboard](#5-run-the-dashboard)
6. [Set up the Pico 2 W](#6-set-up-the-pico-2-w)
7. [Sensor wiring](#7-sensor-wiring)
8. [ThingSpeak field mapping](#8-thingspeak-field-mapping)
9. [Daily Git workflow (teamwork)](#9-daily-git-workflow-teamwork)
10. [Troubleshooting](#10-troubleshooting)
11. [Security rules](#11-security-rules)

---

## 1. Project structure

```
CSM3313/
├── dashboard/                 ← Web dashboard (React)
│   ├── src/
│   │   ├── components/        ← UI parts (cards, charts, status pill, table)
│   │   ├── hooks/             ← Fetching data from ThingSpeak
│   │   └── lib/               ← Logic (status rules, formatting, ThingSpeak API)
│   ├── scripts/
│   │   └── check-thingspeak.mjs   ← Prints the latest reading (connection test)
│   ├── .env.example           ← Template for your .env.local
│   └── package.json           ← Library list and npm commands
├── pico/
│   ├── main.py                ← Code that runs on the Pico 2 W
│   └── secrets.example.py     ← Template for secrets.py (Wi-Fi + Write API Key)
├── .gitignore                 ← Files that must never be uploaded
└── README.md                  ← This file
```

---

## 2. Install the tools (one time only)

| Tool | Used for | Download |
|---|---|---|
| **Git** | Downloading and uploading code | `winget install Git.Git` or git-scm.com |
| **Node.js (LTS)** | Running the dashboard | `winget install OpenJS.NodeJS.LTS` or nodejs.org |
| **VS Code** | Editing code | code.visualstudio.com |
| **Thonny** | Uploading code to the Pico | thonny.org |

After installing, **close and reopen** Command Prompt, then check:

```
git --version
```
```
node --version
```
```
npm --version
```

Each command should print a version number.

**First time using Git on this laptop?** Set your name and email (use your GitHub account):

```
git config --global user.name "Your Name"
```
```
git config --global user.email "your-github-email@example.com"
```

---

## 3. Get the code from GitHub

1. Accept the repository invitation in your email (from GitHub).
2. Open **Command Prompt** (press Windows, type `cmd`, press Enter).
3. Go to the folder where you keep projects, for example:

```
cd /d "C:\Projects"
```

> If the folder doesn't exist yet: `mkdir "C:\Projects"` first.
> Tip: avoid OneDrive folders for code. OneDrive tries to sync thousands of small files in `node_modules` and slows everything down.

4. Download (clone) the repository:

```
git clone https://github.com/afiqfahmy/CSM3313.git
```

5. A new folder `CSM3313` is created with all the code.

> A browser window may open asking you to sign in to GitHub. Sign in and click **Authorize**.

---

## 4. Open the project in VS Code

1. Open **VS Code**.
2. **File → Open Folder…** → choose the `CSM3313` folder → **Select Folder**.
3. If asked "Do you trust the authors?", click **Yes, I trust the authors**.
4. Open the terminal: press **Ctrl + `** (the key below Esc).

### Make the terminal use Command Prompt (important)

VS Code on Windows opens **PowerShell** by default, which blocks `npm` with the error *"running scripts is disabled on this system"*.

Fix it once:

1. Press **Ctrl + Shift + P**
2. Type `Terminal: Select Default Profile` → press Enter
3. Choose **Command Prompt**
4. Close the current terminal (trash icon 🗑️) and open a new one with **Ctrl + `**

The line in the terminal should now start with `C:\...>`, **not** `PS C:\...>`.

> Quick alternative: type `cmd` and press Enter inside a PowerShell terminal.

---

## 5. Run the dashboard

All commands below are typed in the VS Code terminal (Command Prompt).

### 5.1 Go into the dashboard folder

```
cd dashboard
```

### 5.2 Create your `.env.local` file (first time only)

The dashboard needs to know which ThingSpeak channel to read. This file is **not** on GitHub on purpose.

1. In the VS Code file list, open `dashboard` → right-click `.env.example` → **Copy**, then right-click the `dashboard` folder → **Paste**.
2. Rename the copy to **`.env.local`** (exactly, starting with a dot).
3. Open it and fill in the values (ask the backend member for them):

```
VITE_THINGSPEAK_CHANNEL_ID=xxxxxxx
VITE_THINGSPEAK_READ_KEY=xxxxxxxxxxxxxxxx
```

4. Save (**Ctrl + S**).

> Only the **Read** API key goes here. The **Write** API key never goes in the dashboard.

### 5.3 Install the libraries (first time, and whenever `package.json` changes)

```
npm install
```

This downloads everything into `node_modules` (1–3 minutes).

### 5.4 Test the ThingSpeak connection (optional)

```
npm run check:thingspeak
```

You should see the channel name and the latest reading as JSON.

### 5.5 Start the dashboard

```
npm run dev
```

You'll see:

```
VITE vX.X.X  ready in 300 ms
➜  Local:   http://localhost:5173/
```

Open **http://localhost:5173** in Chrome (or Ctrl + click the link).

- **Keep this terminal open** while you use the dashboard.
- Code changes appear in the browser automatically.
- To stop: click the terminal and press **Ctrl + C** (type `Y` if asked).
- To run another command at the same time, open a **second terminal** with the **+** button.

### 5.6 What you'll see

| Section | What it shows |
|---|---|
| Header | Station name + status: 🟢 Online (≤ 15 min), 🟡 Delayed (15–30 min), 🔴 Offline (> 30 min) |
| Last updated | Time of the latest reading (Malaysia time) and how long ago |
| Reading cards | Temperature, Humidity, Air Pressure, Wind Speed (shows "—" if a sensor sent nothing) |
| Station health | Battery voltage and Wi-Fi signal |
| Historical trends | Charts for 24 hours / 3 days / 7 days with min / avg / max, data table, CSV download |

The dashboard checks ThingSpeak for new data **every 1 minute**.

### 5.7 Other commands

| Command | What it does |
|---|---|
| `npm run dev` | Start the dashboard on localhost (development) |
| `npm run test -- --run` | Run all automated tests (should all pass) |
| `npm run build` | Build the final version for deployment (folder `dist`) |
| `npm run check:thingspeak` | Print the latest reading from ThingSpeak |

---

## 6. Set up the Pico 2 W

### 6.1 Connect to Thonny

1. Plug the Pico into the laptop with a **data** USB cable (some cables only charge).
2. Open **Thonny**.
3. Bottom-right corner → choose **MicroPython (Raspberry Pi Pico)**.
4. The **Shell** panel should show `>>>`.

Check the board model in the Shell:

```python
import os; print(os.uname())
```

It should say `Raspberry Pi Pico 2 W with RP2350`.

> **No `>>>` / board not detected?** Unplug, hold the white **BOOTSEL** button, plug in, release. In Thonny: **Tools → Options → Interpreter → Install or update MicroPython** → choose **Raspberry Pi Pico 2 W**.

### 6.2 Show the Pico's files

**View → Files**. The left panel shows **This computer** (top) and **Raspberry Pi Pico** (bottom).

### 6.3 Create `secrets.py` on the Pico

1. **File → New**
2. Paste and fill in:

```python
WIFI_SSID = "your-2.4GHz-wifi-name"
WIFI_PASSWORD = "your-wifi-password"
THINGSPEAK_WRITE_KEY = "your-thingspeak-WRITE-api-key"
```

3. **File → Save as… → Raspberry Pi Pico** → name it `secrets.py`.

> The Pico only connects to **2.4 GHz** Wi-Fi. A phone hotspot works for testing.
> University Wi-Fi that needs a personal username/password (e.g. eduroam) or a browser login page will **not** work.

### 6.4 Upload `main.py`

1. **File → Open… → This computer** → open `CSM3313/pico/main.py`.
2. **File → Save as… → Raspberry Pi Pico** → name it `main.py` (overwrite if asked).
3. Click the green **▶ Run** button (F5).

Expected Shell output:

```
AHT30 ready
BMP280 ready
Reading: {'field1': 30.12, 'field2': 74.3, 'field3': 1009.42, ...}
Wi-Fi connected: 172.20.10.2
Sent 1 | still buffered 0
```

> `main.py` runs **automatically every time the Pico is powered on**. To stop it in Thonny, press the red **Stop** button.

### 6.5 Test mode vs deployment mode

At the top of `main.py`:

| Setting | Test (at your desk) | Deployment (outdoors) |
|---|---|---|
| `DEBUG` | `True` → sends every **60 s** | `False` → sends every **10 min** and sleeps to save battery |
| `WIND_FACTOR` | `0.0` | Value from anemometer calibration (m/s per RPM) |
| `BATTERY_ADC_PIN` | `None` | e.g. `26` if a voltage divider is wired to GP26 |

---

## 7. Sensor wiring

> ⚠️ **Unplug the USB cable before changing any wires.** VCC must go to **3V3**, never VBUS (5V).

Both AHT30 and BMP280 use **I2C** and share the same two data wires (SDA, SCL). Each sensor has its own address, so the Pico can tell them apart.

| From Pico 2 W | To AHT30 | To BMP280 |
|---|---|---|
| **3V3** (pin 36) | VCC / VIN | VCC / VIN |
| **GND** (pin 38) | GND | GND |
| **GP4** (pin 6) | SDA | SDA |
| **GP5** (pin 7) | SCL | SCL |

| From Pico 2 W | To A3144 Hall sensor (anemometer) |
|---|---|
| **3V3** | VCC |
| **GND** | GND |
| **GP15** | OUT |

BMP280 pins **CSB** and **SDO** can be left unconnected.

**Pin numbering:** pin 1 is next to the USB port on the left side (USB pointing up). Pins 1–20 go down the left side, 21–40 go back up the right side.

### Check the wiring (I2C scan)

Stop `main.py`, then in Thonny **File → New**, paste and **Run**:

```python
from machine import Pin, I2C
i2c = I2C(0, sda=Pin(4), scl=Pin(5), freq=100000)
print("Found:", [hex(d) for d in i2c.scan()])
```

| Result | Meaning |
|---|---|
| `['0x38', '0x76']` (or `0x77`) | ✅ Both sensors found (0x38 = AHT30, 0x76/0x77 = BMP280) |
| Only one address | One sensor has a wiring problem |
| `[]` | No sensor found: check SDA/SCL not swapped, VCC on 3V3, GND connected, header pins soldered |

---

## 8. ThingSpeak field mapping

The Pico and the dashboard both depend on this order. **Do not change it.**

| Field | Data | Unit | Required? |
|---|---|---|---|
| field1 | Temperature (AHT30) | °C | ✅ Yes |
| field2 | Humidity (AHT30) | %RH | ✅ Yes |
| field3 | Air pressure (BMP280) | hPa | ✅ Yes |
| field4 | Wind speed (DIY anemometer) | m/s | ✅ Yes |
| field5 | Wind RPM (raw, for calibration) | rpm | Recommended |
| field6 | Battery voltage | V | Recommended |
| field7 | Wi-Fi signal (RSSI) | dBm | Recommended |

ThingSpeak free accounts accept **one update every 15 seconds**. The station sends every 10 minutes, so this is fine.

**Before the real deployment:** ThingSpeak → channel → **Channel Settings** → **Clear Channel** to delete all test data.

---

## 9. Daily Git workflow (teamwork)

### Before you start working

```
git checkout main
```
```
git pull
```

### Work on your own branch

Never work directly on `main`. `main` is always the stable version.

```
git checkout -b feature/your-task-name
```

Suggested branch names: `feature/pico-sensors`, `feature/anemometer-calibration`, `feature/dashboard-ui`.

### Save and upload your work

```
git add .
```
```
git status
```

Check the list: **no** `.env.local`, **no** `secrets.py`, **no** `node_modules`. Then:

```
git commit -m "Short description of what you changed"
```
```
git push -u origin feature/your-task-name
```

(After the first push, just `git push` is enough.)

### Merge into `main`

1. Open the repository on GitHub.
2. Click **Compare & pull request** on the yellow banner.
3. Check: **base: `main`** ← **compare: your branch**.
4. **Create pull request** → ask a teammate to look → **Merge pull request** → **Confirm merge**.
5. Back on your laptop:

```
git checkout main
```
```
git pull
```

### Useful commands

| Command | What it does |
|---|---|
| `git branch` | Shows branches; `*` marks the one you're on |
| `git status` | Shows changed files |
| `git log --oneline -5` | Shows the last 5 commits |
| `git checkout name` | Switches to another branch |

---

## 10. Troubleshooting

| Problem | Fix |
|---|---|
| `npm.ps1 cannot be loaded because running scripts is disabled` | You're in PowerShell. Type `cmd`, or set the default terminal to Command Prompt (section 4). |
| `'npm' / 'node' / 'git' is not recognized` | Install the tool, then **close and reopen** the terminal. |
| `The system cannot find the path specified` with folder names containing spaces | Put the path in quotes: `cd /d "C:\Users\me\vibe code\CSM3313"` |
| Dashboard shows "ThingSpeak is not configured" | `.env.local` is missing or the variable names are wrong (section 5.2). Restart `npm run dev` after editing it. |
| Dashboard shows "Offline" | No reading in the last 30 minutes. Check that the Pico is on and connected to Wi-Fi. |
| Thonny: `Unable to connect to COM4: port not found` | Unplug and replug the Pico, press **Stop**, and choose the port again (bottom-right). Try another cable or USB port. |
| Pico: `Wi-Fi attempt 1 failed` | Check SSID/password in `secrets.py`, use 2.4 GHz Wi-Fi, move closer to the router/hotspot. |
| Pico: `[Errno 5] EIO` / `NOT found` for a sensor | Sensor not wired or wired wrongly. Run the I2C scan (section 7). |
| Pico: `ThingSpeak rejected: 200 0` | Wrong Write API key, or two updates sent less than 15 s apart. |

---

## 11. Security rules

- **Never commit** `.env.local`, `secrets.py`, Wi-Fi passwords or the ThingSpeak **Write** API key. `.gitignore` blocks these files, but always check `git status` before committing.
- The **Write** API key lives **only** in `secrets.py` on the Pico.
- The **Read** API key is read-only and is used by the dashboard.
- Do not paste keys or passwords in group chats. Share them privately with the members who need them.
- If a secret is ever pushed by mistake: regenerate the key in ThingSpeak (**API Keys → Generate New Write API Key**) and update `secrets.py`.

---

*CSM3313 IoT Computing · Group Project · Semester I 2026/2027*
