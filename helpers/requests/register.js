import http from 'k6/http';

export function cadastrarUsuario(baseUrl, dadosUsuario) {
    const payload = JSON.stringify(dadosUsuario);

    const params = {
        headers: {
            'Content-Type': 'application/json',
        },
    };

    return http.post(`${baseUrl}/auth/register`, payload, params);
}