import {requestSettings} from "../../common/extension-settings-client";

async function waitForUnlock(target_language_id: number, suggestion_id: number): Promise<void> {
    const object = [
        "approve",
        // @ts-ignore
        crowdin.editor.project.id,
        target_language_id,
        suggestion_id.toString(),
    ]
    return new Promise<void>((resolve) => {
        const interval = setInterval(() => {
            // @ts-ignore
            if (!crowdin.ajax.isLocked(object)) {
                clearInterval(interval);
                resolve();
            }
        }, 100)
    })
}

const interval = setInterval(() => {
    // @ts-ignore
    if (window.crowdin.editor.api.translations.approve && window.crowdin.suggestions) {
        clearInterval(interval);
        // @ts-ignore
        const translations = window.crowdin.editor.api.translations;
        const original = translations.approve;
        translations.approve = async function(translationId: number, suggestion_id: string, ignore: unknown, languageId: unknown) {
            const originalArguments = arguments;
            if (!!(await requestSettings()).highlanderApproval) {
                // @ts-ignore
                for (const otherSuggestion of window.crowdin.suggestions.get_suggestions(translationId)
                    .filter((sug: any) => sug.id !== Number(suggestion_id))) {
                    for (const val of otherSuggestion.validations) {
                        // @ts-ignore
                        translations.disapprove(translationId, otherSuggestion.id, {approverId: val.approved_by, languageId: languageId });
                        // @ts-ignore
                        await waitForUnlock(crowdin.editor.target_language.id, otherSuggestion.id);

                    }
                }
            }
            original.apply(translations, originalArguments);
        }
    }
}, 500)


// // @ts-ignore
// $(document).ajaxSend(async (_e: JQuery.TriggeredEvent, _xhr: JQuery.jqXHR, options: JQuery.AjaxSettings) => {
//         const url = new URL(options.url, window.location.origin);
//         if (url.pathname.startsWith("/backend/suggestions/approve") &&
//             url.searchParams.get("suggestion_action") === "approve" &&
//             !!(await requestSettings()).highlanderApproval
//         ){
//             const params = new URLSearchParams(options.data);
//             const translationId = Number(params.get("translation_id"));
//             // @ts-ignore
//             window.crowdin.suggestions.disapprove_multiple([translationId], true)
//         }
// })