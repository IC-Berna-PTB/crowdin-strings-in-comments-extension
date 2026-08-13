import {getInit} from "./init/crowdin-init-call";
import {INVALID_LANGUAGE, INVALID_TARGET_LANGUAGE} from "../../module/default-language/default-language-helper";

export async function getCurrentLanguageId(): Promise<number> {
    const languagePair = window.location.pathname.split("/")[4];
    if (languagePair != lastLanguagePair) {
        return getInit(languagePair)
            .then(r => r.data)
            .then(r => r.init_editor)
            .then(r => r.target_language ?? r.out_of_scope_target_lang ?? INVALID_TARGET_LANGUAGE)
            .then(r => r.id)
            .then(r => {
                lastTargetLanguageId = parseInt(r);
                lastLanguagePair = languagePair;
                return;
            })
            .then(() => lastTargetLanguageId);
    } else {
        return lastTargetLanguageId;
    }
}

export function getSuggestionContainer(): string {
    let editorView = null;
    // @ts-ignore
    if (crowdin && crowdin.editor && crowdin.editor.mode) {
        // @ts-ignore
        editorView = crowdin.editor.mode ?? null;
    }
    switch (editorView) {
        case "proofread":
        case "multilingual":
            return "#right_panel";
        case "translate":
        case null:
        default:
            return "#editor-center-layout";
    }
}


let lastLanguagePair: string = "";
let lastTargetLanguageId: number = INVALID_LANGUAGE;
