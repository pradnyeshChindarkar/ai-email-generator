
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request.action !== "GENERATE_EMAIL_REPLY") {
        return;
    }

    fetch("http://localhost:8080/api/email/generate", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(request.data)
    })
    .then(async (response) => {
        const responseBody = await response.text();

        console.log("Backend HTTP Status:", response.status);
        console.log("Backend Response:", responseBody);

        if (!response.ok) {
            throw new Error(
                `HTTP ${response.status}: ${responseBody}`
            );
        }

        // Parse JSON only after confirming the response is successful
        return responseBody;
    })
    .then(data => {
        sendResponse({
            success: true,
            data: data
        });
    })
    .catch(error => {
        console.error("Background API Error:", error);

        sendResponse({
            success: false,
            error: error.message
        });
    });

    return true;
});
