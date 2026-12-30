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
- Internal `runConcurrent()` function for one-time batch checks and summary statistics
- Consecutive failure tracking for individual monitors
- Threshold-based incident detection
- Duplicate incident prevention
- Recovery confirmation using consecutive successful checks
- Incident duration calculation
- In-memory resolved incident history
- Automated incident lifecycle testing

## Tech Stack

- JavaScript (ES Modules)
- Node.js
- Native Fetch API
- Node.js Test Runner
- Node.js Strict Assertions

## Getting Started

Requires Node.js 22 or later.

```bash
git clone https://github.com/ZOYAA06/pulse-api.git
cd pulse-api
npm start
```

## Running Tests

Run the automated test suite using:

```bash
npm test
```

The test suite covers failure tracking, incident creation,
duplicate prevention, recovery confirmation, incident resolution,
duration calculation and independent monitor state.


## Monitor Configuration

Monitors are currently configured in `src/checker.js`.

```javascript
{
    name: "Test API",
    url: "https://example.com",
    method: "GET",
    expectedStatus: 200,
    timeout: 5000,
    interval: 60,
    isActive: true,
    failureCount: 0,
    recoveryCount: 0,
    activeIncident: null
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
| failureCount | Number of consecutive failed checks |
| recoveryCount | Number of consecutive successful checks during an incident |
| activeIncident | Currently open incident or null |

## How Monitoring Works

1. Active monitors are selected.
2. Initial HTTP checks start concurrently.
3. Each monitor independently performs its health check.
4. The result is logged with a timestamp.
5. The next check is scheduled after the configured delay.
6. Monitoring continues until paused or shutdown is requested.

Recursive `setTimeout()` scheduling prevents overlapping requests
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

## Incident Management

PulseAPI uses configurable code-level thresholds to detect
service outages and confirm recovery.

| Configuration | Default |
|---|---:|
| Consecutive failures required to open an incident | 3 |
| Consecutive successes required to resolve an incident | 2 |

### Incident Lifecycle

1. Each unsuccessful check increments the monitor's failure count.
2. A successful check resets the failure count.
3. Three consecutive failures open an incident.
4. Additional failures do not create duplicate incidents.
5. Successful checks during an incident increment the recovery count.
6. An interrupted recovery resets the recovery count.
7. Two consecutive successful checks resolve the incident.
8. The resolved incident is stored in memory with its duration.

Incident timestamps are recorded in UTC using ISO 8601 format.
Duration is measured in milliseconds from incident confirmation
to confirmed recovery.

## Project Structure

- `src/checker.js` — HTTP checks, scheduling and graceful shutdown
- `src/incidentManager.js` — Failure tracking and incident management
- `tests/incidentManager.test.js` — Automated incident lifecycle tests

## Graceful Shutdown

Press `Ctrl+C` to stop monitoring.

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
- Incident history and failure counters are stored in memory
  and reset when the application restarts.
- Incident duration measures the confirmed incident window
  and may differ from actual service downtime.
- Alert notifications have not yet been implemented.

## Roadmap

- [x] HTTP health checker
- [x] Request timeout handling
- [x] Response time tracking
- [x] Multiple endpoint monitoring
- [x] Concurrent execution
- [x] Automated scheduling
- [x] Independent monitoring intervals
- [x] Graceful shutdown
- [x] Consecutive failure tracking
- [x] Incident detection and recovery
- [x] Incident duration calculation
- [x] In-memory incident history
- [x] Incident management unit tests
- [ ] REST API development
- [ ] PostgreSQL integration
- [ ] Monitoring history
- [ ] Uptime calculations
- [ ] Authentication and authorization
- [ ] Safe URL validation and network access controls
- [ ] Email notifications
- [ ] Monitoring dashboard
- [ ] HTTP checker and scheduler tests
- [ ] REST API integration tests
- [ ] Deployment

## Project Status

Under active development.