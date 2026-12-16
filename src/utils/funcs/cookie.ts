export async function setCookieAction(
    name: string,
    value: string,
    options?: any,
) {
    if (typeof window !== 'undefined') {
        sessionStorage.setItem(name, encodeURIComponent(value));
    }
    return { success: true };
}

export async function getCookieAction(name: string) {
    if (typeof window === 'undefined') {
        return { value: null };
    }

    const item = sessionStorage.getItem(name);
    if (!item) {
        return { value: null };
    }

    return {
        value: decodeURIComponent(item),
    };
}

export async function deleteCookieAction(name: string) {
    if (typeof window !== 'undefined') {
        sessionStorage.removeItem(name);
    }
    return { success: true };
}
