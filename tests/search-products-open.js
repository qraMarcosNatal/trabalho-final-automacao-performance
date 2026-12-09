import { buscarProdutos } from '../helpers/requests/search.js';
import { check } from 'k6';
import { Trend } from 'k6/metrics';

const BASE_URL = __ENV.BASE_URL;

// Métrica personalizada para acompanhar o tempo de resposta da busca
const tempoBuscaProdutos = new Trend('tempo_busca_produtos');

// Configuração do modelo aberto de carga
export const options = {
    scenarios: {
        busca_produtos: {
            executor: 'constant-arrival-rate',
            rate: 70,
            timeUnit: '1s',
            duration: '20s',
            preAllocatedVUs: 150,
            maxVUs: 200,
        },
    },
    thresholds: {
        http_req_duration: ['avg<400'],
        http_req_failed: ['rate<0.01'],
    },
};

export default function () {
    // Realiza uma busca válida de produtos
    const response = buscarProdutos(
        BASE_URL,
        '?search=notebook&page=1&limit=10'
    );

    // Registra o tempo de resposta da consulta
    tempoBuscaProdutos.add(response.timings.duration);

    check(response, {
        'Busca de produtos retorna 200': (res) => res.status === 200,
    });
}
