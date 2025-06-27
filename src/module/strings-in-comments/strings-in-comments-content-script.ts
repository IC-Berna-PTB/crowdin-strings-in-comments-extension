import {CommentWithReferences} from "./aux-objects/comment-with-references";
import {ReferencedString} from "./aux-objects/reference/string/referenced-string";
import {ReferencedStringId} from "./aux-objects/reference/string/referenced-string-id";
import {ReferencedStringActual} from "./aux-objects/reference/string/referenced-string-actual";
import {observeElementEvenIfNotReady} from "../../util/util";
import {
    CrowdinSearchParameters,
    CrowdinSearchParametersBasic,
    CrowdinSearchQueryType
} from "../../util/crowdin/crowdin-search-parameters";
import {getFileId, getProjectId} from "../../apis/crowdin/crowdin-main";
import {ReferencedSearchQuery} from "./aux-objects/reference/search-query/referenced-search-query";
import {ReferencedSearchQueryActual} from "./aux-objects/reference/search-query/referenced-search-query-actual";
import {Reference} from "./aux-objects/reference/reference";
import {getCurrentLanguageId} from "../../apis/crowdin/crowdin-aux-functions";
import {nonPersistedCommentId, parsedClass} from "./constants";
import {getFallback, processReferencedString} from "./string/referenced-string-processing";
import {processReferencedSearchQuery} from "./search-query/referenced-search-query-processing";
import {ExtensionMessage, ExtensionMessageId} from "./aux-objects/extension-message";
import {isHtmleable} from "../../util/html-eable";

function setupCommentElementTopDown(comment: CommentWithReferences) {
    if (comment.references.length === 0) {
        const textElement = comment.element.querySelector("span.comment-item-text");
        textElement.querySelectorAll(".csic-container").forEach(c => c.remove());
        return;
    }
    updateCommentElementTopDown(comment);
}
function updateCommentElementTopDown(comment: CommentWithReferences) {
    const textElement = comment.element.querySelector("span.comment-item-text")
    if (textElement === null) {
        return;
    }
    textElement.querySelectorAll(".csic-loading").forEach(e => e.remove());
    textElement.appendChild(generateLinkList(comment));
}


function  generateLinkList(comment: CommentWithReferences): HTMLElement {
    const element = comment.references
        .filter(r => isHtmleable(r))
        .map(r => r.generateHtml())
        .reduce((p, c) => {
            if (p.innerText.trim().length !== 0) {
                p.appendChild(document.createElement("br"))
            }
            p.appendChild(c)
            return p;
        }, document.createElement("div"))
    element.classList.add("csic-major-container")
    return element;
}


function getCommentElements(): HTMLElement[] {
    const discussionsMessages = document.querySelector("#discussions_messages");
    if (discussionsMessages === null) {
        return [];
    }
    return Array.prototype.slice.call(discussionsMessages.querySelectorAll("li"));
}

function isFirst(entry: ReferencedString, index: number, array: ReferencedString[]) {
    for (let i = 0; i < index; i++) {
        let curr = array[i];
        if (curr.getProjectId() === entry.getProjectId()
            // If they have the same string ID, it's the same
            && (curr.getStringId() === entry.getStringId()
                // or, if the current one has a fallback key and file ID...
                || ((curr.getFallbackKey() && curr.getFallbackFileId())
                    // and they are equal to those in a previous reference, it's the same string
                    && (curr.getFallbackKey() === entry.getFallbackKey() && curr.getFallbackFileId() === entry.getFallbackFileId())))) {
            return false;
        }
    }
    return true;
}

function getLinks(comment: CommentWithReferences, currentLanguageId: number): CommentWithReferences {
    const anchorElements = findAnchorsInElement(comment);
    const exactReferences = getLinksWithExactId(anchorElements);
    const queryReferences = getLinksWithCrowdinSearch(anchorElements, currentLanguageId);
    return comment.withReplacedReferences(exactReferences.concat(queryReferences))
}

