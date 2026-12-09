import http from 'k6/http';

export function listarProdutos(baseUrl, parametros = '') {
    return http.get(`${baseUrl}/products${parametros}`);
}