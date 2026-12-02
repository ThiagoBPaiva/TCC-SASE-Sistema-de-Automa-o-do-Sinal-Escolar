async function authenticatedFetch(url, options = {}) {

    const response = await fetch(url, {
        ...options,
        credentials: "include"
    });

    if (response.status === 401) {
        window.location.href ="/session-expired";
        throw new Error("Sessão expirada.");

    }

    return response;
}
