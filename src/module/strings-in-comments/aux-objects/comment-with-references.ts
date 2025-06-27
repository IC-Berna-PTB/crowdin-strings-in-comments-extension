import {Reference} from "./reference/reference";

export class CommentWithReferences {
    get elementIdSelector(): string {
        return `#${this.element.id}`;
    }
    element: HTMLElement;
    references: Reference[];
    showingStrings: boolean;

    constructor(element: HTMLElement, references: Reference[] = []) {
        this.element = element;
        this.references = references;
        this.showingStrings = false;
    }

    withReplacedReferences(references: Reference[]): CommentWithReferences {
        return new CommentWithReferences(this.element, references);
    }

    withAppendedReferences(references: Reference[]): CommentWithReferences {
        const resultReferences: Reference[] = [];
        resultReferences.push(...this.references);
        resultReferences.push(...references);
        return new CommentWithReferences(this.element, resultReferences);
    }
}
