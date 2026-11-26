
import { prisma } from "../config/prisma.js";

import {
    criarOrdemServicoSchema,
    atualizarOrdemServicoSchema
} from "../validators/ordemServico.validator.js";

// POST - Cadastrar ordem de serviço
export async function criarOrdemServico(req, res) {
    const validacao = criarOrdemServicoSchema.safeParse(req.body);

    if (!validacao.success) {
        return res.status(400).json({
            mensagem: "Dados inválidos.",
            erros: validacao.error.flatten().fieldErrors
        });
    }

    try {
        const veiculo = await prisma.veiculo.findUnique({
            where: { id: validacao.data.idVeiculo }
        });

        if (!veiculo) {
            return res.status(404).json({
                mensagem: "Veículo não encontrado."
            });
        }

        const dados = {
            ...validacao.data,
            dataPrevisao: validacao.data.dataPrevisao
                ? new Date(validacao.data.dataPrevisao)
                : null
        };

        const ordemServico = await prisma.ordemServico.create({
            data: dados,
            include: {
                veiculo: {
                    select: {
                        id: true,
                        marca: true,
                        modelo: true,
                        placa: true
                    }
                }
            }
        });

        return res.status(201).json({
            mensagem: "Ordem de serviço cadastrada com sucesso!",
            ordemServico
        });
    } catch (error) {
        console.error("Erro ao cadastrar ordem de serviço:", error);

        return res.status(500).json({
            mensagem: "Erro ao cadastrar ordem de serviço."
        });
    }
}

// GET - Listar todas as ordens de serviço
export async function listarOrdensServico(req, res) {
    try {
        const ordensServico = await prisma.ordemServico.findMany({
            include: {
                veiculo: {
                    select: {
                        id: true,
                        marca: true,
                        modelo: true,
                        placa: true
                    }
                }
            },
            orderBy: {
                createdAt: "desc"
            }
        });

        return res.status(200).json(ordensServico);
    } catch (error) {
        console.error("Erro ao listar ordens de serviço:", error);

        return res.status(500).json({
            mensagem: "Erro ao listar ordens de serviço."
        });
    }
}

// GET - Consultar ordem de serviço por ID
export async function buscarOrdemServicoPorId(req, res) {
    try {
        const { id } = req.params;

        const ordemServico = await prisma.ordemServico.findUnique({
            where: { id },
            include: {
                veiculo: {
                    select: {
                        id: true,
                        marca: true,
                        modelo: true,
                        placa: true
                    }
                },
                etapas: {
                    orderBy: {
                        dataRegistro: "asc"
                    }
                }
            }
        });

        if (!ordemServico) {
            return res.status(404).json({
                mensagem: "Ordem de serviço não encontrada."
            });
        }

        return res.status(200).json(ordemServico);
    } catch (error) {
        console.error("Erro ao consultar ordem de serviço:", error);

        return res.status(500).json({
            mensagem: "Erro ao consultar ordem de serviço."
        });
    }
}

// PUT - Atualizar ordem de serviço
export async function atualizarOrdemServico(req, res) {
    const validacao = atualizarOrdemServicoSchema.safeParse(req.body);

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

        const dados = { ...validacao.data };

        if (dados.dataPrevisao !== undefined) {
            dados.dataPrevisao = new Date(dados.dataPrevisao);
        }

        const ordemServico = await prisma.ordemServico.update({
            where: { id },
            data: dados,
            include: {
                veiculo: {
                    select: {
                        id: true,
                        marca: true,
                        modelo: true,
                        placa: true
                    }
                }
            }
        });

        return res.status(200).json({
            mensagem: "Ordem de serviço atualizada com sucesso!",
            ordemServico
        });
    } catch (error) {
        if (error.code === "P2025") {
            return res.status(404).json({
                mensagem: "Ordem de serviço não encontrada."
            });
        }

        console.error("Erro ao atualizar ordem de serviço:", error);

        return res.status(500).json({
            mensagem: "Erro ao atualizar ordem de serviço."
        });
    }
}

// DELETE - Excluir ordem de serviço
export async function excluirOrdemServico(req, res) {
    try {
        const { id } = req.params;

        await prisma.ordemServico.delete({
            where: { id }
        });

        return res.status(200).json({
            mensagem: "Ordem de serviço excluída com sucesso!"
        });
    } catch (error) {
        if (error.code === "P2025") {
            return res.status(404).json({
                mensagem: "Ordem de serviço não encontrada."
            });
        }

        if (error.code === "P2003") {
            return res.status(409).json({
                mensagem: "Não é possível excluir esta ordem de serviço porque existem etapas vinculadas."
            });
        }

        console.error("Erro ao excluir ordem de serviço:", error);

        return res.status(500).json({
            mensagem: "Erro ao excluir ordem de serviço."
        });
    }
}
