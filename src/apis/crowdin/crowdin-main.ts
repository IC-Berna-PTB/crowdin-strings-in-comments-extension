import {CrowdinUserProjects} from "../../util/crowdin/api/user-projects/crowdin-user-projects";

export async function getProjectId(url: URL): Promise<number> {
    let projectId = url.pathname.split("/")[2];
    const int = parseInt(projectId);
    if (int) {
        return int;
    } else {
        return await CrowdinUserProjects.getFromIdentifier(projectId)
            .then(up => {
                if (up) {
                    return up.id;
                }
                throw new Error("Could not find project");
            });
    }
}

export async function getCurrentProjectId(): Promise<number | undefined> {
    return await getProjectId(new URL(window.location.href))
}

export function getFileId(url: URL): number | "all" {
    const fileId = url.pathname.split("/")[3];
    return fileId === "all" ? fileId : parseInt(fileId);
}
export function getDecodedSearchQuery(url: URL): string {
    return decodeURIComponent(url.hash.replace("#q=", ""));
}
