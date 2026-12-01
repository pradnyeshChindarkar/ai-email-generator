function getMailToolbar2() {
    const toolbar = document.querySelector('div.bAK');
    if (toolbar) {
        return toolbar;
    }
    return null;
}

function getEmailContent() {
    const email = document.querySelectorAll(".a3s.aiL");
    const emailContent = email[email.length-1];
    if (emailContent) {
        return emailContent.innerText.trim();
    }
    return '';
}

const createReplyDialog = () => {
    const dialog = document.createElement('dialog');
    dialog.classList.add('ai-reply-dialog');

    dialog.innerHTML = `
        <div class="dialog-header">
            <h2>AI Email Assistant</h2>
            <button class="close-dialog">&times;</button>
        </div>

        <div class="dialog-body">
            <label for="reply-tone">Select Reply Tone</label>
            <select id="reply-tone">
                <option value="professional">Professional</option>
                <option value="friendly">Friendly</option>
                <option value="formal">Formal</option>
                <option value="casual">Casual</option>
            </select>

            <label for="reply-instructions">Additional Instructions</label>
            <textarea
                id="reply-instructions"
                placeholder="E.g. Keep the reply short and polite..."
            ></textarea>
        </div>

        <div class="dialog-footer">
            <button class="cancel-btn">Cancel</button>
            <button class="generate-btn">Generate Reply</button>
        </div>
    `;

    return dialog;
};

const injectDialogStyles = () => {
    const style = document.createElement('style');

    style.textContent = `
        .ai-reply-dialog {
            width: 400px;
            border: none;
            border-radius: 12px;
            padding: 24px;
            box-shadow: 0 10px 40px rgba(0,0,0,0.2);
            font-family: Arial, sans-serif;
        }

        .ai-reply-dialog::backdrop {
            background: rgba(0,0,0,0.45);
        }

        .dialog-header {
            display: flex;
            justify-content: space-between;
            align-items: center;
        }

        .dialog-header h2 {
            font-size: 20px;
            margin: 0;
        }

        .close-dialog {
            border: none;
            background: none;
            font-size: 25px;
            cursor: pointer;
        }

        .dialog-body {
            display: flex;
            flex-direction: column;
            gap: 10px;
            margin-top: 20px;
        }

        .dialog-body select,
        .dialog-body textarea {
            padding: 10px;
            border: 1px solid #ccc;
            border-radius: 6px;
            font-size: 14px;
        }

        .dialog-body textarea {
            min-height: 90px;
            resize: vertical;
        }

        

        .dialog-footer {
            display: flex;
            justify-content: flex-end;
            gap: 10px;
            margin-top: 20px;
        }

        .dialog-footer button {
            padding: 10px 16px;
            cursor: pointer;
            border: none;
        }

        .cancel-btn {
        background: #FFF;
        }

        .generate-btn {
            background: #0b57d0;
            color: white;
            border-radius: 18px;
        }
    `;

    document.head.appendChild(style);
};

const createReplyButton2 = () => {
    const button2 = document.createElement('div')
    button2.classList = 'wG J-Z-I'
    button2.setAttribute('role', 'button')
    button2.setAttribute('tabindex', '0');
    button2.setAttribute('data-tooltip', 'Generate Reply')
    button2.innerText = 'AI'
    return button2
}

const injectBtn = () => {
    const doesBtn2Exists = document.querySelector("div.ai-reply-btn2");

    if (doesBtn2Exists) doesBtn2Exists.remove();

    const toolbar2 = getMailToolbar2();
    if (!toolbar2) {
        console.error("Toolbar2 not found");
        return;
    }

    const replyButton2 = createReplyButton2();
    replyButton2.classList.add("ai-reply-btn2");

    toolbar2.insertBefore(replyButton2, toolbar2.firstChild)

    const replyDialog = createReplyDialog();
    document.body.appendChild(replyDialog);

    replyButton2.addEventListener('click', () => {
        injectDialogStyles();
        replyDialog.showModal()
    })

    replyDialog.querySelector('.close-dialog')
        .addEventListener('click', () => {
            replyDialog.close();
        });

    replyDialog.querySelector('.cancel-btn')
        .addEventListener('click', () => {
            replyDialog.close();
        });

    const generateBtn = replyDialog.querySelector('.generate-btn');

    generateBtn.addEventListener('click', async () => {

        try {
            generateBtn.textContent = "Generating...";
            generateBtn.ariaDisabled = true;

            const tone = replyDialog.querySelector('#reply-tone').value;

            const instructions = replyDialog
                .querySelector('#reply-instructions').value;

            const emailContent = getEmailContent();

            if (!emailContent) {
                throw new Error("Email content not found");
            }

            const emailData = {
                emailContent,
                tone,
                instructions
            };

            const response = await chrome.runtime.sendMessage({
                action: "GENERATE_EMAIL_REPLY",
                data: emailData
            });

            if (!response || response.data === '') {
                throw new Error("No response received from background service");
            }

            if (!response.success) {
                throw new Error(response.error || "Email generation failed");
            }

            console.log("Generated Reply:", response);

            const generatedReply = response.data;

            const replyTextBox = document.querySelector(
                '[role="textbox"][contenteditable="true"]'
            );

            if (!replyTextBox) {
                throw new Error("Gmail reply textbox not found");
            }

            replyTextBox.focus();

            document.execCommand(
                'insertText',
                false,
                generatedReply
            );

            replyDialog.close();

        } catch (error) {

            console.error("Email generation error:", error);

            alert(error.message || "Email generation failed");

        } finally {

            generateBtn.ariaDisabled = false;
            generateBtn.textContent = "Generate Reply";
        }
    });
}

const observer = new MutationObserver((mutationList) => {
    for (const mutation of mutationList) {
        const addedNodes = Array.from(mutation.addedNodes);
        const hasElements = addedNodes.some(node =>
            node.nodeType === Node.ELEMENT_NODE &&
            (node.matches('.btC, .aDh') || node.querySelector('.btC, .aDh'))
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
}
)