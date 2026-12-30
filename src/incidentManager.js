const FAILURE_THRESHOLD = 3;
const RECOVERY_THRESHOLD = 2;
const incidentHistory = [];

function updateFailureCount(api, result) {

    if (result.isHealthy) {
        api.failureCount = 0;
    } else {
        api.failureCount++;
    }
}

function resolveIncident(api) {
    const incident = api.activeIncident;
    incident.resolvedAt = new Date().toISOString();
    const startedAtMs = new Date(incident.startedAt).getTime();
    const resolvedAtMs = new Date(incident.resolvedAt).getTime();
    incident.durationMs = resolvedAtMs - startedAtMs;
    incidentHistory.push(incident);
    console.log(`${api.name} incident resolved at ${incident.resolvedAt} . Duration: ${(incident.durationMs / 1000).toFixed(2)} seconds`);
    api.activeIncident = null;
    api.recoveryCount = 0;
}

function handleIncident(api, result) {
    if (api.failureCount >= FAILURE_THRESHOLD && api.activeIncident === null) {
        api.activeIncident = {
            monitorName: api.name,
            startedAt: new Date().toISOString(),
            resolvedAt: null,
            durationMs: null,
            reason: result.error
        };
        console.log(`Incident opened for Monitor: ${api.name}, reason: ${api.activeIncident.reason} ${api.activeIncident.startedAt} .`);
    }
    if (api.activeIncident !== null) {
        if (result.isHealthy) {
            api.recoveryCount++;
            if (api.recoveryCount >= RECOVERY_THRESHOLD) {
                resolveIncident(api);
            }
        }
        else {
            api.recoveryCount = 0;
        }
    }
}

export function processCheckResult(api, result) {
    updateFailureCount(api, result);
    handleIncident(api, result);
}

export function getIncidentHistory() {
    return incidentHistory.map(incident => ({ ...incident }));
}