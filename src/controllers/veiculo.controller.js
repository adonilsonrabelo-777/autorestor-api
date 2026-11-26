
import { randomBytes, createHash } from "node:crypto";
import { prisma } from "../config/prisma.js";

import {
    criarVeiculoSchema,
    atualizarVeiculoSchema
} from "../validators/veiculo.validator.js";

// POST - Cadastrar veículo
export async function criarVeiculo(req, res) {
    const validacao = criarVeiculoSchema.safeParse(req.body);

    if (!validacao.success) {
        return res.status(400).json({
            mensagem: "Dados inválidos.",
            erros: validacao.error.flatten().fieldErrors
        });
    }

    try {
        const cliente = await prisma.cliente.findUnique({
            where: { id: validacao.data.idCliente }
        });

        if (!cliente) {
            return res.status(404).json({
                mensagem: "Cliente não encontrado."
            });
        }

        // Gera um token seguro para o QR Code
        const qrCodeToken = randomBytes(32).toString("hex");

        // Armazena somente o hash do token no banco
        const qrCodeHash = createHash("sha256")
            .update(qrCodeToken)
            .digest("hex");

        const veiculo = await prisma.veiculo.create({
            data: {
                ...validacao.data,
                qrCodeHash
            }
        });

        const { qrCodeHash: hashRemovido, ...veiculoSeguro } = veiculo;
        return res.status(201).json({
            mensagem: "Veículo cadastrado com sucesso!",
            veiculo: veiculoSeguro,
            qrCodeToken
        });
    } catch (error) {
        if (error.code === "P2002") {
            return res.status(409).json({
                mensagem: "Esta placa já está cadastrada."
            });
        }

        return res.status(500).json({
            mensagem: "Erro ao cadastrar veículo."
        });
    }
}

// GET - Listar veículos
export async function listarVeiculos(req, res) {
    try {
        const veiculos = await prisma.veiculo.findMany({
            include: {
                cliente: {
                    select: {
                        id: true,
                        nome: true,
                        telefone: true
                    }
                }
            },
            orderBy: { createdAt: "desc" }
        });

        const veiculosSeguros = veiculos.map(({ qrCodeHash, ...veiculo }) => veiculo);

        return res.status(200).json(veiculosSeguros);
    } catch (error) {
        return res.status(500).json({
            mensagem: "Erro ao listar veículos."
        });
    }
}

// GET - Consultar veículo por ID
export async function buscarVeiculoPorId(req, res) {
    try {
        const { id } = req.params;

        const veiculo = await prisma.veiculo.findUnique({
            where: { id },
            include: {
                cliente: {
                    select: {
                        id: true,
                        nome: true,
                        telefone: true
                    }
                }
            }
        });

        if (!veiculo) {
            return res.status(404).json({
                mensagem: "Veículo não encontrado."
            });
        }

        const { qrCodeHash, ...veiculoSeguro } = veiculo;

        return res.status(200).json(veiculoSeguro);
    } catch (error) {
        return res.status(500).json({
            mensagem: "Erro ao consultar veículo."
        });
    }
}

// PUT - Atualizar veículo
export async function atualizarVeiculo(req, res) {
    const validacao = atualizarVeiculoSchema.safeParse(req.body);

    if (
        !validacao.success ||
        Object.keys(req.body).length === 0
    ) {
        return res.status(400).json({
            mensagem: "Informe dados válidos para atualização.",
            erros: validacao.success
                ? undefined
                : validacao.error.flatten().fieldErrors
        });
    }

    try {
        const { id } = req.params;

        const veiculo = await prisma.veiculo.update({
            where: { id },
            data: validacao.data
        });

        const { qrCodeHash: hashRemovido, ...veiculoSeguro } = veiculo;

        return res.status(200).json({
            mensagem: "Veículo atualizado com sucesso!",
            veiculo: veiculoSeguro
        });
    } catch (error) {
        if (error.code === "P2025") {
            return res.status(404).json({
                mensagem: "Veículo não encontrado."
            });
        }

        if (error.code === "P2002") {
            return res.status(409).json({
                mensagem: "Esta placa já está cadastrada."
            });
        }

        return res.status(500).json({
            mensagem: "Erro ao atualizar veículo."
        });
    }
}

// DELETE - Excluir veículo
export async function excluirVeiculo(req, res) {
    try {
        const { id } = req.params;

        await prisma.veiculo.delete({
            where: { id }
        });

        return res.status(200).json({
            mensagem: "Veículo excluído com sucesso!"
        });
    } catch (error) {
        if (error.code === "P2025") {
            return res.status(404).json({
                mensagem: "Veículo não encontrado."
            });
        }

        if (error.code === "P2003") {
            return res.status(409).json({
                mensagem: "Não é possível excluir este veículo porque existem ordens de serviço vinculadas."
            });
        }

        return res.status(500).json({
            mensagem: "Erro ao excluir veículo."
        });
    }
}
