import test from "node:test";
import assert from "node:assert/strict";

import {
    processCheckResult,
    getIncidentHistory
} from "../src/incidentManager.js";

function createTestMonitor() {
    return {
        name: "Simulated API",
        failureCount: 0,
        recoveryCount: 0,
        activeIncident: null
    };
}

function simulateFailures(monitor, count) {
    for (let i = 0; i < count; i++) {
        processCheckResult(monitor, failedResult);
    }
}

const failedResult = {
    isHealthy: false,
    error: "DNS resolution failed"
};

const healthyResult = {
    isHealthy: true,
    error: null
};

test("A failed check increments failure count", () => {
    // Arrange
    const monitor = createTestMonitor();

    // Act
    processCheckResult(monitor, failedResult);

    // Assert
    assert.equal(monitor.failureCount, 1);
    assert.equal(monitor.activeIncident, null);
});

test("Successful check resets failure count", () => {
    //Arrange
    const monitor = createTestMonitor();
    //Act
    simulateFailures(monitor, 2);
    processCheckResult(monitor, healthyResult);
    //Assert
    assert.equal(monitor.failureCount, 0);
    assert.equal(monitor.activeIncident, null);
});

test("Three consecutive failures open an incident", () => {
    //Arrange
    const monitor = createTestMonitor();
    //Act
    simulateFailures(monitor, 3);

    //Assert
    assert.equal(monitor.failureCount, 3);
    assert.notEqual(monitor.activeIncident, null);
    assert.equal(monitor.activeIncident.reason, "DNS resolution failed");
    assert.equal(monitor.activeIncident.resolvedAt, null);
});

test("Additional failures do not create duplicate incidents", () => {
    const monitor = createTestMonitor();
    simulateFailures(monitor, 3);
    const originalIncident = monitor.activeIncident;
    assert.notEqual(originalIncident, null);
    simulateFailures(monitor, 2);
    assert.equal(monitor.failureCount, 5);
    assert.equal(monitor.activeIncident, originalIncident);
});

test("One successful check does not resolve an incident", () => {
    const monitor = createTestMonitor();
    simulateFailures(monitor, 3);
    processCheckResult(monitor, healthyResult);
    assert.equal(monitor.failureCount, 0);
    assert.equal(monitor.recoveryCount, 1);
    assert.notEqual(monitor.activeIncident, null);
});

test("Failure interrupts recovery", () => {
    const monitor = createTestMonitor();
    simulateFailures(monitor, 3);
    const originalIncident = monitor.activeIncident;
    assert.notEqual(originalIncident, null);
    processCheckResult(monitor, healthyResult);
    processCheckResult(monitor, failedResult);
    assert.equal(monitor.failureCount, 1);
    assert.equal(monitor.recoveryCount, 0);
    assert.equal(monitor.activeIncident, originalIncident);
});

test("Two consecutive successes resolve an incident", () => {
    const monitor = createTestMonitor();
    simulateFailures(monitor, 3);
    assert.notEqual(monitor.activeIncident, null);
    processCheckResult(monitor, healthyResult);
    processCheckResult(monitor, healthyResult);
    assert.equal(monitor.failureCount, 0);
    assert.equal(monitor.recoveryCount, 0);
    assert.equal(monitor.activeIncident, null);
});

test("Resolved incident is stored in history", () => {
    const monitor = createTestMonitor();
    const initialLength = getIncidentHistory().length;
    simulateFailures(monitor, 3);
    processCheckResult(monitor, healthyResult);
    processCheckResult(monitor, healthyResult);
    const history = getIncidentHistory();
    const latestIncident = history[history.length - 1];
    assert.equal(history.length, initialLength + 1);
    assert.equal(latestIncident.monitorName, "Simulated API");
    assert.equal(latestIncident.reason, "DNS resolution failed");
    assert.notEqual(latestIncident.resolvedAt, null);
});

test("Incident duration is calculated correctly", () => {
    const monitor = createTestMonitor();
    const initialLength = getIncidentHistory().length;

    simulateFailures(monitor, 3);

    processCheckResult(monitor, healthyResult);
    processCheckResult(monitor, healthyResult);

    const history = getIncidentHistory();

    assert.equal(history.length, initialLength + 1);

    const latestIncident = history[history.length - 1];

    const startedAtMs = new Date(latestIncident.startedAt).getTime();
    const resolvedAtMs = new Date(latestIncident.resolvedAt).getTime();

    assert.equal(typeof latestIncident.durationMs, "number");
    assert.ok(latestIncident.durationMs >= 0);
    assert.equal(latestIncident.durationMs, resolvedAtMs - startedAtMs);
});

test("Independent monitor state", () => {
    const monitorA = createTestMonitor();
    const monitorB = createTestMonitor();
    simulateFailures(monitorA, 3);
    processCheckResult(monitorB, failedResult);
    assert.equal(monitorA.failureCount, 3);
    assert.equal(monitorB.failureCount, 1);
    assert.notEqual(monitorA.activeIncident, null);
    assert.equal(monitorB.activeIncident, null);
});

test("New incident after recovery", () => {
    const monitor = createTestMonitor();
    simulateFailures(monitor, 3);
    const firstIncident = monitor.activeIncident;

    assert.notEqual(firstIncident, null);

    processCheckResult(monitor, healthyResult);
    processCheckResult(monitor, healthyResult);

    assert.equal(monitor.activeIncident, null);

    simulateFailures(monitor, 3);
    assert.notEqual(monitor.activeIncident, null);
    assert.notEqual(monitor.activeIncident, firstIncident);
    assert.equal(monitor.failureCount, 3);
});