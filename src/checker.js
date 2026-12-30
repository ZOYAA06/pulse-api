import { processCheckResult } from "./incidentManager.js";

const monitors = [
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
    },
    {
        name: "GitHub API",
        url: "https://api.github.com",
        method: "GET",
        expectedStatus: 200,
        timeout: 3000,
        interval: 120,
        isActive: false,
        failureCount: 0,
        recoveryCount: 0,
        activeIncident: null
    },
    {
        name: "Invalid Test API",
        url: "https://pulseapi-test.invalid",
        method: "GET",
        expectedStatus: 200,
        timeout: 5000,
        interval: 60,
        isActive: true,
        failureCount: 0,
        recoveryCount: 0,
        activeIncident: null
    }];

let isShuttingDown = false;
const pendingTimers = new Set();

async function checkAPI(api) {

    const start = performance.now();
    try {
        const response = await fetch(api.url, {
            method: api.method,
            signal: AbortSignal.timeout(api.timeout)
        });
        const end = performance.now();
        await response.body?.cancel();
        const isHealthy = response.status === api.expectedStatus;
        const duration = end - start;

        return {
            name: api.name,
            url: api.url,
            expectedStatus: api.expectedStatus,
            actualStatus: response.status,
            isHealthy,
            responseTime: duration,
            error: isHealthy ? null : "Unexpected status code",
            errorName: null,
            errorCode: null

        };
    } catch (error) {

        const end = performance.now();
        const duration = end - start;

        let errorMessage;

        if (error.name === "TimeoutError") {
            errorMessage = "Request timed out";
        } else if (error.cause?.code === "ENOTFOUND") {
            errorMessage = "DNS resolution failed";
        } else {
            errorMessage = error.message;
        }

        return {
            name: api.name,
            url: api.url,
            expectedStatus: api.expectedStatus,
            actualStatus: null,
            isHealthy: false,
            responseTime: duration,
            error: errorMessage,
            errorName: error.name,
            errorCode: error.cause?.code ?? null
        };
    }
}

async function runConcurrent() {
    const start = performance.now();
    const activeMonitors = monitors.filter(api => api.isActive);
    const promises = activeMonitors.map(api => checkAPI(api));
    const results = await Promise.all(promises);
    const end = performance.now();
    const duration = end - start;
    const validResponses = results.filter(
        result => result.actualStatus !== null
    );
    const responseTimes = validResponses.map(
        result => result.responseTime
    );
    const totalResponseTime = responseTimes.reduce(
        (sum, number) => sum + number, 0
    );
    const average = responseTimes.length > 0 ? totalResponseTime / responseTimes.length : null;
    const healthyAPIs = results.filter(result => result.isHealthy);
    console.log(`Total monitors: ${monitors.length}`);
    console.log(`Active monitors: ${activeMonitors.length}`);
    console.log(`Paused monitors: ${monitors.length - activeMonitors.length}`);
    console.log(`Total checks performed: ${results.length}`);
    console.log(`Healthy APIs: ${healthyAPIs.length}`);
    console.log(`Unhealthy APIs: ${results.length - healthyAPIs.length}`);
    const formattedAverage = average !== null ? `${average.toFixed(2)} ms`
        : "N/A";
    console.log(`Average response time: ${formattedAverage} `);
    console.log(`Total execution time: ${duration.toFixed(2)} ms`);
    return results;
}

async function scheduleMonitor(api) {
    if (!api.isActive || isShuttingDown) {
        return;
    }

    const result = await checkAPI(api);

    processCheckResult(api, result);

    console.log(`${api.name} consecutive failures: ${api.failureCount}`);

    console.log(new Date().toLocaleTimeString(), result);
    if (api.isActive && !isShuttingDown) {
        const timer = setTimeout(() => {
            pendingTimers.delete(timer);
            scheduleMonitor(api).catch(error => {
                console.error(`Schedule error for ${api.name}:`, error);
            });
        }, api.interval * 1000);
        pendingTimers.add(timer);
    }
}

function shutdown() {

    if (isShuttingDown) {
        return;
    }
    isShuttingDown = true;
    console.log("Shutdown requested...");
    console.log(`Pending timers: ${pendingTimers.size}`);
    for (const timer of pendingTimers) {
        clearTimeout(timer);
    }

    pendingTimers.clear();
    console.log(`Remaining timers: ${pendingTimers.size}`);
}

async function main() {

    const activeMonitors = monitors.filter(api => api.isActive);

    const promises = activeMonitors.map(api => scheduleMonitor(api));
    await Promise.all(promises);
}

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);

main().catch(error => {
    console.error(`Failed to start monitoring:`, error);
    shutdown();
    process.exitCode = 1;
});
