
import http from 'k6/http';

export function buscarProdutos(baseUrl, parametros = '') {
    return http.get(`${baseUrl}/search/products${parametros}`);
}
