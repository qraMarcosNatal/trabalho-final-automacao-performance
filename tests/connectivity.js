import http from 'k6/http';
import { check } from 'k6';

// URL da API recebida pela variável de ambiente
const BASE_URL = __ENV.BASE_URL;

export default function () {
    const response = http.get(`${BASE_URL}/status`);

    check(response, {
        'Status da API é 200': (res) => res.status === 200,
    });
}