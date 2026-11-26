
import { prisma } from "../config/prisma.js";
import {
  criarClienteSchema,
  atualizarClienteSchema
} from "../validators/cliente.validator.js";

// POST - Cadastrar cliente
export async function criarCliente(req, res) {
  const validacao = criarClienteSchema.safeParse(req.body);

  if (!validacao.success) {
    return res.status(400).json({
      mensagem: "Dados inválidos.",
      erros: validacao.error.flatten().fieldErrors
    });
  }

  try {
    const dados = { ...validacao.data };

    if (!dados.email) delete dados.email;
    if (!dados.cpfCnpj) delete dados.cpfCnpj;

    const cliente = await prisma.cliente.create({
      data: dados
    });

    return res.status(201).json({
      mensagem: "Cliente cadastrado com sucesso!",
      cliente
    });
  } catch (error) {
    if (error.code === "P2002") {
      return res.status(409).json({
        mensagem: "Este CPF/CNPJ já está cadastrado."
      });
    }

    return res.status(500).json({
      mensagem: "Erro ao cadastrar cliente."
    });
  }
}

// GET - Listar todos os clientes
export async function listarClientes(req, res) {
  try {
    const clientes = await prisma.cliente.findMany({
      orderBy: { nome: "asc" }
    });

    return res.status(200).json(clientes);
  } catch (error) {
    return res.status(500).json({
      mensagem: "Erro ao listar clientes."
    });
  }
}

// GET - Consultar cliente por ID
export async function buscarClientePorId(req, res) {
  try {
    const { id } = req.params;

    const cliente = await prisma.cliente.findUnique({
      where: { id }
    });

    if (!cliente) {
      return res.status(404).json({
        mensagem: "Cliente não encontrado."
      });
    }

    return res.status(200).json(cliente);
  } catch (error) {
    return res.status(500).json({
      mensagem: "Erro ao consultar cliente."
    });
  }
}

// PUT - Atualizar cliente
export async function atualizarCliente(req, res) {
  const validacao = atualizarClienteSchema.safeParse(req.body);

  if (!validacao.success || Object.keys(req.body).length === 0) {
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

    if (dados.email === "") dados.email = null;
    if (dados.cpfCnpj === "") dados.cpfCnpj = null;

    const cliente = await prisma.cliente.update({
      where: { id },
      data: dados
    });

    return res.status(200).json({
      mensagem: "Cliente atualizado com sucesso!",
      cliente
    });
  } catch (error) {
    if (error.code === "P2025") {
      return res.status(404).json({
        mensagem: "Cliente não encontrado."
      });
    }

    if (error.code === "P2002") {
      return res.status(409).json({
        mensagem: "Este CPF/CNPJ já está cadastrado."
      });
    }

    return res.status(500).json({
      mensagem: "Erro ao atualizar cliente."
    });
  }
}

// DELETE - Excluir cliente
export async function excluirCliente(req, res) {
  try {
    const { id } = req.params;

    await prisma.cliente.delete({
      where: { id }
    });

    return res.status(200).json({
      mensagem: "Cliente excluído com sucesso!"
    });
  } catch (error) {
    if (error.code === "P2025") {
      return res.status(404).json({
        mensagem: "Cliente não encontrado."
      });
    }

    if (error.code === "P2003") {
      return res.status(409).json({
        mensagem: "Não é possível excluir este cliente porque existem veículos vinculados."
      });
    }

    return res.status(500).json({
      mensagem: "Erro ao excluir cliente."
    });
  }
}
