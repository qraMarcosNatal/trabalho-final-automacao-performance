import { check } from 'k6';
import { SharedArray } from 'k6/data';
import { listarProdutos } from '../helpers/requests/products.js';
import { Trend } from 'k6/metrics';

const BASE_URL = __ENV.BASE_URL;

// Configuração do modelo aberto de carga
export const options = {
    scenarios: {
        consulta_produtos: {
            executor: 'constant-arrival-rate',
            rate: 2, // 2 iterações por segundo
            timeUnit: '1s',
            duration: '30s',
            preAllocatedVUs: 5,
            maxVUs: 10,
        },
    },
    thresholds: {
    http_req_duration: ['avg<400'],
    http_req_failed: ['rate<0.01'],
    },
};

// Carrega a massa externa uma única vez
const dadosBusca = new SharedArray('Dados de busca', function () {
    return JSON.parse(open('../fixtures/dados-busca.json'));
});

// Métrica personalizada para acompanhar o tempo das consultas
const tempoConsultaProdutos = new Trend('tempo_consulta_produtos');

export default function () {
    const indice = __ITER % dadosBusca.length;
    const dado = dadosBusca[indice];

    const parametros = `?search=${encodeURIComponent(dado.termo)}&page=${dado.pagina}&limit=${dado.limite}`;

    const response = listarProdutos(BASE_URL, parametros);

    tempoConsultaProdutos.add(response.timings.duration);

    check(response, {
        'Consulta de produtos retorna 200': (res) => res.status === 200,
    });
}