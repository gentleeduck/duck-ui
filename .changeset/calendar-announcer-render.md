---
'@gentleduck/calendar': patch
---

An announcement no longer renders the calendar. `useCalendar` rendered itself and every day it holds twice for each one, once to clear the live region and again 150 ms later to say the message, so picking a day drew the whole calendar three times. The live region keeps its own text now, and a pick costs a calendar half what it did.
