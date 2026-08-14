# LMS Integration Documentation

## GCH-143: LMS API Endpoints Documentation
## GCH-144: LMS API Client Wrapper Documentation

### Overview
This document describes the LMS (Learning Management System) integration API endpoints and client wrapper for gCODE-Hub.

### Supported LMS Systems
- **Moodle** (v3.0+) - Open-source LMS
- **Canvas LMS** - Learning platform
- **Brightspace D2L** - Enterprise LMS
- **Custom REST/SOAP APIs** - Generic endpoint support

---

## API Endpoints

### Admin Endpoints (Requires Authentication + Admin Role)

#### 1. Health Check / Connection Test
**Endpoint:** `GET /api/v1/admin/lms/health`

**Description:** Test connection to LMS and verify authentication

**Response:**
```json
{
  "success": true,
  "message": "✅ LMS connected successfully (moodle). Found 24 course(s).",
  "timestamp": "2026-08-14T10:30:00Z"
}
```

---

#### 2. Get Sync Status
**Endpoint:** `GET /api/v1/admin/lms/sync/status`

**Description:** Get current LMS sync status and last synchronization info

**Response:**
```json
{
  "success": true,
  "data": {
    "lastSync": "2026-08-14T09:00:00Z",
    "status": "success",
    "message": "✅ Sync completed: 12 added, 8 updated",
    "duration": 45,
    "itemsProcessed": 20,
    "itemsSucceeded": 20,
    "itemsFailed": 0,
    "isSyncing": false
  }
}
```

---

#### 3. Trigger Manual Sync
**Endpoint:** `POST /api/v1/admin/lms/sync/trigger`

**Description:** Manually trigger LMS course synchronization

**Request:**
```bash
curl -X POST http://localhost:3002/api/v1/admin/lms/sync/trigger \
  -H "Authorization: Bearer YOUR_AUTH_TOKEN"
```

**Response:**
```json
{
  "success": true,
  "message": "✅ Sync completed: 5 added, 3 updated",
  "data": {
    "coursesAdded": 5,
    "coursesUpdated": 3,
    "errors": []
  }
}
```

---

#### 4. Get Sync Logs
**Endpoint:** `GET /api/v1/admin/lms/sync/logs?limit=50&offset=0&status=success`

**Description:** Retrieve sync operation logs with filtering

