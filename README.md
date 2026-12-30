# PulseAPI

PulseAPI is an API monitoring and incident management platform built with Node.js. It continuously monitors configured HTTP endpoints, measures response times and detects service failures.

## Current Features

- HTTP health checks
- Configurable expected HTTP status codes
- Response time measurement
- Configurable request timeouts
- DNS and network error handling
- Concurrent monitoring of multiple HTTP endpoints
- Active and paused monitor support
- Structured health check results
- Independent monitoring intervals
- Automatic recurring health checks
- Non-overlapping checks within each monitor schedule
- Pending timer tracking and cleanup
- Graceful shutdown using SIGINT and SIGTERM
- One-time batch monitoring and summary statistics through runConcurrent()

## Tech Stack

- JavaScript
- Node.js
- Native Fetch API

## Getting Started

Requires Node.js 22 or later.

```bash
git clone https://github.com/ZOYAA06/pulse-api.git
cd pulse-api
node src/checker.js
```

## Monitor Configuration

Monitors are currently configured in src/checker.js.

```javascript
{
    name: "Test API",
    url: "https://example.com",
    method: "GET",
    expectedStatus: 200,
    timeout: 5000,
    interval: 60,
    isActive: true,
    failureCount: 0
}
```

| Property | Description |
|---|---|
| name | Monitor display name |
| url | HTTP endpoint to monitor |
| method | HTTP request method |
| expectedStatus | Expected HTTP response status |
| timeout | Request timeout in milliseconds |
| interval | Delay between completed and subsequent checks in seconds |
| isActive | Enables or disables monitoring |
| failureCount | Reserved for consecutive failure tracking |

## How Monitoring Works

1. Active monitors are selected.
2. Initial HTTP checks start concurrently.
3. Each monitor independently performs its health check.
4. The result is logged with a timestamp.
5. The next check is scheduled after the configured delay.
6. Monitoring continues until paused or shutdown is requested.

Recursive setTimeout scheduling prevents overlapping requests
within each monitoring schedule.

Response time is measured until HTTP response headers arrive.

## Sample Output

```text
3:01:05 pm {
  name: 'Test API',
  url: 'https://example.com',
  expectedStatus: 200,
  actualStatus: 200,
  isHealthy: true,
  responseTime: 106.27,
  error: null,
  errorName: null,
  errorCode: null
}
```

## Graceful Shutdown

Press Ctrl+C to stop monitoring.

PulseAPI cancels pending monitoring timers, prevents new checks
from being scheduled and allows ongoing checks to finish.

```text
Shutdown requested...
Pending timers: 2
Remaining timers: 0
```

## Current Limitations

- Monitor configurations are hardcoded.
- Monitoring results are not persisted.
- HTTP status validation does not verify application functionality.
- Monitoring concurrency is currently unrestricted.
- The sample invalid endpoint intentionally demonstrates DNS failure handling.

## Roadmap

- [x] HTTP health checker
- [x] Request timeout handling
- [x] Response time tracking
- [x] Multiple endpoint monitoring
- [x] Concurrent execution
- [x] Automated scheduling
- [x] Independent monitoring intervals
- [x] Graceful shutdown
- [ ] Consecutive failure tracking
- [ ] Incident detection and recovery
- [ ] REST API development
- [ ] PostgreSQL integration
- [ ] Monitoring history
- [ ] Uptime calculations
- [ ] Authentication and authorization
- [ ] Safe URL validation and network access controls
- [ ] Email notifications
- [ ] Monitoring dashboard
- [ ] Automated testing
- [ ] Deployment

## Project Status

Under active development.