const monitor = {
    name: "Test API",
    url: "https://example.com",
    method: "GET",
    expectedStatus: 200,
    timeout: 5000,
    interval: 60,
    isActive: true,
    failureCount: 0
};

const monitor2 = {
    name: "GitHub API",
    url: "https://api.github.com",
    method: "GET",
    expectedStatus: 200,
    timeout: 3000,
    interval: 120,
    isActive: false,
    failureCount: 2
};

async function checkAPI(api) {

    const start = performance.now();
    try {
        const response = await fetch(api.url, {
            method: api.method,
            signal: AbortSignal.timeout(api.timeout)
        });
        const end = performance.now();
        await response.body?.cancel();
        console.log(`API Name: ${api.name}`);
        console.log(`Expected Status: ${api.expectedStatus}`);
        console.log(`Actual Status: ${response.status}`);
        if (response.status === api.expectedStatus) {
            console.log("Health: UP");
        }
        else {
            console.log("Health: DOWN");
        }
        const duration = end - start;
        console.log(`Response time: ${duration.toFixed(2)} ms`);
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
        console.log(`API Name: ${api.name}`);
        console.log(`Health: DOWN`);
        console.log(`Error: ${errorMessage}`);
        console.log(`Error name: ${error.name}`);
        if (error.cause?.code){
            console.log(`Error Cause: ${error.cause.code}`);
        }
        console.log(`Response time: ${duration.toFixed(2)} ms`);
    }
}
checkAPI(monitor);