import {
    listenToExtensionMessage,
    observeElementEvenIfNotReady,
    postExtensionMessage
} from "../../util/util";
import {ExtensionMessageId} from "../../common/extension-message";
import {formatStringUrlToSlack} from "../../util/format-string-url-to-slack";
import {getSuggestionContainer} from "../../apis/crowdin/crowdin-aux-functions";

listenToExtensionMessage<void>(ExtensionMessageId.COPY_URL_TO_CLIPBOARD, () => {
    //@ts-ignore
    if (window.crowdin && window.crowdin.helpers && window.crowdin.helpers.translation) {
        //@ts-ignore
        void navigator.clipboard.writeText(window.crowdin.helpers.translation.getStringUrl(null, true));
    }
});

listenToExtensionMessage<void>(ExtensionMessageId.COPY_SLACK_FORMATTED_URL_TO_CLIPBOARD, () => {
    //@ts-ignore
    if (window.crowdin && window.crowdin.helpers && window.crowdin.helpers.translation) {
        //@ts-ignore
        void navigator.clipboard.write(formatStringUrlToSlack(window.crowdin.helpers.translation.getStringUrl(null, true)));
    }

})


const CLASS_NAME = "csic-prevent-key-copy-applied";

function preventCopyTooltip() {
    let tooltipContent: HTMLDivElement = document.querySelector("div.TooltipContent");
    if (tooltipContent) {
        let shortcutInfo: HTMLDivElement = tooltipContent.querySelector("div.shortcut-info");
        if (shortcutInfo && shortcutInfo.innerText.trim() === "Click to copy") {
            tooltipContent.hidden = true;
        }
    }
}

function hookTextContainer() {
    observeElementEvenIfNotReady(getSuggestionContainer(), (element, disconnect) => {
        const e = element.querySelector(".string-key-container--text");
        if (e === null || !(e instanceof HTMLElement) || e.classList.contains(CLASS_NAME)) {
            return;
        }
        disconnect();
        e.classList.add(CLASS_NAME);
        e.style.marginTop = "auto";
        e.style.marginBottom = "auto";

        const keyIcon: HTMLElement = document.querySelector(".string-key-container--icon");
        keyIcon.style.marginTop = "auto";
        keyIcon.style.marginBottom = "auto";
        keyIcon.style.marginLeft = "4px";
        keyIcon.style.marginRight = "4px";

        const copyLinkButton = document.createElement("button");
        copyLinkButton.classList.add(..."btn btn-icon".split(" "));

        const copyLinkButtonIcon = document.createElement("i");
        copyLinkButtonIcon.title = "Click to copy link to string";
        copyLinkButtonIcon.classList.add("static-icon-csic-copy-link");

        copyLinkButton.appendChild(copyLinkButtonIcon);
        copyLinkButton.addEventListener("click", () => postExtensionMessage(ExtensionMessageId.COPY_URL_TO_CLIPBOARD, null));

        e.after(copyLinkButton);

        if (e.style.cursor === "pointer") {
            e.style.cursor = "text";
            e.addEventListener("click", e => e.stopPropagation());
            e.addEventListener("mouseenter", preventCopyTooltip);
            e.addEventListener("focus", e => e.stopPropagation());
            e.addEventListener("mousemove", preventCopyTooltip);

            const copyKey = document.createElement("button");
            copyKey.classList.add(..."btn btn-icon".split(" "));

            const copyKeyButtonIcon = document.createElement("i");
            copyKeyButtonIcon.title = "Click to copy key to clipboard";
            copyKeyButtonIcon.classList.add("static-icon-csic-copy");

            copyKey.appendChild(copyKeyButtonIcon);
            copyKey.addEventListener("click", () => navigator.clipboard.writeText(e.textContent));

            const copyLinkSlackButton = document.createElement("button");
            copyLinkSlackButton.classList.add(..."btn btn-icon".split(" "));

            const copyLinkSlackButtonIcon = document.createElement("i");
            copyLinkSlackButtonIcon.title = "Click to copy Slack-formatted URL";
            copyLinkSlackButtonIcon.classList.add("static-icon-csic-copy-link-slack");

            copyLinkSlackButton.appendChild(copyLinkSlackButtonIcon);
            copyLinkSlackButton.addEventListener("click", () => postExtensionMessage(ExtensionMessageId.COPY_SLACK_FORMATTED_URL_TO_CLIPBOARD, null));

            e.after(copyKey, copyLinkSlackButton);
        }
        hookTextContainer();
    }, true)
}

listenToExtensionMessage<void>(ExtensionMessageId.EDITOR_VIEW_CHANGED, hookTextContainer);
