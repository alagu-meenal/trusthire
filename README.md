# TrustHire – AI-Powered Job Scam Detection & Verification Platform

## Features
- Rule-based red flag detection (fees, OTP, urgency, WhatsApp/Telegram)
- Recruiter email and website domain check, domain age via RDAP
- Gemini AI risk analysis, combined score out of 100
- Scan history (SQLite)

## Run
    python -m venv venv
    venv\Scripts\activate        # Mac/Linux: source venv/bin/activate
    pip install -r requirements.txt
    copy .env.example .env       # Mac/Linux: cp
    # put your Gemini API key in .env
    python app.py

Open http://127.0.0.1:5000

## Test input
Urgent! You are selected without interview. Pay Rs. 1500 registration fee. Contact on WhatsApp.

## Limitations
Keyword rules can give false positives. A low score is not proof that a job is genuine.
