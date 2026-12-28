# Gusharmony
Gus harmony matchmaking

## Live bidding

Bids on the Live Auctions page are shared by everyone and are play money only.

- `bidding.js` is the page side. `supabase/schema.sql` is the database side, where every rule is enforced.
- Rounds close Sunday at 8 PM Pacific and the next one opens right away.
- To change an opening bid, change it in `data.js` and in the `gavel.lots` table in Supabase.
- `boss.html` is the back office for removing a paddle or clearing the round. It needs the passcode.
