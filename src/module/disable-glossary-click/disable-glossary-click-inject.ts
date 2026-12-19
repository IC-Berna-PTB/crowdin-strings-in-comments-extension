import {requestSettings} from "../../common/extension-settings-client";

const interval = setInterval(() => {
    // @ts-ignore
    if (window.crowdin.glossary) {
        clearInterval(interval);
        // @ts-ignore
        const glossary = window.crowdin.glossary;
        // @ts-ignore
        const originalShowEditTermDialog = glossary.show_edit_term_dialog;
        glossary.show_edit_term_dialog = async function() {
            if (!(await requestSettings()).glossaryClick) {
                originalShowEditTermDialog.apply(glossary, arguments);
            }
        }
        const originalApplyTermTranslation = glossary.applyTermTranslation;
        glossary.applyTermTranslation = async function() {
            if (!(await requestSettings()).glossaryClick) {
                originalApplyTermTranslation.apply(glossary, arguments);
            }
        }
    }
}, 500)
