function createReplyButton() {
    const button = document.createElement('div')
    button.className = 'T-I J-J5-Ji aoO v7 T-I-atl L3'
    button.innerHTML = 'Generate Reply'
    button.setAttribute('role', 'button')
    button.setAttribute('data-tooltip', 'Generate AI Reply')
    button.style.borderRadius='18px'
    button.style.marginRight='0.5rem'
    return button;
}

function getMailToolbar() {
    const selectors = ['.btC', '.gU.Up', '.aDh', '[role="presentation"]']
    for (const selector of selectors) {
        const toolbar = document.querySelector(selector);
        if (toolbar) {
            return toolbar;
        }
        return null;
    }
}

function getEmailContent() {
    const selectors = ['.a3s.aiL'];

    for (const selector of selectors) {
        const emailContent = document.querySelector(selector);
        if (emailContent) {
            return emailContent.innerText.trim();
        }
        return '';
    }
}

const injectBtn = () => {
    const doesBtnExists = document.querySelector(".ai-reply-btn");
    if (doesBtnExists) doesBtnExists.remove();

    const toolbar = getMailToolbar();
    if (!toolbar) {
        console.error("Toolbar not found");
        return;
    }

    const replyButton = createReplyButton();
    replyButton.classList.add("ai-reply-btn");
    replyButton.addEventListener('click', async () => {
        try {
            replyButton.innerHTML = "Generating...";
            replyButton.ariaDisabled = true

            const emailContent = getEmailContent();
            const response = await fetch('http://localhost:8080/api/email/generate', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    emailContent: emailContent,
                    tone: "professional"
                })

            })

            if (!response.ok) {
                throw new Error('Request Failed')
            }

            const generatedReply = await response.text();

            const replyTextBox = document.querySelector('[role="textbox"] [g_editable="true"]');

            if (replyTextBox) {
                replyTextBox.focus();
                document.execCommand('insertText', false, generatedReply);
            } else {
                console.error("TextBox not found")
            }
        } catch (error) {
            console.error(error)
            alert('Email generation failed. Please try again later')
        } finally {
            replyButton.innerText = 'Generate Reply'
            replyButton.ariaDisabled = false;
        }
    })

    const button = document.createElement('td')
    button.appendChild(replyButton);

    toolbar.insertBefore(button, toolbar.firstChild)

}
const observer = new MutationObserver((mutationList) => {
    for (const mutation of mutationList) {
        const addedNodes = Array.from(mutation.addedNodes);
        const hasElements = addedNodes.some(node =>
            node.nodeType === Node.ELEMENT_NODE &&
            (node.matches('.btC, [role="dialog"], .aDh') || node.querySelector('.btC, [role="dialog"], .aDh'))
        );

        if (hasElements) {
            console.log("window detected"),
                setTimeout(injectBtn, 500)
        }
    }
})

observer.observe(document.body, {
    childList: true,
    subtree: true
})