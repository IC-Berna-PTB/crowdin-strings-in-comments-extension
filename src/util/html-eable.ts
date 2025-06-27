export interface Htmleable {

    /**
     * Generates the HTML element that represents this object.
     */
    generateHtml(): HTMLElement | undefined;
}

export function isHtmleable(obj: unknown): obj is Htmleable {
    return (<Htmleable>(<unknown>obj)).generateHtml !== undefined;
}
