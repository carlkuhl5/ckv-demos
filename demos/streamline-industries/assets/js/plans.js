/* Streamline Industries demo — plan availability.
   One place to change what each plan costs and how many spots are open.
   Set `open` to 0 and the row flips to "Full" with a "Join the waitlist"
   button; set it above 0 and the row shows the count and "Book a call
   with Ryan". The built HTML carries the same state, so the page is
   right with JavaScript off too — rerun build/build.py after editing
   this to keep the two in step.

   Live later (not in this demo): waitlist entries are saved and emailed
   to Ryan, and the list is emailed when a spot opens or a coach joins.
*/
window.STREAMLINE_PLANS = [
  {
    "id": "coaching-30",
    "name": "Just Coaching \u2014 30 minutes",
    "price": "$500",
    "per": "/month",
    "group": "coaching",
    "capacity": 1,
    "open": 0
  },
  {
    "id": "coaching-60",
    "name": "Just Coaching \u2014 1 hour",
    "price": "$1,000",
    "per": "/month",
    "group": "coaching",
    "capacity": 2,
    "open": 2
  },
  {
    "id": "app-30",
    "name": "App + 30 minutes of coaching",
    "price": "$1,500",
    "per": "/month",
    "group": "app",
    "capacity": 6,
    "open": 6
  },
  {
    "id": "app-60",
    "name": "App + 1 hour of coaching",
    "price": "$2,000",
    "per": "/month",
    "group": "app",
    "capacity": 3,
    "open": 3
  }
];
