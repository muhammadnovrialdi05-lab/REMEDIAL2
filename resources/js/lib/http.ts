export type ValidationErrors = Record<string, string[]>;

type ErrorBody = {
    message?: string;
    errors?: ValidationErrors;
} | null;

export class HttpError extends Error {
    constructor(
        public readonly status: number,
        public readonly data: ErrorBody,
    ) {
        super(data?.message ?? `Request gagal dengan status ${status}`);
    }
}

function getXsrfToken(): string {
    const cookie = document.cookie.split('; ').find((row) => row.startsWith('XSRF-TOKEN='));

    return cookie ? decodeURIComponent(cookie.substring('XSRF-TOKEN='.length)) : '';
}

type RequestOptions = {
    method?: 'GET' | 'POST' | 'PUT' | 'DELETE';
    body?: FormData;
};

function isErrorBody(value: unknown): value is Exclude<ErrorBody, null> {
    return typeof value === 'object' && value !== null;
}

export async function http<T>(url: string, { method = 'GET', body }: RequestOptions = {}): Promise<T> {
    const response = await fetch(url, {
        method,
        body,
        credentials: 'same-origin',
        headers: {
            Accept: 'application/json',
            'X-Requested-With': 'XMLHttpRequest',
            'X-XSRF-TOKEN': getXsrfToken(),
        },
    });

    let responseBody: unknown;

    try {
        responseBody = await response.json();
    } catch {
        throw new HttpError(response.status, {
            message: 'Server mengembalikan respons JSON yang tidak valid.',
        });
    }

    const errorBody = isErrorBody(responseBody) ? responseBody : null;

    if (!response.ok) {
        throw new HttpError(response.status, errorBody);
    }

    return responseBody as T;
}
