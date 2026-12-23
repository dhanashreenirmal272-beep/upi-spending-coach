# UPI Spending Coach

A budget coach for students. Upload a UPI or bank statement (CSV), and it sorts expenses, tells you how much you can spend per day, predicts when your money may run out and finds repeat payments such as subscriptions.

**Live demo:** https://upi-spending-coach.onrender.com
(The free server sleeps when idle, so the first load can take about a minute.)

## Why I built it
Payment apps show a long list of past payments, but students need to know what to do next: where the money goes and whether it will last until month-end.

## Features
- Sign up and log in, with each user seeing only their own data
- CSV upload (name, amount, date) or manual entry
- Automatic categories that learn from your corrections
- Monthly budget, safe daily spend and run-out day estimate
- Repeat-payment detection
- Category chart, search, delete and CSV download

## Tech stack
HTML, CSS and JavaScript, Chart.js, Node.js and Express, MongoDB Atlas with Mongoose, JWT login, bcrypt password hashing, hosted on Render.

## Run it locally
```bash
git clone https://github.com/dhanashreenirmal272-beep/upi-spending-coach.git
cd upi-spending-coach/server
npm install
```
Create `server/.env` with:
```
MONGO_URL=your_mongodb_connection_string
JWT_SECRET=a_long_random_text
```
Then run `node --env-file=.env server.js` and open http://localhost:3000.

## Limitations
- It works from uploaded statements and does not connect to UPI apps directly.
- Categories use keyword rules, not a trained model.
- Repeat-payment detection needs at least two months of data.

## Next steps
- Smarter categorising with machine learning
- Support for more bank statement formats