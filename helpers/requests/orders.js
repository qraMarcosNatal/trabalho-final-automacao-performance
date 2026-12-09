import http from 'k6/http';

export function listarPedidos(baseUrl, token) {
    const params = {
        headers: {
            Authorization: `Bearer ${token}`,
        },
    };

    return http.get(`${baseUrl}/orders`, params);
}