function getLinksWithExactId(anchorElements: HTMLAnchorElement[]): Reference[] {
    return anchorElements
        .filter(anchor => urlFromAnchorHasExactStringId(anchor))
        .map(anchor => ReferencedStringId.fromAnchorElement(anchor))
        .filter((entry, index, array) => isFirst(entry, index, array))
}

function getLinksWithCrowdinSearch(anchorElements: HTMLAnchorElement[], currentLanguageId: number): Reference[] {
    const references: ReferencedSearchQuery[] = []
    anchorElements
        .filter(anchor => anchor.hash.match(/^#q=\S+$/) || anchorUrlIsForCroQLOrAdvancedFiltering(anchor))
        .map(anchor => ({
            anchor: anchor,
            url: new URL(anchor.href, anchor.baseURI),
            params: CrowdinSearchParameters.fromAnchorElement(anchor, currentLanguageId)
        })).map(obj => references.push(
            new ReferencedSearchQuery(obj.anchor,
                getProjectId(new URL(obj.url)),
                obj.params,
                new URL(obj.url)))
        )
    return references;
}

function urlFromAnchorHasExactStringId(anchorElement: HTMLAnchorElement) {
    return anchorElement.hash.match(/^#\d+$/);
}


function anchorUrlIsForCroQLOrAdvancedFiltering(anchor: HTMLAnchorElement) {
    const url = new URL(anchor.href, anchor.baseURI);
    const value = parseInt(url.searchParams.get("value"));
    if (urlFromAnchorHasExactStringId(anchor)) {
        return false;
    }
    return value === CrowdinSearchQueryType.CROQL_FILTERING || value === CrowdinSearchQueryType.ADVANCED_FILTERING;
}

function findAnchorsInElement(comment: CommentWithReferences): HTMLAnchorElement[] {
    return Array.from(comment.element.querySelectorAll("a"))
        .filter(element => !element.classList.contains("user-info"))
}

async function getTranslations(comment: CommentWithReferences): Promise<CommentWithReferences> {
    const references = comment.references
    const r_1 = await Promise.all(references
        .filter(r => r instanceof ReferencedStringActual || r instanceof ReferencedStringId)
        .map(async (r) => processReferencedString(r)))
        .then(promises => promises.filter(r => r !== null));
    const partialComment = comment.withReplacedReferences(r_1);

    const r_2 = await Promise.all(references
        .filter(r => r instanceof ReferencedSearchQuery || r instanceof ReferencedSearchQueryActual)
        .map(async (r) => processReferencedSearchQuery(r)))
        .then(promises => promises.filter(r => r !== null));
    return partialComment.withAppendedReferences(r_2);
}
function hookDeleteButtons(element: HTMLElement) {
    Array.from(element.querySelectorAll(".static-icon-trash"))
        .map(e => e.parentElement)
        .filter(e => !e.classList.contains("hooked"))
        .forEach(e => {
            e.classList.add("hooked")
        })
}

function hookSaveEditButtons(element: HTMLElement) {
    element.querySelectorAll(".edit-comment-mode")
        .forEach(e => {
            e.querySelector("button.save_comment").addEventListener("click", () => {
                e.classList.remove(parsedClass);
                void reloadComments();
            })
        })
}

function cleanupElement(e: HTMLElement): HTMLElement | undefined {
    if (e.querySelector(".deleted-comment") !== null) {
        e.classList.remove(parsedClass);
        e.querySelectorAll(".csic-parsed-url")
            .forEach(i => i.classList.remove("csic-parsed-url", "csic-related-url"))
        return undefined;
    }
    return e;
}

function notYetParsed(e: HTMLElement): boolean {
    return !e.classList.contains(parsedClass);
}

function markAsParsed(e: HTMLElement): HTMLElement {
    if (e.id != "discussion-1") {
        e.classList.add(parsedClass);
        e.querySelectorAll("span.comment-item-text > a")
            .forEach(i => i.classList.add("csic-parsed-url"));
    }
    return e;
}

function markAsLoading(comment: CommentWithReferences): CommentWithReferences {
    const textElement = comment.element.querySelector("span.comment-item-text")
    if (textElement === null) {
        return comment;
    }
    let container = document.createElement("div");
    container.classList.add("csic-container");
    let separator = document.createElement("hr");
    separator.classList.add("csic-separator");
    container.appendChild(separator);
    const loadingDiv = document.createElement("div");
    loadingDiv.classList.add("csic-loading");
    loadingDiv.append("Loading...");
    container.appendChild(loadingDiv);
    textElement.appendChild(container);
    return comment;
}

async function reloadComments(): Promise<void> {
    const currentLanguageId = await getCurrentLanguageId();
    getCommentElements()
        .map(e => cleanupElement(e))
        .filter(e => e !== undefined)
        .filter(e => e.id !== nonPersistedCommentId)
        .filter(e => notYetParsed(e))
        .map(e => markAsParsed(e))
        .map(e => new CommentWithReferences(e))
        .filter(comment => comment.element.id !== nonPersistedCommentId)
        .map(comment => getLinks(comment, currentLanguageId))
        .map(comment => markAsLoading(comment))
        .map(comment => getTranslations(comment))
        .map(commentPromise => commentPromise.then(setupCommentElementTopDown))
}

observeElementEvenIfNotReady("#discussions_messages", (element: HTMLElement) => {
    void getCurrentLanguageId(); //preload the language id
    void reloadComments();
    new MutationObserver(() => {
        hookDeleteButtons(element);
        hookSaveEditButtons(element);
        void reloadComments();
    }).observe(element, {childList: true, subtree: true});
});

const originalUrl = new URL(window.location.toString());

function checkIfThereIsFallbackForUrl(disconnectObserver: () => void) {
    disconnectObserver();
    let csicKey = originalUrl.searchParams.get("csic-key");
    let fileId = getFileId(originalUrl);
    if (csicKey && fileId !== "all") {
        getCurrentLanguageId()
            .then(l => {
                const query = new CrowdinSearchParametersBasic(CrowdinSearchQueryType.SHOW_ALL,
                    getProjectId(originalUrl),
                    getFileId(originalUrl) as number,
                    l,
                    1,
                    csicKey);
                query.search_strict = true;
                query.search_scope = "key";
                return query;
            })
            .then(param => getFallback(param))
            .then(result => {
                if (result) {
                    const newUrl = new URL(originalUrl);
                    newUrl.hash = result.id.toString();
                    window.postMessage({
                        identifier: ExtensionMessageId.NOTIFICATION_SUCCESS,
                        message: `Found exact string using token ${csicKey} in URL. Redirecting...`,
                    } as ExtensionMessage<string>)
                    setTimeout(() => window.location.href = newUrl.href, 2000);
                }
            })
    }
}

if (window.location.pathname.split("/")[1] === "editor") {
    observeElementEvenIfNotReady("#jGrowl", (element: HTMLElement, disconnectObserver: () => void) => {
        if (element.textContent.includes("The string is unavailable for the current language, was deleted, or doesn't exist")) {
            checkIfThereIsFallbackForUrl(disconnectObserver);
        }
    })

}

function injectScript(file_path: string, tag: string) {
    const node = document.getElementsByTagName(tag)[0];
    const script = document.createElement('script');
    script.setAttribute('type'
        , 'text/javascript');
    script.setAttribute('src'
        , file_path);
    node.appendChild(script);

}
injectScript(chrome.runtime.getURL('strings-in-comments-inject.js'), 'body');

window.addEventListener('message', e => {
    if (e.data.identifier === ExtensionMessageId.LANGUAGE_ID && typeof e.data.message === "number") {
        console.log(e.data.message);
        console.log(`pegamos o idioma, e ele é ID: ${e.data.message}`)
    }
})
