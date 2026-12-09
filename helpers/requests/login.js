import http from 'k6/http';

export function realizarLogin(baseUrl, email, password) {
    const payload = JSON.stringify({
        email: email,
        password: password,
    });

    const params = {
        headers: {
            'Content-Type': 'application/json',
        },
    };

    return http.post(`${baseUrl}/auth/login`, payload, params);
}