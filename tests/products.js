import { check, sleep } from 'k6';
import exec from 'k6/execution';
import { SharedArray } from 'k6/data';
import { listarProdutos } from '../helpers/requests/products.js';
import { Trend } from 'k6/metrics';

const BASE_URL = __ENV.BASE_URL;

export const options = {
    stages: [
        { duration: '10s', target: 5 }, // Ramp-up
        { duration: '10s', target: 5 }, // Mantém a carga
        { duration: '10s', target: 0 }, // Ramp-down
    ],
    thresholds: {
    http_req_duration: ['avg<400'],
    http_req_failed: ['rate<0.01'],
    },
};


// Carrega a massa externa uma única vez e compartilha entre os VUs
const dadosBusca = new SharedArray('Dados de busca', function () {
    return JSON.parse(open('../fixtures/dados-busca.json'));
});

// Métrica personalizada para acompanhar o tempo das consultas
const tempoConsultaProdutos = new Trend('tempo_consulta_produtos');

export default function () {
    
    // Alterna os dados de busca entre as iterações
    const indice = exec.vu.iterationInInstance % dadosBusca.length;
    const dado = dadosBusca[indice];

    const parametros = `?search=${encodeURIComponent(dado.termo)}&page=${dado.pagina}&limit=${dado.limite}`;

    const response = listarProdutos(BASE_URL, parametros);

    // Registra o tempo de resposta da consulta
    tempoConsultaProdutos.add(response.timings.duration);

    check(response, {
        'Consulta de produtos retorna 200': (res) => res.status === 200,
    });

    // Simula o tempo de espera entre as consultas
    sleep(1);
}