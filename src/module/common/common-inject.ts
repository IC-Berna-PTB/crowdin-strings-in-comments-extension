import {ExtensionMessage, ExtensionMessageId} from "../../common/extension-message";
import {CrowdinInitResponse} from "../../apis/crowdin/init/crowdin-init-response";
import {listenToExtensionMessage, postExtensionMessage} from "../../util/util";
import {getCurrentLanguageId} from "../../apis/crowdin/crowdin-aux-functions";

let init: CrowdinInitResponse | undefined = undefined;

let currentLanguage = -1;
let currentEditorView: string | null;
$(document).ajaxSuccess((e:  JQuery.TriggeredEvent, xhr: JQuery.jqXHR, options: JQuery.AjaxSettings, data: JQuery.PlainObject) => {
    if (options.url?.startsWith("/backend/editor/init")){
        const response = data as CrowdinInitResponse;
        init = response;
        window.postMessage({
            identifier: ExtensionMessageId.CROWDIN_INIT,
            message: response
        } as ExtensionMessage<CrowdinInitResponse>);
    }
});

// @ts-ignore
window.navigation.addEventListener("navigate", () => {
    checkLanguageChange();
    checkViewChange();
})

export function checkLanguageChange() {
    getCurrentLanguageId()
        .then(newLanguageId => {
            if (newLanguageId !== currentLanguage) {
                if (currentLanguage !== -1) {
                    postExtensionMessage<number>(ExtensionMessageId.EDITOR_LANGUAGE_CHANGED, newLanguageId);
                }
                currentLanguage = newLanguageId;
            }
        })
}

export function checkViewChange() {
    const searchParams = new URLSearchParams(window.location.search);
    const newEditorView = searchParams.get("view");
    if (newEditorView !== currentEditorView) {
        currentEditorView = newEditorView;
        postExtensionMessage<null>(ExtensionMessageId.EDITOR_VIEW_CHANGED, null);
    }
}


listenToExtensionMessage<string>(ExtensionMessageId.NOTIFICATION_NOTICE, m => {
    // @ts-ignore
    $.jGrowl(m, {theme: "jGrowl-notice"});
});

listenToExtensionMessage<string>(ExtensionMessageId.NOTIFICATION_SUCCESS, m => {
    // @ts-ignore
    $.jGrowl(m, {theme: "jGrowl-success"});
})

listenToExtensionMessage<string>(ExtensionMessageId.NOTIFICATION_ERROR, m => {
    // @ts-ignore
    $.jGrowl(m, {theme: "jGrowl-error"});
})

listenToExtensionMessage<string>(ExtensionMessageId.SET_SUGGESTION_TEXT, s => {
    // @ts-ignore
    window.crowdin.translation.setValue(s);
    document.querySelector("#translation")?.dispatchEvent(new Event('input'));
})

