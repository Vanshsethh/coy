# Coy Discover — API Documentation

Base URL: `/api/v1`

All responses use a consistent envelope:

```json
{
  "success": true,
  "data": {}
}
```

Errors:

```json
{
  "success": false,
  "error": {
    "code": "ERROR_CODE",
    "message": "Human readable message"
  }
}
```

---

## `GET /api/v1/health`

Checks server and PostgreSQL connectivity.

**Response `200`**
```json
{
  "success": true,
  "data": {
    "status": "healthy"
  }
}
```

---

## `GET /api/v1/discover/feed`

Returns profiles the current user has not yet swiped on. Never exposes incoming likes.

**Query Parameters**
- `limit` (optional, default `15`, max `50`)
- `cursor` (optional, profile ID for cursor pagination)

**Response `200`**
```json
{
  "success": true,
  "data": {
    "profiles": [
      {
        "id": "profile-01",
        "name": "Aanya Sharma",
        "age": 23,
        "photoUrl": "https://...",
        "bio": "...",
        "city": "Bengaluru",
        "college": "NID Ahmedabad",
        "interests": ["Specialty Coffee", "Typography"],
        "occupation": "Product Designer"
      }
    ],
    "pagination": {
      "nextCursor": "profile-15",
      "hasMore": true
    }
  }
}
```

---

## `POST /api/v1/discover/swipe`

Records a `LIKE` or `PASS` swipe idempotently and returns whether a mutual match occurred.

**Request Body**
```json
{
  "profileId": "profile-01",
  "direction": "LIKE"
}
```

**Response `200` (Mutual Match)**
```json
{
  "success": true,
  "data": {
    "swipe": {
      "profileId": "profile-01",
      "direction": "LIKE"
    },
    "matched": true,
    "match": {
      "id": "1",
      "profile": {
        "id": "profile-01",
        "name": "Aanya Sharma",
        "photoUrl": "https://..."
      }
    }
  }
}
```

**Response `200` (No Match / Pass)**
```json
{
  "success": true,
  "data": {
    "swipe": {
      "profileId": "profile-02",
      "direction": "LIKE"
    },
    "matched": false
  }
}
```

**Errors**
- `400 VALIDATION_ERROR`: Invalid `profileId` or `direction`
- `400 SELF_SWIPE_FORBIDDEN`: Cannot swipe on own profile
- `404 PROFILE_NOT_FOUND`: Target profile does not exist

---

## `GET /api/v1/discover/matches`

Returns all mutual matches for the current user, sorted newest first.

**Response `200`**
```json
{
  "success": true,
  "data": {
    "matches": [
      {
        "id": "1",
        "matchedAt": "2026-11-30T14:00:00.000Z",
        "profile": {
          "id": "profile-01",
          "name": "Aanya Sharma",
          "age": 23,
          "photoUrl": "https://...",
          "bio": "...",
          "city": "Bengaluru",
          "college": "NID Ahmedabad",
          "interests": ["Specialty Coffee"],
          "occupation": "Product Designer"
        }
      }
    ]
  }
}
```

---

## `GET /api/v1/discover/stats`

Returns only the current user's own activity (`remainingProfiles`, `swipedProfiles`, `mutualMatches`). Never includes incoming likes.

