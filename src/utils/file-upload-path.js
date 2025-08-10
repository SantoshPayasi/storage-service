
const initialPath = "cohorts-app";
export class FileUploadPaths {
    static profilePhotoPath = (id) => {
        return `${initialPath}/users/${id}/profile`
    }
    static profilecoverPhotoPath = (id) => {
        return `${initialPath}/users/${id}/cover`
    }
}