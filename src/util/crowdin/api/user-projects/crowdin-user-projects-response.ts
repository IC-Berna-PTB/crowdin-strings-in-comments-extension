import {CrowdinUserProject} from "./crowdin-user-project";

export class CrowdinUserProjectsResponse {
    success: boolean;
    projects: CrowdinUserProject[];


    constructor(success: boolean, projects: CrowdinUserProject[]) {
        this.success = success;
        this.projects = projects;
    }
}