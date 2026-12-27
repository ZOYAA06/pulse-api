# PulseAPI

An API monitoring and incident management platform built with Node.js.

## Current Features

- HTTP health checks
- Configurable expected status codes
- Response time measurement
- Configurable request timeouts
- DNS and network error handling

## Tech Stack

- JavaScript
- Node.js

## Getting Started

Requires Node.js 22 or later.

```bash
git clone https://github.com/ZOYAA06/pulse-api.git
cd pulse-api
node src/checker.js
```

## Sample Output

```text
API Name: Test API
Expected Status: 200
Actual Status: 200
Health: UP
Response time: 201.34 ms
```

## Roadmap

- [x] HTTP health checker
- [x] Request timeout handling
- [x] Response time tracking
- [ ] Multiple endpoint monitoring
- [ ] Automated scheduling
- [ ] Database integration
- [ ] Incident detection
- [ ] Email notifications
- [ ] Monitoring dashboard

## Project Status

Under active development.