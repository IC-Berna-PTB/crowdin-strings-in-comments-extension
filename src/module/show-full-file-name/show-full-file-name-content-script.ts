import {observeElementEvenIfNotReady} from "../../util/util";

function hook() {
    observeElementEvenIfNotReady("#translation_text_container", (element: HTMLElement, disconnect) => {
        const e = element.querySelector("#source_context_wrapper");
        if (e === null || !(e instanceof HTMLElement)) {
            return;
        }
        let actualElement: HTMLAnchorElement | null = element.querySelector(".current-file-name > a")
        if (actualElement && actualElement.dataset.csicOldHref != actualElement.href) {
            disconnect();
            actualElement.text = actualElement.title.replace("Translate file: ", "");
            actualElement.dataset.csicOldHref = actualElement.href;
            hook();
        }
    }, true);
}

hook();
