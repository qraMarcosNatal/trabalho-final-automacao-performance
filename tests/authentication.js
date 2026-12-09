
import http from 'k6/http';
import { check } from 'k6';
import { realizarLogin } from '../helpers/requests/login.js';

const BASE_URL = __ENV.BASE_URL;

export function setup() {
    // Realiza o login antes de iniciar os testes
    const response = realizarLogin(
        BASE_URL,
        __ENV.USER_EMAIL,
        __ENV.USER_PASSWORD
    );

    check(response, {
        'Login realizado com sucesso': (res) => res.status === 200,
    });

    // Interrompe a execução se o login falhar
    if (response.status !== 200) {
        throw new Error(`Falha no login. Status recebido: ${response.status}`);
    }

    const token = response.json('token');

    // Verifica se o token foi retornado pela API
    if (!token) {
        throw new Error('Login realizado, mas nenhum token foi retornado.');
    }

    return { token: token };
}

export default function (data) {
    // Reutiliza o token obtido no setup
    const params = {
        headers: {
            Authorization: `Bearer ${data.token}`,
        },
    };

    const response = http.get(`${BASE_URL}/auth/me`, params);

    check(response, {
        'Usuário autenticado retornado': (res) => res.status === 200,
    });
}
