import {CrowdinSearchParameters} from "../../../util/crowdin/crowdin-search-parameters";

export class CrowdinPhrasesRequest {
    project_id: number
    target_language_id: number
    file_id: number
    page: number
    custom_filter: CrowdinSearchParameters
    query: string
    request: number
    search_option: number
    case_sensitive: boolean
    search_full_match: boolean
    search_strict: boolean
    view_in_context: boolean


    constructor(project_id: number, target_language_id: number, file_id: number, page: number, custom_filter: CrowdinSearchParameters, query: string, request: number, search_option: number, case_sensitive: boolean, search_full_match: boolean, search_strict: boolean, view_in_context: boolean) {
        this.project_id = project_id;
        this.target_language_id = target_language_id;
        this.file_id = file_id;
        this.page = page;
        this.custom_filter = custom_filter;
        this.query = query;
        this.request = request;
        this.search_option = search_option;
        this.case_sensitive = case_sensitive;
        this.search_full_match = search_full_match;
        this.search_strict = search_strict;
        this.view_in_context = view_in_context;
    }
}
