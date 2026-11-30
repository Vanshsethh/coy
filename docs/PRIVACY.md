# Privacy Architecture

Coy's core promise is that **a user's unilateral like is never revealed unless interest is mutual**.

## Enforced Guarantees

1. **Feed Query Isolation (`GET /api/v1/discover/feed`)**
   - Only queries `profiles` excluding `currentUserId` and profiles already present in `swipes` for `swiper_id = currentUserId`.
   - Never joins or projects incoming likes (`target_profile_id = currentUserId`).
   - No fields such as `hasLikedCurrentUser`, `incomingLike`, or `likedYou` exist in any response DTO.

2. **Swipe Evaluation (`POST /api/v1/discover/swipe`)**
   - A `PASS` swipe immediately records the pass and returns `{ matched: false }` without checking incoming likes.
   - A `LIKE` swipe checks for a reciprocal `LIKE` inside a PostgreSQL transaction and only reveals the connection if both users liked each other.

3. **Matches & Stats (`GET /api/v1/discover/matches`, `GET /api/v1/discover/stats`)**
   - `matches` only queries the `matches` table, which exclusively stores mutual matches with normalized `(user_one_id, user_two_id)` pairs.
   - `stats` only counts remaining profiles, the user's own outgoing swipes, and mutual matches.

