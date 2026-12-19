import {TargetLanguage} from "../../../../apis/crowdin/init/target-language";

export class CrowdinUserProject {
    id: number;
    identifier: string;
    name: string;
    target_languages: TargetLanguage[];


    constructor(id: number, identifier: string, name: string, target_languages: TargetLanguage[]) {
        this.id = id;
        this.identifier = identifier;
        this.name = name;
        this.target_languages = target_languages;
    }
}