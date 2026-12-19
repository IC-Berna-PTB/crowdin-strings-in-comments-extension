import {injectExtensionScript, listenToExtensionMessage, observeElementEvenIfNotReady} from "../../util/util";
import {ExtensionMessageId} from "../../common/extension-message";
import {BooleanishNumber} from "../../common/extension-settings";
import {requestSettings} from "../../common/extension-settings-client";

observeElementEvenIfNotReady("#translation_text_container", (el: HTMLElement) => {
    requestSettings().then(s => applyConfig(el, s.glossaryClick));
    listenToExtensionMessage<BooleanishNumber>(ExtensionMessageId.SETTINGS_GLOSSARY_CLICK_CHANGED, m => {
        applyConfig(el, m);
    })
}, true);

let className = "term_item";


function applyConfig(element: HTMLElement, value: BooleanishNumber) {
    element.querySelectorAll("span[data-source-term-id][data-term-uid]")
        .forEach(e => value ? e.classList.add(className) : e.classList.remove(className))
}