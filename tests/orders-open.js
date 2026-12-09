
import http from 'k6/http';
import { check } from 'k6';
import { Trend } from 'k6/metrics';
import { realizarLogin } from '../helpers/requests/login.js';

const BASE_URL = __ENV.BASE_URL;

// Métrica personalizada para acompanhar o tempo de consulta dos pedidos
const tempoConsultaPedidos = new Trend('tempo_consulta_pedidos');

// Configuração do modelo aberto de carga
export const options = {
    scenarios: {
        consulta_pedidos: {
            executor: 'constant-arrival-rate',
            rate: 40,
            timeUnit: '1s',
            duration: '20s',
            preAllocatedVUs: 10,
            maxVUs: 20,
        },
    },
    thresholds: {
        http_req_duration: ['avg<400'],
        http_req_failed: ['rate<0.01'],
    },
};

// Realiza o login antes de iniciar o teste
export function setup() {
    const response = realizarLogin(
        BASE_URL,
        __ENV.USER_EMAIL,
        __ENV.USER_PASSWORD
    );

    check(response, {
        'Login realizado com sucesso': (res) => res.status === 200,
    });

    if (response.status !== 200) {
        throw new Error(`Falha no login. Status recebido: ${response.status}`);
    }

    const token = response.json('token');

    if (!token) {
        throw new Error('Nenhum token foi retornado pelo login.');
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

    const response = http.get(`${BASE_URL}/orders`, params);

    // Registra o tempo de resposta da consulta
    tempoConsultaPedidos.add(response.timings.duration);

    check(response, {
        'Consulta de pedidos retorna 200': (res) => res.status === 200,
    });
}
