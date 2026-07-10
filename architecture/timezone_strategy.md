# Timezone & Edge-Case Strategy

Handling timezones in habit trackers is a notoriously difficult architectural challenge. If a user travels from New York to Tokyo, their local device time skips forward, which can accidentally break a streak or log a habit on the "wrong" logical day.

## The Strategy: "Logical Local Dates"

To completely solve the timezone-travel issue, we divorce the absolute timestamp (UTC) from the logical meaning of "Today" for the user.

### 1. Store the User's Primary Timezone
- The `users` table contains a `timezone` string (e.g., `'America/New_York'`). This is established at signup and updated manually or via a prompt if the device detects a significant shift.
- We **do not** automatically shift their timezone silently when they travel. If they travel temporarily, they remain in their "Home" timezone logically.

### 2. The `logged_date` Field
- In the `habit_logs` table, we store an absolute `created_at` timestamp (UTC) for auditing, but the critical field is **`logged_date`** (type: `DATE`).
- When a user clicks "Complete Habit" on the frontend, the client sends a request. 
- **CRITICAL**: The backend determines "Today" by converting the current UTC time into the user's configured `timezone`.
  - *Example*: At 11:00 PM UTC, if the user's timezone is `America/New_York` (UTC-5), the backend computes the local time as 6:00 PM. The `logged_date` is recorded as `'2023-10-25'`.
  - Even if the user physically traveled to Tokyo (UTC+9) and their phone says it's 8:00 AM on the 26th, the log is safely attributed to the 25th in their primary timezone.

### 3. Grace Periods (The 3 AM Rule)
- People stay up past midnight. A habit completed at 1:30 AM should often count for the previous day.
- **Implementation**: The backend logic intercepts the current time. If the local hour is between `00:00` and `03:00` (customizable per user), the backend offsets the `logged_date` by `-1 day`.

### 4. Handling Permanent Timezone Changes
- If a user permanently moves to a new timezone, they trigger an explicit "Update Timezone" action.
- When this happens, the backend calculates the offset difference. Future `logged_date` insertions use the new timezone. Historical `logged_date`s are **never modified**, ensuring past streaks remain perfectly intact.

### Summary
By relying on a Backend-Calculated Logical Date (`logged_date`) based on a locked User Timezone preference, we completely eliminate data shifting, duplicate logging, and streak-breaking associated with client-side device time discrepancies.
