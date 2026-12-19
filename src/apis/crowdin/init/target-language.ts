export class TargetLanguage {
    id: string;
    internal_code: string;
    name: string;


    constructor(id: string, internal_code: string, name: string) {
        this.id = id;
        this.internal_code = internal_code;
        this.name = name;
    }
}