import { check } from 'k6';
import exec from 'k6/execution';
import { cadastrarUsuario } from '../helpers/requests/register.js';

const BASE_URL = __ENV.BASE_URL;

export default function () {
    // Gera dados únicos para cada cadastro
    const nome = `usuario_${exec.vu.idInTest}_${exec.vu.iterationInInstance}_${Date.now()}`;
    const email = `${nome}@teste.com`;

    const dadosUsuario = {
        name: nome,
        email: email,
        password: '123456',
    };

    const response = cadastrarUsuario(BASE_URL, dadosUsuario);

    check(response, {
        'Usuário cadastrado com sucesso': (res) => res.status === 201,
    });
}