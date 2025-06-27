import {Reference} from "../reference";
import {CrowdinSearchParameters} from "../../../../../util/crowdin/crowdin-search-parameters";

export class ReferencedSearchQuery implements Reference {
    readonly element: HTMLElement;
    private readonly projectId: number;
    private readonly query: CrowdinSearchParameters;
    private readonly originalUrl: URL;

    constructor(element: HTMLElement, projectId: number, query: CrowdinSearchParameters, originalUrl: URL) {
        this.element = element;
        this.projectId = projectId;
        this.query = query;
        this.originalUrl = originalUrl;
    }


    getProjectId(): number {
        return this.projectId;
    }

    toCrowdinSearchParameters(): CrowdinSearchParameters {
        return this.query;
    }

    getOriginalUrl(): URL {
        return this.originalUrl;
    }
}