**Query Parameters:**
- `limit` (int, default: 50) - Number of logs to return
- `offset` (int, default: 0) - Pagination offset
- `status` (string, optional) - Filter by status: `success`, `error`, `in_progress`

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": "uuid-123",
      "startTime": "2026-08-14T09:00:00Z",
      "endTime": "2026-08-14T09:00:45Z",
      "status": "success",
      "message": "✅ Sync completed: 12 added, 8 updated",
      "itemsProcessed": 20,
      "itemsSucceeded": 20,
      "itemsFailed": 0,
      "duration": 45
    }
  ],
  "total": 156,
  "limit": 50,
  "offset": 0
}
```

---

#### 5. Get Sync Statistics
**Endpoint:** `GET /api/v1/admin/lms/sync/stats`

**Description:** Get aggregated sync statistics

**Response:**
```json
{
  "success": true,
  "data": {
    "totalSyncs": 156,
    "successfulSyncs": 150,
    "failedSyncs": 6,
    "successRate": "96.2%",
    "averageDuration": "42s",
    "lastSync": "2026-08-14T09:00:00Z"
  }
}
```

---

## LMS Client Wrapper

### Environment Variables
Configure these in `.env`:

```env
# LMS Configuration
LMS_API_URL=http://lms.example.com
LMS_SYSTEM=moodle  # moodle, canvas, d2l, custom
LMS_API_TOKEN=your-api-token-here
LMS_API_KEY=your-api-key
LMS_USERNAME=admin
LMS_PASSWORD=password
```

### Moodle Configuration Example
```env
LMS_API_URL=http://moodle.example.com
LMS_SYSTEM=moodle
LMS_API_TOKEN=abcd1234efgh5678ijkl
```

### Canvas Configuration Example
```env
LMS_API_URL=https://canvas.example.com
LMS_SYSTEM=canvas
LMS_API_TOKEN=Bearer token_goes_here
```

### D2L Configuration Example
```env
LMS_API_URL=https://d2l.example.com
LMS_SYSTEM=d2l
LMS_API_TOKEN=Bearer token_goes_here
```

---

## LMS API Endpoint Specifications

### Moodle REST API

#### Get All Courses
**Function:** `core_course_get_courses`
```
GET /webservice/rest/server.php?wsfunction=core_course_get_courses&moodlewsrestformat=json&wstoken=YOUR_TOKEN
```

**Response Structure:**
```json
[
  {
    "id": 123,
    "shortname": "intro101",
    "fullname": "Introduction to Programming",
    "visible": 1,
    "category": 1,
    "summary": "Learn programming basics",
    "startdate": 1695830400,
    "enddate": 1698508800
  }
]
```

#### Get Course Contents
**Function:** `core_course_get_contents`
```
GET /webservice/rest/server.php?wsfunction=core_course_get_contents&courseid=123&moodlewsrestformat=json&wstoken=YOUR_TOKEN
```

#### Get Users
**Function:** `core_user_get_users_by_field`
```
GET /webservice/rest/server.php?wsfunction=core_user_get_users_by_field&field=id&values[0]=1&moodlewsrestformat=json&wstoken=YOUR_TOKEN
```

---

### Canvas REST API

#### Get All Courses
```
GET /api/v1/courses
Authorization: Bearer YOUR_TOKEN
```

#### Get Course
```
GET /api/v1/courses/:id
Authorization: Bearer YOUR_TOKEN
```

#### Get User
```
GET /api/v1/users/:id
Authorization: Bearer YOUR_TOKEN
```

---

### D2L API

#### Get All Courses
```
GET /d2l/api/le/1.0/courses/
Authorization: Bearer YOUR_TOKEN
```

#### Get Course
```
GET /d2l/api/le/1.0/courses/:id
Authorization: Bearer YOUR_TOKEN
```

---

## Data Field Mapping (GCH-146)

### Course Data Mapping
| LMS Field | gCODE-Hub Field | Notes |
|-----------|-----------------|-------|
| id / externalId | lmsCourseid | Unique LMS identifier |
| fullname / name | title | Course title |
| summary / description | description | Course description |
| category.name / categoryName | category | Course category |
| level / difficulty | level | Beginner, Intermediate, Advanced |
| duration | duration | e.g., "6 weeks" |
| cost | price | Course price |
| currency | currency | Currency code (default: ETB) |
| visible | isPublished | Published status |
| startdate | startDate | Unix timestamp |
| enddate | endDate | Unix timestamp |
| sections / modules | modules | JSON string array |
| teacher.id / instructor.id | lmsTrainerId | Trainer/Instructor ID |

---

## Error Handling & Fallback (GCH-147)

### Retry Logic
- Automatic retry with exponential backoff
- Maximum 3 retries per failed request
- 1000ms initial delay, increasing by factor of 2

### Fallback Strategy
1. **LMS Unavailable**: Use cached/last synced data
2. **Partial Sync Failure**: Sync what's available, log errors
3. **Authentication Failure**: Alert admin, prevent sync
4. **Timeout**: Automatic retry, then fallback to cache

### Error Logging
All errors are logged to `sync_logs` table with:
- Timestamp
- Error message
- Item count processed/failed
- Sync duration

---

## Sync Process (GCH-145)

### Synchronization Flow
```
1. Check LMS connection
2. Fetch all courses from LMS
3. Map LMS fields to gCODE-Hub schema
4. For each course:
   - If exists (by lmsCourseid): UPDATE
   - If new: CREATE
5. Log results to sync_logs
6. Mark sync complete
```

### Scheduled Syncs
- Default: Every 6 hours
- Manual trigger available via admin panel
- All syncs are non-blocking (don't affect live site)

---

## Environment Setup

### 1. Moodle Setup
1. Go to Admin > Plugins > Web services > External services
2. Create new service with functions:
   - `core_course_get_courses`
   - `core_course_get_contents`
   - `core_user_get_users_by_field`
   - `core_webservice_get_site_info`
3. Enable service, create user token
4. Add token to `LMS_API_TOKEN` env var

### 2. Canvas Setup
1. Go to Account > Settings > Security
2. Create new API token
3. Add token to `LMS_API_TOKEN` env var (format: `Bearer token`)

### 3. D2L Setup
1. Go to Admin > API Tokens
2. Create new application
3. Obtain access token
4. Add token to `LMS_API_TOKEN` env var (format: `Bearer token`)

---

## Testing

### Test Connection
```bash
curl -H "Authorization: Bearer YOUR_TOKEN" \
  http://localhost:3002/api/v1/admin/lms/health
```

### Trigger Manual Sync
```bash
curl -X POST -H "Authorization: Bearer YOUR_TOKEN" \
  http://localhost:3002/api/v1/admin/lms/sync/trigger
```

### Check Logs
```bash
curl -H "Authorization: Bearer YOUR_TOKEN" \
  http://localhost:3002/api/v1/admin/lms/sync/logs?limit=10
```

---

## Troubleshooting

| Issue | Solution |
|-------|----------|
| 401 Unauthorized | Check `LMS_API_TOKEN` and API credentials |
| Connection timeout | Verify `LMS_API_URL`, check firewall/network |
| Partial sync failure | Check sync logs for specific error messages |
| Courses not updating | Verify LMS fields map correctly, check field names |
| Too many retries | Check LMS system status, restart if needed |

