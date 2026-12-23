import {useEffect, useState} from "react";
import {IAPIDirectoryContents, IFile} from "../../widgets";
import axios, {AxiosResponse} from "axios";

export interface useDirectoryContentsHookResponse {
    contents: IFile[]
    error: string | null
    loaded: boolean
    refresh: () => void
}


export function axiosFetchFileContentsFunction(path: string, func?: (url: string) => Promise<AxiosResponse>): Promise<IAPIDirectoryContents> {

    const method: (url: string) => Promise<AxiosResponse> = func ? func : axios.get<IAPIDirectoryContents>
    return new Promise(
        (resolve, reject) => method(`/api/files/contents?path=${encodeURI(path)}`)
            .then((result) => {
                // This validation could be made a lot better
                ['path', 'contents'].forEach((key) => {
                    if (!Object.prototype.hasOwnProperty.call(result.data, key)) {
                        return reject(`no ${key} in ${JSON.stringify(result.data)}`)
                    }
                })
                for (const file of result.data.contents) {
                    ["name", "type", 'path'].forEach((key) => {
                        if (!Object.prototype.hasOwnProperty.call(file, key)) {
                            return reject(`no ${key} in element ${JSON.stringify(file)}`)
                        }
                    })
                }

                return resolve(result.data)
            })
            .catch(reject)
    )
}

export const useDirectoryContents = (path: string | null, active: boolean, fetchingFunction?: (path: string) => Promise<IAPIDirectoryContents>) => {
    const [contents, setContents] = useState<IFile[] | null>(null)
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState<null | Error>(null)
    const refresh = () => {
        fetch()
    }
    const fetch = () => {
        if (path === null) {
            setError(Error("Null path selected"))
        } else {
            try {
                setLoading(true);
                setError(null);
                const fetchFunction = fetchingFunction ? fetchingFunction : axiosFetchFileContentsFunction

                fetchFunction(path)
                    .then((response) => {
                        const files: IFile[] = []
                        for (const file of response.contents) {
                            files.push({id: files.length, ...file})
                        }
                        setContents(files)
                    })
                    .catch(setError)
                    .finally(() => {
                        setLoading(false);
                    })
            } catch (error) {
                if (error instanceof Error) {
                    setError(error)
                } else {
                    console.error("An unexpected error occurred:", String(error));
                }
            }
        }
    }
    useEffect(() => {
            if (active) {
                fetch()
            }
        },
        [active, path]
    )

    return {contents, loading, error, refresh}
}